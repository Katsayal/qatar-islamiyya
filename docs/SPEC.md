# SPEC — Qatar Islamiyya Web App

> Guiding principle: **SIMPLE IS KING.** Build the simplest thing that meets each requirement. All screens are **mobile-first**.

## 1. School
- **Name:** Madrasatu Hajiya Hindatu (Qatar Multi-Purpose Centre) — مدرسة الحاجة هندة (قطر دورا)
- **Address:** Zango Road, Daura, Katsina State, Nigeria
- **Phones:** 08038102495 · 09060456171 · 07038782451
- Logo received 2026-10-11 (brand colours taken from it). Pending: about content (history, leadership), bank details, director signature, photos. The site stays on qatar-islamiyya.netlify.app for now (no domain bought, decided 2026-10-22).

## 2. Surfaces
1. **Public website** — open to everyone.
2. **Teacher & Staff portal** — `/portal`, login required.
3. **Student portal** — `/portal/student`, built last.

## 3. Roles & permissions
| Capability | Public | Student | Teacher | Staff | Staff + Owner |
|---|:-:|:-:|:-:|:-:|:-:|
| View public site, submit application/contact | ✅ | ✅ | ✅ | ✅ | ✅ |
| View own records only | | ✅ | | | |
| View students in own classes | | | ✅ | ✅ | ✅ |
| Record hifz / Barnamaj attendance / exam marks / term comments (own classes) | | | ✅ | ✅ | ✅ |
| Read internal posts & general documents | | student posts only | ✅ | ✅ | ✅ |
| View all students, classes, totals | | | | ✅ | ✅ |
| Add / edit / archive / delete students | | | | ✅ | ✅ |
| Manage classes, teacher assignments, Barnamaj books | | | | ✅ | ✅ |
| Create posts, upload documents | | | | ✅ | ✅ |
| Staff-only vault documents | | | | ✅ | ✅ |
| Applications, fee status, report cards | | | | ✅ | ✅ |
| Create student accounts | | | | ✅ | ✅ |
| Create teacher accounts; reset password / disable a teacher | | | | ✅ | ✅ |
| View the teacher & staff directory (read-only) | | | | ✅ | ✅ |
| Create staff accounts; reset password / disable staff | | | | | ✅ |
| Create owner accounts; change anyone's role (teacher ⇄ staff ⇄ owner) | | | | | ✅ |
| Change own password | | ✅ | ✅ | ✅ | ✅ |
| Set / change / clear own phone number (My account) | | | ✅ | ✅ | ✅ |
| Salary records (rates, monthly payments, CSV) | | | | | ✅ (owner only) |

