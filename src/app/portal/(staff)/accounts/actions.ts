"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { admissionToEmail, requireOwner, requireRole } from "@/lib/auth";
import { isLoginCode, loginLabel, loginToEmail } from "@/lib/login-id";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { LOGIN_BATCH, LOGIN_CHUNK } from "./constants";

export type Result = { ok: boolean; message: string | null };

// Plain passwords, no strength rules (CLAUDE.md); 6 is Supabase's own minimum.
const password = z.string().min(6, "The password needs at least 6 characters.").max(72);
const fail = (message: string): Result => ({ ok: false, message });
const done = (message: string): Result => ({ ok: true, message });

// Everything here runs on the server. The service-role client is used only below,
// after requireRole; who may do what is also enforced by RLS on profiles.

// Logins are made with the service-role key, so the database cannot see who did it:
// log it with the staff member's own session (actor taken from the session). Never logs a password.
async function logAccount(supabase: Awaited<ReturnType<typeof createClient>>, summary: string, table: string, row: string) {
  await supabase.rpc("log_action", { p_summary: summary, p_table: table, p_row: row });
}

type LoginStudent = { id: string; admission_no: string; full_name: string };

// Creates the auth login for one student and links it. Returns an error message, or null on success.
// Used by "Create login" (one student) and by the bulk button.
async function createLoginFor(
  admin: ReturnType<typeof createAdminClient>,
  supabase: Awaited<ReturnType<typeof createClient>>,
  s: LoginStudent,
  pw: string,
): Promise<string | null> {
  const { data, error } = await admin.auth.admin.createUser({
    email: admissionToEmail(s.admission_no),
    password: pw,
    email_confirm: true,
    app_metadata: { role: "student", full_name: s.full_name }, // read by the handle_new_user trigger
  });
  if (error) {
    return error.code === "email_exists" ? "A login for this admission number already exists." : "Could not create the login.";
  }

  const { error: linkError } = await supabase.from("students").update({ user_id: data.user.id }).eq("id", s.id);
  if (linkError) {
    await admin.auth.admin.deleteUser(data.user.id); // no orphan login
    return "Could not link the login to the student. Nothing was saved.";
  }
  await logAccount(supabase, `Created a login for student ${s.admission_no} (${s.full_name})`, "students", s.id);
  return null;
}

