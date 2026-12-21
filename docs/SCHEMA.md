# SCHEMA — Qatar Islamiyya Web App

> **SIMPLE IS KING**: fewest tables that meet the SPEC. Source of truth = `supabase/migrations/` (first: `20261008213115_init_schema.sql`, 21 tables). Keep this file in sync.

Conventions: `id uuid primary key default gen_random_uuid()`, `created_at timestamptz default now()`. Editable tables also have `updated_at timestamptz` and `updated_by uuid → profiles.id`. Enum-like columns use `text` + `check (...)`. **New tables (from 2026-10-30) need explicit grants** to `anon` (only if public), `authenticated` and `service_role` in the same migration, besides RLS, its policies and the audit trigger list (ARCHITECTURE §4 "Table grants"); the existing 25 tables keep their automatic grants.

## 1. People
### profiles  (1 row per auth user)
| column | type | notes |
|---|---|---|
| id | uuid PK | = auth.users.id |
| full_name | text | |
| phone | text | nullable |
| role | text | `teacher` · `staff` · `student` |
| is_owner | boolean | default false (staff only) |
| owner_display_role | text | `owner` · `staff`, default `owner`; presentation preference for owner badges only, never used for permissions |
| active | boolean | default true |
| hidden | boolean | default false; a hidden account is left out of the app's lists (directory, class and book teacher pickers, Salaries) but not out of the Activity log; set by hand in the database (SPEC §3) |

### students
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| admission_no | text unique | used for student login |
| full_name | text | |
| full_name_ar | text | nullable |
| gender | text | `male` · `female` |
| date_of_birth | date | nullable; required in the public application form only (the staff form and the CSV may leave it empty, T.5) |
| photo_path | text | path in private `student-photos` bucket: `students/<id>.jpg`, or `applications/<application_id>.jpg` when created from an application (file is reused, not copied) |
| address, local_government | text | required in the public application form only (was `town`) |
| previous_islamiyya | text | required in the public application form only (was `previous_school`) |
| blood_group | text | `A+` `A-` `B+` `B-` `AB+` `AB-` `O+` `O-` `Unknown`; required in the public application form only |
| student_phone | text | optional |
| entry_level | text | `hadda` · `sauka` · nullable |
| medical_notes | text | "larura" |
| notes | text | special notes |
| guardian_name, guardian_phone, guardian_address, guardian_local_government | text | (was `guardian_town`) |
| class_id | uuid → classes | current class (one class = one program) |
| status | text | `active` · `graduated` · `withdrawn` · `archived` |
| admitted_on | date | |
| user_id | uuid → profiles | nullable, for student portal |

## 2. Structure
### academic_years
| id | name (`2026/2027`) | starts_on | ends_on |

### terms
| id | academic_year_id → academic_years | number (1–3) | starts_on | ends_on |

**Current term = the term whose dates contain today** (single source of truth; no `is_current` flags). Term dates must cover the whole year with no gaps (Aug–Nov, Dec–Mar, Apr–Jul). SQL helper: `term_for_date(date)`. The academic-setup form takes the year start + the three term end dates and derives each term start (previous end + 1 day), so gaps cannot be created.

### classes
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| name | text | e.g. qari name / halqa name / "Barnamaj" |
| name_ar | text | nullable |
| program | text | `tahfiz` · `maahad` · `barnamaj` |
| level | int | nullable (Tahfiz 1–5+) |
| hifz_unit | text | `lines` · `pages` · null (Barnamaj) |
| sort_order | int | |
| active | boolean | |

### class_teachers
| class_id → classes | teacher_id → profiles | PK (class_id, teacher_id) |

## 3. Qur'an & hifz
### quran_ayahs  (reference, 6,236 rows, read-only)
| surah int | ayah int | page int (1–604) | line int (1–15) | end_page int | end_line int | juz int | PK (surah, ayah) |

Start and end position of each ayah (long ayahs span lines/pages). Data: generated migration `20261008234915_quran_ayahs_data.sql` from `scripts/build-quran-data.mjs` (quran.com API v4). No Qur'an text stored.

