# PROGRESS — Qatar Islamiyya Web App

> Read this at the start of each session. Start with **Current status**; update this file and directly affected docs when work is completed. Commit or push only when the owner says.
> Keep changes simple and mobile-first.

## Current status
- **Project:** Public English/Arabic website and staff, teacher, and student portals for Madrasatu Hajiya Hindatu (Qatar Multi-Purpose Centre).
- **Latest feature:** On 2026-12-22, added a Markdown toolbar for bold, italic, headings, bullet/numbered lists and links, with live preview. Typecheck, lint, tests and production build pass.
- **Completed:** Phases 0–5, visual overhaul, requested follow-up features, and go-live preparation through G.1 implementation. The live Supabase project already contains the school's data; there is no separate production database.
- **Latest:** On 2026-12-21, added the school's history and leadership portraits to the About page in English and Arabic; these app changes are not deployed. Also added an owner-only display preference (Owner/Staff) without changing actual roles or permissions. Ustaz Usamatu Sani Nadede is set to display Staff. The additive column migration is applied to live Supabase; that app code is not deployed.
- **Previous update:** On 2026-12-20, Next.js and `eslint-config-next` were upgraded to 16.5.3 and `npm audit fix` cleared all reported vulnerabilities. Typecheck, lint, 78 tests, and production build passed. Commit `01a2402` was merged to `main` in PR #1 (`ebbc950`). Live smoke checks passed for `/`, `/about`, `/news`, `/gallery`, `/ar`, and `/health`.
- **Earlier blank-site incident:** Netlify logged `NEXT_STATIC_GEN_BAILOUT` for `/[lang]`; local builds and page checks did not reproduce it. The cause is unconfirmed; neither the news post nor its cover is a proven cause.
- **Next task: F.3 Go-live** — first create the real academic year before recording school activity. The live `2026` and `2027` years are test years, not the real academic year.
- **Tracked separately:** G.1 still needs owner action in Search Console. X.9 (some root-level dotted URLs return 500 on Netlify) is investigated but unresolved; real pages work and no data leak was found.
- **Last updated:** 2026-12-21

## Working prompt
Read this file and the relevant SPEC/ARCHITECTURE/SCHEMA sections. Work on the next task identified above, follow `CLAUDE.md`, then run the relevant checks and update the docs. Commit only with the owner's approval.

---

## Completed work

### Foundation and public site
- [x] **Phase 0 — Foundation:** Scaffolded the Next.js/TypeScript/Tailwind app, shared responsive layout, fonts and design tokens; configured Supabase and Netlify. No local Supabase/Docker environment is used.
- [x] **Phase 0b — Database and auth:** Added the app schema (21 tables), triggers, RLS policies (54 policies) and storage buckets; implemented role-based login and access; loaded 6,236 Qur'an ayahs with page/line data and tested hifz helpers.
- [x] **Phase 1 — Public website:**
  - **1.1 Home:** Program cards, admissions links, latest public posts and school information.
  - **1.2–1.3 About, Contact and Programs:** Content-driven pages, contact form, map/WhatsApp links and Tahfiz, Ma'ahad and Barnamaj sections. About copy and curriculum details need school approval.
  - **1.4 Admissions:** Rules, fees/schedule information, downloadable form, and an online application with consent and optional photo upload. Bank details can be shown when staff add them. Fees, rules and school times need final confirmation.
  - **1.5 News & Gallery:** Public lists and article pages, metadata and sitemap. Posts use Markdown rendered without raw HTML; images use the public site bucket.

### Staff, teacher and student portals
- [x] **Phase 2 — Staff core (2.1–2.8):**
  - **2.1–2.2:** Role-aware portal navigation; academic years, terms, classes and teacher assignments. Terms are derived from the academic year dates; the current term is selected automatically.
  - **2.3–2.4:** Searchable/filterable student list and create/edit/archive/restore flows, with private student-photo uploads and guarded deletion.
  - **2.5:** CSV template, row-level validation report and all-or-nothing add-only import (up to 500 students); export supports Excel.
  - **2.6:** Staff review applications, accept them into a class and create a student record, or reject them. Contact messages are also handled in the portal.
  - **2.7:** Staff manage student logins; owners manage teacher and staff accounts. Password resets and account disabling are role-checked server-side.
  - **2.8:** Per-student, per-term fee records with derived unpaid/part-paid/paid status, running payments, filters, totals and safe bulk creation.
