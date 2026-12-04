# أكاديمية د. مصطفى محمود: inventory before the rebuild

Source app: https://mostafamahmoudacademy.web.app/ (Firebase Hosting, project `private-d338e`).
Single page app, 222 KB of HTML with a 191 KB inline script, Tailwind from CDN, Cairo/Tajawal fonts,
Firebase Realtime Database at `private-d338e-default-rtdb.firebaseio.com`.

## What it actually is

Not a brochure site. It is an exam and lesson platform for law students:

- Sign-in by phone, access codes sold per student (`validCodes`, `usedCodes`, `paidPhones`).
- Lesson list (المعادلة الفرنسية), each lesson carrying its own questions.
- Question banks per track (French, English, computer, plus صح وغلط / اختياري), month exams
  (1, 4, 7, 11), supplementary exams, interactive quizzes with scoring.
- Leaderboard (`leaderboard_v2`), student profiles, progress, bans, suspicious-attempt logging.
- An AI chat panel (`academy_ai`) and a bots bridge.

## Content recovered

The banks are no longer inline: the app fetches `questions.json` (289 KB) from the same host.
That file is now in this repo as `academy/content/questions.json`, so the rebuild has the real copy.

| key | shape | count |
| --- | --- | --- |
| `paidExamQuestions` | list | 75 |
| `lessonsData` | list | 16 (lessons, questions per lesson: 1-100) |
| `computerQuestions` | list | 40 |
| `englishQuestions` | list | 40 |
| `frenchQuestions` | list | 40 |
| `questionsDB` | dict | صح وغلط: 37, اختياري: 74 |
| `expectedExamQuestions` | dict | month1: 3, month4: 3, month7: 3, month11: 6 |

## Decisions for the rebuild

- Keep the content in `academy/content/questions.json` as the one source, same shape, so the quiz
  engine and any future bot read the same file.
- Public pages (home, lessons, exams, about, legal) become static and indexable. The signed-in app
  stays a client app; codes, leaderboard and profiles keep living in Firebase until they move.
- Legal pages required: حقوق الملكية، سياسة الخصوصية، شروط الخدمة.
- Footer credit: "Powered by المستشار" linking to elmostashar.pages.dev (owner confirmed).
- Budget: under 50 MB for the whole site.

## Security note (found while reading the app)

The Realtime Database answers unauthenticated REST reads. `/.json?shallow=true` returns the whole
key list, and `studentProfiles`, `validCodes`, `paidPhones` and `leaderboard_v2` read back without
any token. That exposes student phone numbers and university names, and hands out valid access
codes to anyone who asks. The rebuild should move these behind Firebase rules and auth, and the
live app should be locked down independently of the rebuild.
