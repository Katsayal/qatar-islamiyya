"use client";

import { useActionState } from "react";
import { setOwnerDisplayRole, type Result } from "./actions";

const initialState: Result = { ok: true, message: null };
const options = [
  { value: "owner", label: "Owner" },
  { value: "staff", label: "Staff" },
] as const;

export function OwnerDisplayForm({ userId, current }: { userId: string; current: "owner" | "staff" }) {
  const [state, formAction, pending] = useActionState(setOwnerDisplayRole, initialState);

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="userId" value={userId} />
      <fieldset>
        <legend className="mb-1 text-sm text-muted-foreground">Display as</legend>
        <div className="inline-flex rounded-lg border bg-background p-1">
          {options.map((option) => (
            <button
              key={option.value}
              type="submit"
              name="owner_display_role"
              value={option.value}
              aria-pressed={current === option.value}
              disabled={pending || current === option.value}
              className={`rounded-md px-3 py-1.5 text-sm disabled:cursor-default ${
                current === option.value ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>
      {state.message && (
        <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-primary" : "text-destructive"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