### hifz_entries
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| student_id | uuid → students | |
| class_id | uuid → classes | **set by trigger** = student's current class |
| term_id | uuid → terms | **set by trigger** = `term_for_date(entry_date)` |
| teacher_id | uuid → profiles | **set by trigger** = `auth.uid()` |
| entry_date | date | |
| absent | boolean | default false; if true, range/grade are null |
| lesson_type | text | `new` · `murajaah` |
| start_surah, start_ayah, end_surah, end_ayah | int | |
| start_page, end_page | int | computed |
| pages | numeric(5,2) | computed amount |
| lines | int | computed amount |
| grade | text | `jayyid` · `jayyid_jiddan` · `mumtaz` |
| note | text | nullable |
Index: (student_id, entry_date).

## 4. Barnamaj
### books
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| term_number | int | 1–3 |
| subject | text | الفن, e.g. الفقه |
| title | text | Arabic title |
| author | text | |
| study_type | text | `hifz` · `istizhar` · `sharh` · nullable (blank in the school's PDF; migration `20261009100754_books_study_type_nullable.sql`) |
| teacher_id | uuid → profiles | nullable |
| started_on, finished_on | date | nullable |
| sort_order | int | |

### attendance  (Barnamaj, one row per student per day)
| id | student_id → students | term_id → terms (**trigger** = `term_for_date(att_date)`) | att_date | status (`present` · `absent` · `excused`) | recorded_by → profiles (**trigger** = `auth.uid()`) |
Unique: (student_id, att_date).

### exam_results
| id | student_id | book_id → books | term_id (chosen in form, default current term) | score int (0–100) | entered_by (**trigger** = `auth.uid()`) |
Unique: (student_id, book_id, term_id).

## 5. Reports & fees
### report_comments
| id | student_id | term_id (chosen in form, default current term) | comment text | teacher_id (**trigger** = `auth.uid()`) |
Unique: (student_id, term_id).

### student_fees
| id | student_id | term_id | amount_due int (₦) | amount_paid int (₦, running total) | status (`unpaid` · `part` · `paid`, **derived by the app on every save**: paid ≥ due and due > 0 → paid; paid > 0 → part; else unpaid) | note |
Unique: (student_id, term_id).

### payment_proofs  (student portal phase)
| id | student_id | term_id | file_path | status (`pending` · `verified` · `rejected`) | verified_by |

### salary_rates  (**owner only**, one row per teacher/staff/owner)
| profile_id → profiles (PK) | monthly_amount int (₦, ≥ 0) |
The fixed monthly salary. Kept in its own table, **not on `profiles`**, because staff can read every profile row and RLS is per row.

### salary_months  (**owner only**, one row per person per month)
| id | profile_id → profiles | month date (always the 1st) | amount_due int (₦, copied from the rate when the month is set, editable) | amount_paid int (₦, running total) | status (`unpaid` · `part` · `paid`, **derived by the app on every save** like `student_fees`) | note |
Unique: (profile_id, month). Profiles are never deleted (accounts are disabled), so history stays.

## 6. Content
### posts
| id | title | body (markdown) | lang (`en` · `ar` · `ha`) | audience (`public` · `internal` · `students`) | cover_path | published_at | author_id |

### gallery_items
| id | image_path | caption | sort_order |
`image_path` = `gallery/<id>.jpg` in the public `site` bucket (a JPEG shrunk in the browser by the upload form). `sort_order` is unused (default 0; no reordering, R.4): lists sort by `created_at` newest first.

### documents
| id | title | file_path | category | visibility (`general` · `vault` · `students`) | uploaded_by |

## 7. Public intake & settings
### applications  (mirrors the paper form)
| id | program | full_name | date_of_birth | gender | blood_group | address | local_government | previous_islamiyya | student_phone (optional) | entry_level | photo_path (`student-photos` bucket, `applications/<id>.jpg`) | guardian_name | guardian_address | guardian_local_government | guardian_phone | medical_notes | notes | consent boolean | status (`new` · `accepted` · `rejected`) | student_id (set on accept) |

### contact_messages
| id | name | phone | message | handled boolean |

### correction_requests  (student portal phase)
| id | student_id | message | status (`open` · `done`) |

### school_settings  (single row)
| id = 1 | bank_name | account_name | account_number | signature_path |
Exactly one row, `id = 1` (check constraint). The app only ever updates it (staff have no insert policy), so **never delete it**: a missing row makes "Save bank details" and "Upload signature" match nothing and still say "saved". The live row went missing and was re-created on 2026-10-18 by migration `…_restore_school_settings_row` (`insert … on conflict do nothing`).

### hijri_offsets  (H.1, one row per offset change)
| id | starts_on date (unique) | days smallint (−2…2) | created_at | updated_at | updated_by |
"From `starts_on`, shift the Umm al-Qura date by `days`." A date uses the row with the latest `starts_on` on or before it; dates before the first row use 0 (SPEC §11a). Column is `days` because `offset` is an SQL keyword. Read: everyone (anon too: public news dates); write: staff.

## 8. Server-set fields (triggers)
A `before insert` trigger fills these; values sent from forms are ignored:
- `hifz_entries`: `term_id`, `class_id`, `teacher_id`
- `attendance`: `term_id`, `recorded_by`
- `exam_results.entered_by`, `report_comments.teacher_id`
- `updated_at` / `updated_by` on every editable table (before update)
Insert fails with a clear error if no term contains the date.

## 8a. Extra constraints & delete rules (from the init migration)
- `terms`: no overlapping date ranges (exclusion constraint); `number` unique per year.
- `hifz_entries`: absent ⇒ lesson/range/pages/lines/grade all null; present ⇒ all required (surah/ayah **and** page range stored).
- `profiles`: `is_owner` only allowed when `role = 'staff'`.
- `applications.consent` must be true. `school_settings` has exactly one row (`id = 1`), seeded.
- Deleting a student cascades to hifz, attendance, exams, comments, fees, proofs, correction requests; `applications.student_id` → null. Classes/profiles cannot be deleted while referenced (teachers are disabled via `active`).
- New auth user → `handle_new_user()` trigger (after insert **or update** of `raw_app_meta_data`, because Supabase's admin createUser sets app_metadata in a follow-up update) creates the `profiles` row from `role`, `full_name`, `is_owner`. Users without a role get no profile → no portal access. Later role changes go through `profiles`, not metadata.
- Context triggers use `auth.uid()`, so hifz/attendance/exam/comment inserts need a logged-in user.
- RLS policies: `20261008214129_rls.sql`. Helpers (`security definer`, false for inactive users, execute = authenticated only): `is_staff()`, `is_owner()`, `is_member()` (active teacher/staff), `teaches_class(id)`, `teaches_student(id)`, `my_student_id()`.
- `lock_fields()` before-update trigger on hifz/attendance/exams/comments keeps student, class, recorder (and book) unchanged; term recomputed from the date.
- Teachers cannot delete hifz/attendance (staff only). Teachers/students see only their own profile for now (widen when Phase 3/5 screens need teacher names).
- `hifz_lines_by_student(p_class, p_from, p_to)` (migration `20261009111346_…`, security invoker so RLS applies, execute = authenticated only): per active student of a class, lines of all `new` entries (all time and inside a date range). Used by the class page progress overview (3.3b) and later the staff dashboard (4.5); done in SQL because the API returns at most 1,000 rows.
- `term_report_stats(p_class, p_term)` (migration `20261010054453_term_report_stats.sql`, security invoker, execute = authenticated only): per active student of a class, all-time and in-term lines of new hifz, present/absent hifz days, grade counts on new lessons, and Barnamaj attendance counts for the term. Used by the report cards (4.4).
- `my_class_teacher_names()` (migration `…_student_class_teachers.sql`, security definer, execute = authenticated only): names of the active teachers of the logged-in student's class (empty for everyone else); since `20261012001239_staff_as_class_teachers.sql` this includes staff members assigned to the class (role teacher or staff). Students cannot read other `profiles` rows, so the student dashboard (5.1) uses this instead of widening the profiles policy.
- `my_juz_progress()` (migration `20261010110553_student_juz_progress.sql`, security invoker, execute = authenticated only): 30 rows (juz, total_ayahs, done_ayahs) for the logged-in student; done = distinct ayahs covered by their own new, non-absent hifz entries (repeats not double counted). Empty for non-students. Used by the student hifz page (5.2). Totals/term/pace there reuse `hifz_lines_by_student` and `term_report_stats` (invoker, so a student gets only their own row).
- `set_my_phone(p_phone text)` (migration `20261022171208_set_my_phone.sql`, security definer, execute = authenticated only): sets `profiles.phone` of the logged-in user (null or empty clears it; must be `+234…` or `0…` plus 10 digits). Does nothing for inactive users and students. Used by My account (P.2); it is the only way a teacher or staff member changes their own profile row.
- Storage policies for students (migration `20261010122749_student_storage_policies.sql`, bucket `private`): `student_read_signature` (select the object whose name = `school_settings.signature_path`), `student_proofs_insert` / `student_proofs_read` (name starts `proofs/<my_student_id()>/`). `payment_proofs.file_path` holds that path; the server action builds it, never the form.
- **Hidden student columns** (migration `20261010212048_f1_security_fixes.sql`): `students.notes` and `students.medical_notes` are not granted to `anon`/`authenticated` (column privileges; RLS is per row), so a student cannot read them even on their own row. Staff and teachers read them with `student_notes()` (security definer: staff all, teachers their classes, others nothing; filter with `.eq('id', …)`). Selects list columns with `STUDENT_COLUMNS` (`src/lib/student-schema.ts`), never `*`. **A new `students` column must be added to that grant** (and to `STUDENT_COLUMNS`), or nobody can select it. Writes are unaffected.
- Bucket limits (same migration): `site`, `student-photos` 2 MB images; `private` 2 MB images + PDF; `documents`, `vault` 5 MB any type.
- Checks: `supabase/rls-checks.sql` (self-contained, rolls back) → `npx supabase db query --linked -f supabase/rls-checks.sql`.

## 8b. Activity log (L.1, migration `…_audit_log.sql`)
### audit_log  (**owner read only**, written by the database)
| id bigint identity | at timestamptz | actor_id → profiles (null = website/system) | actor_name text (copied at the time) | action (`create` · `edit` · `delete` · `account`) | table_name | row_id text | old jsonb | new jsonb | summary text (account entries) |
Indexes: (at desc), (actor_id, at desc), (table_name, at desc).
- `audit_row()` AFTER trigger (security definer). create → `new` = whole row; delete → `old` = whole row; edit → only changed keys in `old`/`new` (ignores `updated_at`, `updated_by`, `created_at`), no row when nothing changed. `row_id` = `id`, or `class_id` (class_teachers), `profile_id` (salary_rates).
- **Full (insert/update/delete):** academic_years, terms, classes, class_teachers, students, books, student_fees, posts, gallery_items, documents, school_settings, salary_rates, salary_months, hijri_offsets (H.1).
- **Edits only (update/delete):** hifz_entries, attendance, exam_results, report_comments, payment_proofs, applications, contact_messages, correction_requests, profiles.
- `log_action(p_summary, p_table, p_row)` (security definer, authenticated, refuses unless `is_staff()`): explicit `account` entries from `accounts/actions.ts`.
- RLS: select = `is_owner()`; no write policies and insert/update/delete revoked from anon/authenticated.

## 9. RLS summary
| table | anon | student | teacher | staff |
|---|---|---|---|---|
| profiles | – | own | own | read all; edit student and teacher profiles only (role locked: `staff_update_teachers`, migration `…_staff_manage_teachers.sql`); owner edits anyone |
| students | – | own (without `notes`, `medical_notes`) | select where teaches_class(class_id); notes via `student_notes()` | all; notes via `student_notes()` |
| classes, class_teachers, terms, academic_years | – | select | select | all |
| quran_ayahs | – | select | select | select |
| hifz_entries | – | own | select/insert/update own classes | all |
| attendance, exam_results, report_comments | – | own | select/insert/update own classes | all |
| books | – | select | select | all |
| exam_results (teacher write) | – | – | only for books where `books.teacher_id` = them | all |
| student_fees | – | own | – | all |
| payment_proofs | – | own (insert/select) | – | all |
| posts | public only | public + students | public + internal | all |
| gallery_items | select | select | select | all |
| documents | – | `students` visibility | `general` + `students` | all incl. vault |
| applications, contact_messages | none (inserted by server action) | – | – | all |
| school_settings | select (bank details are public; signature file stays in a private bucket) | select | select | update |
| hijri_offsets | select | select | select | all |
| correction_requests | – | own (insert/select) | – | all |
| salary_rates, salary_months | – | – | – | **owner only** (`is_owner()`); non-owner staff get nothing |
| audit_log | – | – | – | **owner select only**; written only by `audit_row()` / `log_action()` |
