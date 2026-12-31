# Family Journey

[Back to the case study](README.md)

A parent usually arrives with one question: can this teacher help my child? The site lets them see how a lesson feels, find a price and ask for a conversation. Nothing is charged along the way.

## 1. Try a lesson

The mini-lesson asks where a comma belongs in a Russian sentence. The reader taps between two words, and a small Baikal seal swims into the gap as the comma. After the answer, the sentence is marked up and the rule is explained.

![Mini-lesson question: tap between two Russian words to place a comma, with an English translation below](media/lesson-question.webp)

![The same sentence solved, with subjects and predicates highlighted and a short explanation of the rule](media/lesson-explanation.webp)

- There are two topics with three sentences each. A wrong answer gives a hint. After two wrong answers, the reader can ask to see the solution.
- It works without an account. Answers stay on the page and aren't sent or saved.
- Every sentence has an English translation. The translations leave out commas that would give the answer away.

**Trade-off.** The lesson covers one small skill. It shows the teaching style and doesn't assess a student's level.

## 2. Find a price

Choosing a grade shows the matching program. Russian for Grade 6 costs 1,500 ₽ one-on-one or 800 ₽ in a group, for a 50-minute lesson. Preparation for the state exams, the OGE and EGE, costs 2,000 ₽ or 1,200 ₽.

![Price selection for Grade 6 on two phone widths; on the narrower one the format cards are stacked](media/mobile-pricing.webp)

On a 320-pixel screen, the ruble sign used to end up under the radio button. The two cards now stack at that width and stay side by side on wider phones.

## 3. Request a consultation

The grade, program and format carry over into the form. If the phone number is incomplete, the page scrolls to it and explains what to check. The rest of the form stays filled in.

![Mobile request form with an incomplete phone number and an error message, then the corrected number with the other fields still filled in](media/mobile-form-recovery.webp)

*Demo data. The number uses a range reserved for fictional use.*

Phone numbers are stored with their country code. An earlier version of the form assumed all phone numbers were Russian and could incorrectly reformat international numbers. I defined the requirements for the fix across the form, server, and staff workspace.

| Where I checked the form | Data | What it showed |
|---|---|---|
| WebKit and Chrome on a computer | Invented | 360 combinations of width, language, text size and scenario passed in each browser |
| My Android phone, local build | Invented | Error, consent and successful submission worked; one request was stored |
| Local copy with a temporary PostgreSQL database | Invented | After the correction, the database held exactly one request |
| Physical iPhone | — | Not tested |

## 4. Agree, then pay

The request, enrollment, payment and lesson are separate steps. Each one changes only its own records.

| Step | Who acts | What changes |
|---|---|---|
| Request | Family | A new request appears for the school. No enrollment and no charge |
| Enrollment | Staff, after talking with the family | A student gets a course, a format and a teacher |
| Payment request | Staff | The price and number of lessons are fixed for this order. The balance doesn't change |
| Payment confirmed | Payment provider | The lessons are added once |
| Lesson completed | Teacher | One lesson is deducted for a student who attended |

The family doesn't choose the number of lessons on the site. That is part of the conversation with the teacher.

![Staff calendar for one demo week with group and one-on-one lessons](media/staff-schedule.webp)

*Demo data. Staff screens are in Russian because the school's team works in Russian.*

## Two languages, two seasons

The home page, four program pages, and four information and legal pages are available in Russian and English. English versions of the legal pages are reference translations. The home page can switch between open water and winter ice, and the animation respects the visitor's reduced-motion setting.

![Home page in summer with open water and in winter with clear ice](media/seasons.webp)