- [x] **Phase 3 — Teacher tools (3.1–3.6):**
  - **3.1:** Teachers see assigned classes and their active students; staff can access all classes.
  - **3.2:** Record hifz by ayah or page, with lesson type, grade, absence and note. Pages/lines and academic term are computed on the server; dates use Lagos time and reject future entries.
  - **3.3–3.3b:** Student hifz history, new pages out of 604, Ma'ahad pace and below-two-page warning; class pages summarize progress and sort students who are behind. Pace uses a 90% threshold and database aggregation avoids API row limits.
  - **3.4:** Barnamaj-only daily attendance with Present/Absent/Excused and update-in-place for an existing date.
  - **3.5:** Staff manage Barnamaj books; assigned teachers enter 0–100 marks. The 43-book curriculum is loaded by staff when ready; no pass mark has been set by the school.
  - **3.6:** One term comment per student, editable by staff or an assigned teacher.
- [x] **Phase 4 — Content and reports (4.1–4.7):**
  - **4.1 Posts:** Staff create drafts or public/internal/student posts with optional covers; readers see only posts for their audience. Markdown does not render raw HTML.
  - **4.2–4.3 Documents and Gallery:** General documents are available to teachers; the vault is staff-only, with signed downloads. Staff upload and caption gallery images; images are resized in the browser.
  - **4.4 Report cards:** Print-friendly student or class cards include hifz totals or Barnamaj marks, attendance, term comment and director signature when configured.
  - **4.5–4.7:** Staff dashboard shows student/fee counts and Ma'ahad pace; staff promote or graduate students between classes; Settings manages bank details and the private signature image. School name/address/phones remain code-managed.
- [x] **Phase 5 — Student portal (5.1–5.5):** Students see their own dashboard, profile and correction requests; hifz history/progress; Barnamaj attendance, books and marks; report cards, fees and proof-of-payment; and staff-published resources/posts. RLS keeps student data scoped to the signed-in student.
- [x] **Phase 5b — Student data and logins (B.1–B.6):** Added bio fields and aligned staff/application forms and the 16-column CSV format. Students can change their password; staff can create logins in batches of 10. Staff can leave incomplete imported bio fields blank; public applications still require the designated fields.
- [x] **Phase 5c — Staff accounts and salaries (C.1–C.2):** Teacher/staff directory and account controls, personal password and phone settings, and owner-only salary rates, monthly records and CSV export.

### Improvements, live data and follow-up
- [x] **Visual overhaul (O.1–O.6):** Applied the school's green/gold identity to public pages and portals; standardized navigation, buttons, forms, badges and student progress displays.
- [x] **Owner-requested fixes (X.1–X.7):** Improved academic-year deletion/sorting and staff teacher assignment; fixed stale form state after navigation; reorganized class/student pages and search; corrected book status dates; standardized controls and added Academic tabs.
- [x] **F.1 Security review:** Rechecked RLS and server-side authorization; restricted student access to private notes; added CSV formula protection, storage limits and security headers. Public forms have no rate limiting (documented accepted risk).
- [x] **L.1 Activity log:** Added owner-only audit history for selected record and account changes.
- [x] **F.2 Performance and mobile polish:** Reviewed public-site performance and mobile layouts.
- [x] **S.1 Student import:** Imported 287 school records; later live database cleanup removed throwaway test data.
- [x] **P.1, M.1–M.3, E.1:** Added password visibility, student moves between classes, Students tabs, shared paging and improved student CSV export.
- [x] **R.1–R.4:** Enabled multiple teachers per class, login codes and owner roles, on-page confirmations, a gallery redesign and the Arabic public site.
- [x] **H.1, D.1–D.2:** Added Hijri date display and collapsible dashboard, Classes and Gallery sections.
- [x] **T.1–T.5:** Set up teacher/staff directory and live class/account data; removed test accounts/rows; hid the owner's account from ordinary lists; made staff student bio fields optional when unknown.
- [x] **P.2:** Teachers and staff can update their own phone number without changing their role or other profile fields.
- [x] **X.8:** Upgraded Next.js 16.4.0 → 16.4.2; superseded by X.10.
- [x] **X.10:** Upgraded Next.js and `eslint-config-next` 16.4.2 → 16.5.3 and cleared the audit findings; merged to `main`.
- [x] Public news cards on `/news` and the homepage link across the full tile, including cover images; keyboard focus is visible.
- [x] Owner display preference: owners may show the badge as Owner or Staff from My account; any owner can update another owner's preference from the account card. Real roles, privileges, and audit classification are unchanged.
- [x] Added the school's supplied three-part history to the English and Arabic About page.
- [x] Added Director and Principal portrait cards to the English and Arabic About page using the supplied images, with smaller circular frames and gold borders.