- No public sign-up. Staff create accounts. Plain passwords, no MFA (for now).
- **Teacher and staff logins:** they sign in with a **login ID code** (`QAT001` style, like a student's admission number; letters, digits and `-`, 3 to 30 characters, not case-sensitive) or with a real email; the add form takes "Login ID (a code, or an email)" and, after a successful add, clears everything but the role so the next person can be added. The 28 asatiz (QAT001 to QAT029, QAT007 unused) were created once in October 2026 by a one-off script with one shared starting password: everyone as a teacher, except two owners (QAT001 and QAT014); the school can change roles later. No import tool for teachers and staff for now (add them one by one).
- **Owners:** all owners are equal. An owner can create another owner and **change the role** of any other teacher, staff member or owner (Teacher · Staff · Owner, with a confirm; recorded in the activity log). Nobody changes their own role, so there is always at least one owner. Class assignments stay as they are after a role change.
- **Owner display preference (2026-12-21):** each owner can choose whether their role badge says **Owner** or **Staff** from My account; any owner can change another owner's display from the account card. It is presentation only: the account remains `role = staff` and `is_owner = true`, and every permission check and audit classification uses those real fields. Default display is Owner.
- **Hidden support account:** one account (the developer's, kept for testing and support) can be marked `hidden` in the database (no screen for it). A hidden account is left out of every list in the app: the Teachers & staff directory, the teacher checklist of the class form, the book teacher dropdowns and the Salaries lists. It still signs in normally, keeps its owner powers and its actions still appear, under its real name, in the Activity log. The school's other owners should be told it exists.
- **Own phone number (P.2, 2026-10-22):** teachers, staff and owners set, change or clear their own phone on My account (Nigerian number, optional). It is shown in the Teachers & staff directory to staff and owners only, not to other teachers or students. Nobody else edits it for now (no box in the directory), the name and role stay editable by staff / the owner only, and there is no reminder to fill it in. No photos for teachers and staff (decided).
- **Password reminder:** teachers, staff and owners see the same "you are using the password the school gave you" reminder as students on their portal home until they set their own password; a reset by staff or the owner brings it back.
- Student login = **admission number + password**. Staff create the logins in bulk (one shared starting password typed once, e.g. "qatar999", never stored; done in batches of 10 to stay inside the server time limit). Students can **change their own password** in their profile (plain, min 6 characters); staff can still reset it. Not forced at first login: the student dashboard shows a reminder until the student has set their own password.
- **Student bio data** (the school's own list): name, admission no., blood group, address, date of birth, gender, local government, previous Islamiyya. All eight are **required** in the public application form. The **staff student form and the CSV import** are more relaxed (T.5, 2026-10-22), because the school's existing lists are incomplete and a photo or a single correction must be savable on any student: they require only admission no., full name and gender (class is optional but must match an existing class); the other five may be empty (in the CSV a cell with `X`, `-`, `N/A` or nothing is empty) and are completed whenever they are known. A filled value that is wrong (bad date, unknown blood group) is still rejected. Admission no. is assigned by staff when the student is created or an application is accepted (the format, e.g. M26TF1023, is decided by the school). Optional: student phone, entry level, class, medical notes, guardian details, Arabic name, staff notes. Blood group is a dropdown (A+, A−, B+, B−, AB+, AB−, O+, O−, Unknown).
- Guardian accounts: not now (guardian details stored on student record).

## 4. Academic calendar
- One calendar for all programs. Academic year Aug–Jul.
- **Term 1:** Aug–Nov · **Term 2:** Dec–Mar · **Term 3:** Apr–Jul.
- Promotion happens at end of year.

## 5. Programs
A student belongs to **exactly one class** (therefore one program). A teacher can teach many classes. Classes are mixed boys & girls (gender stored for reports only).

### 5.1 Tahfiz
- Six classes, each named after a famous qari: Imam Warsh, Qalun, Khalaf, Nafi'u, Hafs and Shu'ubah (Shu'ubah has no students yet). The level order (Level 1 → 5+) is still to be confirmed by the school, so levels are empty for now. One or more teachers per class.
- Daily hifz entry: **New hifz** or **Muraja'ah** (teacher chooses).
- Amount unit set per class: **lines** (lower levels) or **pages** (higher levels).
- End of year: promotion to next level.

### 5.2 Ma'ahad (flagship)
- Full Qur'an memorisation in **one year** (3 terms), students and teachers in the mosque.
- Students grouped in **Halqas** (seven classes, named `Ma'ahad-Imam …`: Aasim, Hamza, Ibn Aameer, Ibn Amru, Ibn Kathir, Kisa'i, Nafi'); one or more teachers per halqa.
- Daily hifz entry, unit = pages. **Minimum 2 pages**; entries below 2 pages are flagged.
- Progress view: pages memorised / 604, % of Qur'an, simple pace indicator. Pages memorised = lines of all *new* entries ÷ 15. Pace (current academic year, calendar days): expected = 604 × days elapsed ÷ days in the year; "on track" at ≥ 90% of expected; projected finish = at the current rate.

### 5.3 Barnamaj — "Program of Qualifying Students in Basic Islamic Education"
- **One class**, several teachers. Each teacher teaches a **book**; when finished, another teacher takes the next book.
- Curriculum: ~40 books per year grouped by term → subject (فن) → book (title, author, study type: حفظ / استظهار / شرح). Source: school's program PDF.
- **Attendance once per school day** (any assigned teacher can take it). Days: Sat–Sun 8:30–4:00, Tue–Wed 3:00–6:00.
- **End-of-term exam per book, marked out of 100.**

## 6. Hifz recording (Tahfiz + Ma'ahad)
- Mushaf: **Hafs, 604-page 'Uthmani Madinah print**.
- Teacher enters a range **by surah/ayah** or **by page**; system computes pages and lines from Qur'an reference data.
- Fields: date, student, lesson type (new / muraja'ah), range, grade (**Jayyid · Jayyid Jiddan · Mumtaz**), optional note.
- Only satisfactory recitations are recorded (no "repeat" grade).
- **Absent** option on the entry screen → the hifz record doubles as attendance for these programs.

## 7. Public website (mobile-first)
| Page | Content |
|---|---|
| Home | Hero/welcome (some Arabic) and a quick-facts strip, three program cards, how admission works, school days and fees, latest news, Apply / WhatsApp / Call band, donation section |
| About | History, vision, mission, leadership. Vision and mission are drafted (the school should approve the wording); history and leadership are pending. |
| Programs | Tahfiz, Ma'ahad, Barnamaj: what each one is, how it works, and an Apply button. No curriculum table on the site (the curriculum stays in the portal's Barnamaj books). Ends with the same Apply / WhatsApp / Call band as the home page. |
| Admissions | Requirements & rules (English; translated from the school's Hausa original), fees, schedule, **online application**, downloadable PDF form, bank details |
| News & Events | Posts with audience = public |
| Gallery | Images uploaded by staff, one grid, newest first (square tiles). Tapping a photo opens it full size (a plain link to the image; Back returns). No albums for now (R.4, 2026-10-21). |
| Contact | Phones, WhatsApp link, Google Maps embed (Zango Road), contact form |
| Donate | Linked from the last home-page section and the footer (not in the main menu). Shows the school bank details (same Settings record) and a WhatsApp / call link so donors can tell us about their gift. No online payment (see §11). |
| Login | One login page → redirects by role |

- Page text lives in the code (simple TS/MD content files). News/gallery come from the database.
- **Search appearance (G.1, 2026-10-22):** `/robots.txt` allows the public pages and blocks `/portal`, `/health` and `/api` (the login page is not blocked but marked `noindex`, because a blocked page cannot be read, so Google would never see its `noindex`); it points to `/sitemap.xml`. Sharing a link (WhatsApp, Facebook) shows a preview: one image for both languages (the logo on deep green with the school's names), the page title, and for a news article its cover photo when it has one. The home page carries structured data describing the school (name in both languages, address, phones, logo). The school has no social media accounts, so none are listed. The site is to be submitted to Google Search Console (HTML-file verification, done by the owner) and the school sets up its own Google Business Profile (the Maps listing) separately.
- **Two languages (R.3):** every public page exists in English at `/…` (the default, unchanged URLs) and in Arabic at `/ar/…` (right to left). A button in the header switches to the same page in the other language; it shows the other language only: the Qatar flag + "AR" on English pages, the Nigeria flag + "EN" on Arabic pages (owner's choice, 2026-10-20). No automatic redirect by browser language. The application and contact forms work in both (labels and messages translated; what people type is stored as typed). `/ar/news` lists all public posts; a post keeps its own language and direction and shows a small language label when it differs from the page. Arabic pages use Western digits (0–9, as on phones) and Arabic month names. Login and the portals stay English. The Arabic text is drafted in the code and must be proofread by the school before launch.
- Hausa sections are marked with `lang="ha"`; no Hausa version of the site for now.

## 8. Teacher portal
- **My classes** → class page → student page. Teachers see the classes they are assigned to. Staff see "Classes I teach" (classes they are assigned to) first, then "All other classes" (staff can open every class) as a closed card "All other classes (n)" that opens on a tap (D.2); a staff member who teaches no class sees them open as "All classes".
- **Class page:** the student list first (each row: progress + a Record button; Ma'ahad shows how many are behind pace; Barnamaj has "Take attendance" on top). An "End of term" card at the bottom leads to the term comments.
- **Student page:** name, admission no., class, Record hifz, and a closed "Contact & care" section (guardian, phone, medical notes; staff also get a link to the full record). No other bio data for teachers. Tahfiz/Ma'ahad: hifz summary, Ma'ahad pace, all entries with a term filter (staff can delete). Barnamaj: the chosen term's attendance and exam marks.
- Single term/date pickers load as soon as a value is picked (no "Go" button).
- **Record hifz** (Tahfiz/Ma'ahad): fast mobile form per student, incl. Absent.
- **Barnamaj:** take daily attendance; enter exam marks for books they teach.
- **Term comment** per student (used on report card).
- Read internal posts and general documents.

## 9. Staff portal (all teacher features +)
- **Dashboard:** totals by program/class/gender, unpaid fees count, Ma'ahad students below pace. The headline numbers (total, boys/girls, program tiles, "N of M behind") are always shown; the per-class list ("Classes (n)"), the 10 furthest-behind students ("Furthest behind (n)") and the fee tiles ("Fee status") are collapsed by default and open with a tap (D.1).
- **Students:** three tabs, like Accounts and Academic setup: Students | Import CSV | Move by CSV (the export button is on the Import CSV tab). List (search/filter), add/edit with photo upload, archive/restore, delete (with confirm), CSV import (template provided), CSV export. The import CSV reads these columns (headings are matched ignoring case, spaces, "_" and "-", so "Full Name" and full_name are the same): Admission No., Full Name, Gender, Date of Birth, Blood Group, Address, Local Government, Previous Islamiyya, Student Phone, Class, Entry Level, Medical Notes, Guardian Name, Guardian Phone, Guardian Address, Guardian Local Government. Required on every row: Admission No., Full Name and Gender; Date of Birth, Blood Group, Address, Local Government and Previous Islamiyya may be empty (see §3; the add/edit student form follows the same rule). The school's own headings also work (Name, Admission Number, ...). Import is all-or-nothing and adds active students only (status, admitted-on, Arabic name and staff notes are edited in the student form). **Export CSV** (button on the Students tab, next to the count): exports exactly what the list shows, every page, following its filters (search, program, class, status; default active, choose status "all" for everyone). Columns: Admission No., Full Name, Gender, Class, Program, Status, Date of Birth, Blood Group, Address, Local Government, Previous Islamiyya, Student Phone, Entry Level, Guardian Name, Guardian Phone, Guardian Address, Guardian Local Government; **Medical Notes** is added only when the "Include medical notes" box is ticked (off by default: it is sensitive). Sorted by class order, then name, then admission no. (students without a class last). The file is named like students-ma-ahad-2026-10-16.csv. The export can be edited and used in Move by CSV; Program and Status are ignored on import. The import page also offers a template with the import columns.
- **Classes:** create/edit classes (program, level, hifz unit, name, position in lists), assign teachers. Staff members who also teach can be assigned too (and as a Barnamaj book's teacher); the form has a name search. Academic years can be deleted only while nothing has been recorded in them (otherwise edit the dates).
- **Promotion:** end-of-year bulk move students to next class.
- **Moving students between classes (not a promotion):** e.g. splitting Ma'ahad into halqas, a transfer, a wrong class. Two ways, both change only the class (bio data, status, logins and history stay, and incomplete profiles are fine; the activity log records each change): (1) **Students list**: tick students on the page, choose a class, Move (per page; the selection clears when the page or a filter changes); (2) **Move by CSV** (`/portal/students/move`, a tab): Export all students (on the Import CSV tab), change the `class` column (or paste the school's list: only `admission_no` and `class` are read, other columns ignored), upload, Check file, Move. Admission no. must exist (any status), class must be an active class (exact name); already in that class = unchanged, not an error; a repeated admission no. is an error; max 500 rows; all-or-nothing; students not in the file are untouched. Past hifz/attendance rows keep the class they were recorded under.
- **Barnamaj books:** manage curriculum, assign teacher, mark started/finished.
- **Applications:** review → accept (creates student) / reject. Accepting requires confirming the one-off ₦2,000 form fee was received and creates the current term's fee record.
- **Messages:** read website contact-form messages, mark handled / not handled. Same page has a "Student corrections" view: read students' correction requests, mark done.
- **Fees:** per student per term: amount due, amount paid, status (Unpaid / Part-paid / Paid), note. **Payment proofs** (receipts uploaded by students) are listed on a sub-page: staff verify / reject them, then record the payment themselves (a proof carries no amount and never changes the balance by itself).
- **Report cards:** print-friendly page per student / per class (browser "Save as PDF"), includes teacher comment + director signature image.
- **Posts:** audience = Public / Internal (teachers+staff) / Students. The editor has bold, italic, heading, bullet list, numbered list and link controls, plus preview. Formatting stays in Markdown; raw HTML is not allowed.
- **Gallery:** upload 1–10 photos at once with one optional caption for the batch. Several photos must be **selected together** in the picker (choosing again replaces the earlier selection); the page says so and lists the chosen files. Photos are shrunk in the browser and sent **one per request** with progress ("Uploading 3 of 10…"), so a big batch never hits the hosting time limit; a file that is not a readable JPG/PNG/WebP image is refused by name (checked in the browser and by its first bytes on the server). The photo grid is a closed card "Photos (n)" under the upload form (D.2; photos load only when it is opened). Per photo: edit caption ("Caption saved."), delete with confirm. No albums, reordering, per-photo captions in a batch, paging or duplicate check for now (R.4).
- **Documents:** General (teachers+staff), **Students** (also shown to students under "Resources": timetable, notes…) and **Vault** (staff only).
- **Accounts:** (a hidden support account is never listed, see §3) two tabs. **Student logins:** create (one by one, or in bulk with one shared password, 10 students per click), set a new password, disable/enable. **Teachers & staff:** a directory of everyone (filter by role, active/disabled, search; teachers show their classes; login ID (code or email) and phone visible); staff can create teacher accounts and reset password / disable a teacher; only an owner creates staff and owner accounts, manages staff and owners, and changes roles (not their own). Teachers, staff and the owner change their own password and set their own phone number on "My account" (password: plain, min 6 characters); a forgotten password is reset by staff (teachers) or the owner (staff).
- **Salaries (owner only):** record-keeping for teachers, staff and the owner, not payroll (no tax, pension, deductions or payslips). Each person has a **fixed monthly salary** the owner can change (a change affects future months only). Per month: amount due, total paid so far (part payments allowed, overpaying counts as paid), status Unpaid / Part-paid / Paid (derived), and a note. "Set salaries for this month" creates unpaid records for active people who have a salary and no record yet. Totals per month, filters, CSV export. Staff and teachers cannot see any of it, not even their own.
- **Activity log (owner only):** who created, edited or deleted what, and when, for audit and records. Logged automatically by the database (nothing in the app can skip it): academic years, terms, classes and teacher assignments, students, books, fees, posts, gallery, documents, settings, salaries (create, edit, delete); hifz, attendance, exam marks, term comments, payment proofs, applications, messages, correction requests and accounts' profiles (edit and delete only: new entries already store who recorded them). Account actions are logged with the staff member who did them: login/account created, password reset (never the password itself), disabled/enabled. Not logged: sign-ins and people changing their own password. Edits store only the changed fields (old → new); deletes keep the whole old row. Kept forever; the app can never edit or delete log rows (the owner can prune old rows in the Supabase SQL editor). One page with filters by person, area, action and month.
- **Settings:** bank details, director signature, Hijri date offset (§11a). (Current term is automatic from term dates. School name, address and phones are page text in `src/content/school.ts`, edited in code, not in Settings.)

## 10. Student portal (last phase)
- Dashboard: photo, class, teacher(s), term, fee status, announcements.
- Hifz: total pages / juz / %, juz grid that fills in, recent entries with grades & notes, days present. Ma'ahad: pace + projected completion.
- Barnamaj: attendance record, books done/current, exam marks.
- Report cards: view/print each term.
- Fees: status per term, bank details, **upload proof of transfer** (staff verify).
- Resources: timetable, curriculum, documents shared with students.
- Profile (read-only) + "request a correction": shows the bio data (incl. blood group and student phone), class, admission no. and guardian details; medical notes and staff notes are hidden. Students change their own password here.
- Students only see their own data. No leaderboards.

## 11. Fees & payments
- Now: bank account details shown on site/portal; staff mark fee status manually.
- Donations (`/donate`): same bank account, same manual approach; no donation records are kept in the app.
- Later: Paystack/Flutterwave (Stripe does not serve Nigerian merchants directly). Add a `payments` table then; nothing else changes.

## 11a. Hijri dates (decided 2026-10-21)
- **Hijri is the primary date, Gregorian the secondary**: the Hijri date on top, the Gregorian date smaller underneath. Dates are still stored as Gregorian ISO dates; the Hijri date is computed only for display.
- **Calendar:** Umm al-Qura (built into browsers and Node, `Intl` `islamic-umalqura`, no library), adjusted by a **staff-set offset** so it matches Nigeria's announced moon sighting. Offsets are kept as a **history**: each change says "from this date, shift by N days" (−2 to +2); a date uses the latest change on or before it, dates before the first change use 0. So past dates stay right when the offset changes later. The Hijri day follows the normal Lagos calendar day (not sunset).
- **Names:** English pages and the portals use the Hausa spelling of the month names: Muharram, Safar, Rabi'ul Awwal, Rabi'ul Akhir, Jimada Ula, Jimada Akhir, Rajab, Sha'aban, Ramadan, Shawwal, Zul Ki'ida, Zul Hajji, with the suffix "AH" (e.g. "10 Jimada Ula 1448 AH"). Arabic pages (`/ar`) use the Arabic month names, Western digits and "هـ". Weekdays, where shown, are Hausa: Lahadi, Litinin, Talata, Laraba, Alhamis, Juma'a, Asabar.
- **Where (first scope):**
  - Portal homes (staff/teacher, student): today's date in the green banner, Hijri with the Hausa weekday ("Laraba, 10 Jimada Ula 1448 AH" over "Wednesday 21 October 2026"), Gregorian with the English weekday underneath.
  - Record hifz and Barnamaj attendance: the chosen date shown as Hijri + Gregorian next to the (Gregorian) date picker, updating as soon as the date changes.
  - Report cards: the "Issued" line only (no term dates, no Hijri year).
  - News dates: public news list, article and home latest news (English and Arabic pages) and the portal and student-portal news readers.
- **Settings → Hijri date** (staff): today's date with the offset in force; a form "From date" (default today) + offset (−2…+2) with a live preview of that date; saving again on the same date replaces it; a list of past changes with Delete (on-page confirm). Changes are recorded in the activity log.
- Not in scope: the public header/footer, Hijri date entry (pickers stay Gregorian), Hijri term dates, dates of birth, hifz/attendance history lists, an Islamic events calendar.

## 12. Non-functional
- Mobile-first, light pages (optimised images via `next/image`).
- RLS on every table. Private storage for student photos, documents, vault, signature.
- Nigeria Data Protection Act 2023: consent checkbox on application form; collect only needed data.
- Backups: the free Supabase plan has none; decided at go-live (paid plan with daily backups, or a regular manual export), see F.3.
- Change tracking: `updated_at` / `updated_by` on editable tables, plus the owner-only activity log (§9).
- Health check: `GET /health` answers `{"ok":true}` after one database read (503 if the read fails). Not linked anywhere; an uptime monitor calls it to keep the free hosting awake and to email the owner when the site is down.

## 13. Deliberately deferred (keep simple)
- Offline/PWA mode · full Arabic/Hausa translation & i18n library · sign-in log · MFA / password rules · absence alerts · guardian accounts · online payments · SMS/WhatsApp notifications · certificates · recitation audio.
- Photos for teachers and staff (decided not wanted, 2026-10-22; students keep theirs) · a custom domain (the site stays on qatar-islamiyya.netlify.app for now; see PROGRESS F.3 for the steps when one comes).
