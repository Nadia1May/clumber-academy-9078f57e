<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Blog bodies retain the existing string-array storage and render through the shared HTML sanitizer, so formatted articles are safe and legacy plain-text posts stay readable.
- Curriculum trees share board/subject/year-aware grouping from curriculum-structure and the CurriculumTree renderer, so admin and students follow saved topic order without merging independent curricula; worksheet sub_topic remains optional and renders as a non-collapsible divider.
- Revision card sessions use a browser-local ordered queue with shared card-deck helpers, so skipping and completing cards have testable, consistent behaviour without modifying saved content.
- Hub revision eligibility uses explicit linked-card ids from completed published worksheets; card-only local rating timestamps schedule recall and shared queue helpers interleave familiar cards, so objective ratings and saved lesson content remain untouched.
- Lesson text boxes store plain text with light markers (**bold**, *italic*, __underline__, "- " bullets) parsed by src/lib/rich-text into React elements, so formatting needs no stored HTML and old lessons read unchanged.
- Concept readings and callouts render as allowlisted HTML through lessonReadingHtml in src/lib/lesson-table whenever they hold HTML tags (tables split out by splitAtTables), while tag-free text keeps the plain-text markers, so authors can write HTML, old lessons read unchanged and nothing stored can run code.
- Student profile (stage, year, board, extra time) lives in browser localStorage via src/lib/student-profile, so lessons adapt without logins; timers scale through scaledMinutes.
- Level 3 archetypes use distinct worksheet schemas and a shared reasoning renderer, so authoring, draft saves and student previews retain each activity's own interaction without changing existing lessons.
- The AQA tracker reads src/lib/aqa-combined-spec.ts, which keeps AQA's spec wording and lists shared lesson ids, so one lesson serves several boards without renaming.
- Interactive Labs use a slug-keyed native component registry for rebuilt simulations and the sandboxed InteractiveLabFrame for other trusted stored HTML, so simulations share the lab page without changing lesson schemas.
- Microscope canvas colours come from interface and specimen-specific CSS tokens, so scientific stain colours stay distinct from themed controls.

- Whole-lesson JSON pasted in the lesson admin is validated by src/lib/lesson-import against the worksheet block schemas and applied to the open draft, so bulk authoring reuses the normal save path and never writes to the database directly.
- Student Hub courses are defined once in src/lib/courses.ts and the chosen course id is stored in the browser student profile, so the welcome banner, filters and card decks follow one choice without accounts.
- Student Hub science and module blocks open a course-scoped local focused view using chapterInSection, preserving overview scroll position on return without new URLs or database changes; use cards alone for course overviews when available and hide CurriculumTree group headers in focused views to avoid repeating the section's year or course.
- The Student Hub resume box reads a browser-local recent-lessons list via src/lib/resume-lesson and picks the newest one inside the chosen course's ordered lessons, so resuming needs no accounts and never shows another course's lesson.
- Concept blocks keep pictures in an images array; splitConceptReading preserves tables before splitting standalone "[picture N]" lines, and lessonTableHtml safely resolves multiple markers inside cells, so pictures reuse uploads without breaking tables or renumbering removed images.
- Picture size and position for lesson and blog images are class names from src/lib/picture-layout styled in src/styles.css, so both editors share one set of choices and the blog sanitizer only lets those classes through.
- Student Hub has three tabs (lessons, revision, labs); the revision focus cards read rating times kept beside the browser-local confidence ratings via oldestFirst in src/lib/spec-confidence, so the least recently rated objective returns first without accounts.
- Lesson confidence ratings use the lesson's own objectives keyed "<code>#<index>" (starter code or "KS3-<slug>"), so any course's lessons feed the focus cards without a per-course tracker.
- Diagram labeller mode (explore, label, both) marks via src/lib/diagram-labelling, so one set of pins serves both tasks.
- Scavenger questions have optional teacher-written model answers and session-local notes with explicit self-check confirmation; legacy questions fall back to reading comparison rather than invented answers, and worksheet-focus keeps reading and earlier scavenger references visible.
- Student accounts are rows in students reached only through passcode-checked admin functions and code-checked student functions in src/lib/students.functions.ts (tables have no policies); devices keep the code in localStorage via src/lib/student-account and mirror lesson ticks with mergeProgress, so the browser-local progress model keeps working without sign-in.
- Paid lesson access is decided by lessonEnrolment in src/lib/lesson-access and enforced in getPublishedWorksheet, which returns a locked lesson with no blocks unless the device code is enrolled on that course or module (every course in COURSES locks except its first lesson and FREE_SAMPLE_LESSON_ID), so the lock rule lives in one tested place.
- Enrolment requests are saved in consultation_enquiries and emailed to the owner by submitEnrolmentRequest, and student welcome emails are sent only from the passcode-checked functions in src/lib/students.functions.ts, so no request from a visitor can unlock a course or choose an email recipient.
- Prices render only via CoursePricing; /courses lists course-catalogue.
- /revision is free study and /student-hub needs a code (visitors go to /revision); RevisionMenu serves both, FocusCards is paid only.
- SiteShell has one top bar, docked lesson controls and StudentHubDoor; saved codes skip the doors.
- RAG sheets render through ConfidenceTracker; iGCSE and KS3 build theirs from lesson objectives.
- Gentle check-ins keep one opt-in daily session in browser storage via src/lib/check-in-session and show from SiteShell, so the pause follows learners onto every page and is off by default.