## Remaining work

### G.1 — Search appearance and Google listing
- [ ] Implementation is live: `robots.txt`, sitemap, link previews, structured data, and Google Search Console verification file `public/googleb05340d5f5107c32.html`.
- **Owner steps:** Open Search Console, click Verify, submit `sitemap.xml`, request indexing, and monitor the Pages report. The verification file must remain in `public/`.
- The WhatsApp link preview was confirmed by the owner. Google Business Profile setup is also an owner/school task; see below.

### X.9 — Root-level dotted URLs
- [ ] Investigated 2026-10-22; some nonexistent single-segment paths such as `/favicon.ico` and `/wp-login.php` return 500 on Netlify. Real routes/files work; impact is low and no data leak was found.
- **Decision pending:** Current recommendation is to leave it unless Netlify logs or real traffic show a reason to change it.

### F.3 — Go-live
- [ ] **Create the real academic year first.** The current `2026` and `2027` entries are test years; ensure the real dates/terms are correct before hifz, attendance, or fees are recorded.
- The single Supabase project is already live; do not create a second project or run another `db push` as a go-live step. The live database has 14 classes, 287 students/logins, and 29 teacher/owner accounts.
- Decide a backup/recovery approach: the free plan has no automatic backups. If relying on migrations for recovery, first address the replay-safe grants migration noted in ARCHITECTURE §4.
- Confirm Auth sign-up remains disabled and complete owner handover.
- **Domain:** Keep `qatar-islamiyya.netlify.app` for now. If the school later gets a domain, follow the domain checklist in ARCHITECTURE §9 and update the site URL, Auth, sitemap, and Search Console.

## Pending from the school / owner
- Vision and mission wording is acceptable for now.
- Provide bank account details and the director's signature image.
- Confirm whether Barnamaj has an exam pass mark.
- Confirm school days/times; the admissions and programs content currently disagree.
- Have a Hausa reader review the admissions-rule translation and approve the donation-page wording.
- Provide approved public/gallery photos and proofread the Arabic site, especially program names and descriptions.
- Confirm asatiz phone numbers, Barnamaj book assignments, Tahfiz class levels, and students for the empty Tahfiz-Imam Shu'ubah class. Teachers can add their own phone numbers.
- Set up the school's Google Business Profile (Maps listing).

## Recent notes
- **2026-12-21:** Added Director and Principal portrait cards in English and Arabic, using the supplied originals with CSS-controlled upper-body framing in smaller circular tiles with gold borders.
- **2026-12-21:** Added the school's supplied English and Arabic history to the About page; vision and mission wording is acceptable for now.
- **2026-12-20:** Security update and audit fixes passed typecheck, lint, 78 tests and production build; PR #1 was merged. Live public routes returned 200 and the recent news post rendered. The original Netlify failure remains unexplained; the post content and cover have not been established as its cause.