export async function createStudentLogin(_prev: Result, formData: FormData): Promise<Result> {
  await requireRole("staff");
  const parsed = z.object({ studentId: z.string().uuid(), password }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Enter a password.");

  const supabase = await createClient();
  const { data: s } = await supabase
    .from("students")
    .select("id, admission_no, full_name, user_id")
    .eq("id", parsed.data.studentId)
    .maybeSingle();
  if (!s) return fail("Student not found.");
  if (s.user_id) return fail("This student already has a login.");

  const problem = await createLoginFor(createAdminClient(), supabase, s, parsed.data.password);
  if (problem) return fail(problem);

  revalidatePath("/portal/accounts");
  return done(`Login created. The student signs in with admission number ${s.admission_no} and the password you set.`);
}

export type BatchResult = { ok: boolean; message: string; failures: string[] } | null;

// One click = the next LOGIN_BATCH active students without a login, all with the same starting password.
// Small batches keep each request short; staff press the button again until nobody is left.
export async function createStudentLoginsBatch(_prev: BatchResult, formData: FormData): Promise<BatchResult> {
  await requireRole("staff");
  const parsed = z.object({ password }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Enter a password.", failures: [] };

  const supabase = await createClient();
  const { data: students } = await supabase
    .from("students")
    .select("id, admission_no, full_name")
    .eq("status", "active")
    .is("user_id", null)
    .order("admission_no")
    .limit(LOGIN_BATCH);
  if (!students?.length) return { ok: true, message: "Every active student already has a login.", failures: [] };

  const admin = createAdminClient();
  const failures: string[] = [];
  let created = 0;
  for (let i = 0; i < students.length; i += LOGIN_CHUNK) {
    const chunk = students.slice(i, i + LOGIN_CHUNK);
    const results = await Promise.all(chunk.map((s) => createLoginFor(admin, supabase, s, parsed.data.password)));
    results.forEach((problem, j) => (problem ? failures.push(`${chunk[j].admission_no}: ${problem}`) : created++));
  }

  const { count } = await supabase
    .from("students")
    .select("id", { count: "exact", head: true })
    .eq("status", "active")
    .is("user_id", null);

  revalidatePath("/portal/accounts");
  const left = count ?? 0;
  return {
    ok: failures.length === 0,
    message:
      `Created ${created} login${created === 1 ? "" : "s"}` +
      (failures.length ? `, ${failures.length} failed.` : ".") +
      ` ${left} student${left === 1 ? "" : "s"} still need${left === 1 ? "s" : ""} a login.`,
    failures: failures.slice(0, 10),
  };
}

// The add form's role choice. "owner" = role staff + is_owner (the profiles check requires it).
const accountRole = z.enum(["teacher", "staff", "owner"]);
const ownerDisplayRole = z.enum(["owner", "staff"]);
const asProfile = (r: z.infer<typeof accountRole>) => ({ role: r === "teacher" ? "teacher" : "staff", is_owner: r === "owner" });

export async function createStaffAccount(_prev: Result, formData: FormData): Promise<Result> {
  const me = await requireRole("staff");

  const parsed = z
    .object({
      full_name: z.string().trim().min(2).max(120),
      // A login code (QAT001) or a real email.
      login: z
        .string()
        .trim()
        .refine((v) => (v.includes("@") ? z.string().email().safeParse(v).success : isLoginCode(v))),
      phone: z
        .string()
        .trim()
        .transform((v) => v.replace(/[\s-]/g, ""))
        .pipe(z.union([z.literal(""), z.string().regex(/^(\+234|0)\d{10}$/)])),
      role: accountRole,
      password,
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return fail(
      field === "password" ? parsed.error.issues[0].message
        : field === "phone" ? "Phone must be a Nigerian number, e.g. 08012345678."
        : field === "login" ? "Login ID: a code of 3 to 30 letters, digits or - (e.g. QAT001), or a valid email."
        : "Please fill in the name, login ID, role and password.",
    );
  }
  const v = parsed.data;
  // Staff create teachers; only an owner creates staff and owner accounts (a staff member must not be able to mint more staff).
  if (v.role !== "teacher" && !me.is_owner) return fail("Only the owner can create staff or owner accounts.");

  const email = loginToEmail(v.login);
  const { data, error } = await createAdminClient().auth.admin.createUser({
    email,
    password: v.password,
    email_confirm: true,
    app_metadata: { ...asProfile(v.role), full_name: v.full_name },
  });
  if (error) {
    return fail(error.code === "email_exists" ? "This login ID is already used by another account (or a student's admission number)." : "Could not create the account.");
  }

  const supabase = await createClient();
  if (v.phone) await supabase.from("profiles").update({ phone: v.phone }).eq("id", data.user.id);
  await logAccount(supabase, `Created ${v.role === "owner" ? "an" : "a"} ${v.role} account for ${v.full_name} (${loginLabel(email)})`, "profiles", data.user.id);

  revalidatePath("/portal/accounts/staff");
  return done(`Account created for ${v.full_name}. They sign in with ${loginLabel(email)} and the password you set.`);
}

// An owner changes someone's role: Teacher · Staff · Owner. Never their own row, so an owner always remains.
// A plain profiles update with the owner's own session (RLS owner_update); the activity log records it.
export async function changeRole(_prev: Result, formData: FormData): Promise<Result> {
  const me = await requireOwner();
  const parsed = z.object({ userId: z.string().uuid(), role: accountRole }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("Choose a role.");
  if (parsed.data.userId === me.id) return fail("You cannot change your own role.");

  const supabase = await createClient();
  const { data: target } = await supabase.from("profiles").select("role").eq("id", parsed.data.userId).maybeSingle();
  if (!target || target.role === "student") return fail("Account not found.");

  const { error } = await supabase.from("profiles").update(asProfile(parsed.data.role)).eq("id", parsed.data.userId);
  if (error) return fail("Could not change the role.");

  revalidatePath("/portal/accounts/staff");
  return done("Role changed.");
}

// Owner display preference only; the real role and owner flag are never changed here.
export async function setOwnerDisplayRole(_prev: Result, formData: FormData): Promise<Result> {
  await requireOwner();
  const parsed = z.object({
    userId: z.string().uuid(),
    owner_display_role: ownerDisplayRole,
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("Choose Owner or Staff.");

  const supabase = await createClient();
  const { data: target, error: lookupError } = await supabase
    .from("profiles")
    .select("role, is_owner")
    .eq("id", parsed.data.userId)
    .maybeSingle();
  if (lookupError) return fail("Could not verify the account.");
  if (!target || target.role !== "staff" || !target.is_owner) return fail("Only an owner account can use this setting.");

  const { error } = await supabase
    .from("profiles")
    .update({ owner_display_role: parsed.data.owner_display_role })
    .eq("id", parsed.data.userId);
  if (error) return fail("Could not save the display preference.");

  revalidatePath("/portal/accounts/staff");
  revalidatePath("/portal/account");
  return done("Display preference saved.");
}

export async function resetPassword(_prev: Result, formData: FormData): Promise<Result> {
  const me = await requireRole("staff");
  const parsed = z.object({ userId: z.string().uuid(), password }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Enter a password.");

  const supabase = await createClient();
  const { data: target } = await supabase.from("profiles").select("role, full_name").eq("id", parsed.data.userId).maybeSingle();
  if (!target) return fail("Account not found.");
  // Staff reset students and teachers; staff and owner passwords are the owner's to reset.
  if (target.role === "staff" && !me.is_owner) return fail("Only the owner can change a staff password.");

  const { error } = await createAdminClient().auth.admin.updateUserById(parsed.data.userId, {
    password: parsed.data.password,
    // Whoever's password was reset sees the "set your own password" reminder again.
    user_metadata: { password_changed: false },
  });
  if (error) return fail("Could not change the password.");
  await logAccount(supabase, `Reset the password of ${target.full_name} (${target.role})`, "profiles", parsed.data.userId);
  return done("Password changed.");
}

// Disable / enable. RLS decides who may touch which profile (staff: students and teachers, owner: anyone).
export async function setActive(userId: string, active: boolean) {
  const me = await requireRole("staff");
  if (userId === me.id) return; // never lock yourself out
  const supabase = await createClient();
  await supabase.from("profiles").update({ active }).eq("id", userId);
  revalidatePath("/portal/accounts");
  revalidatePath("/portal/accounts/staff");
}
