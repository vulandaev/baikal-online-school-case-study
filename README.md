# Baikal Online School — Engineering Case Study

**Vladimir Ulandaev** · Product Owner | AI-Assisted Full-Stack Development · Denver, CO · [LinkedIn](https://www.linkedin.com/in/vladimir-ulandaev/) · [GitHub](https://github.com/vulandaev)<br>
**Stack** · Next.js 15, React 19, Node.js 22, PostgreSQL 18, JavaScript, SQL, CSS

I launched this platform for my mother, who teaches Russian. Families can try a lesson, compare prices, and request a consultation in English or Russian. The platform also supports enrollment, scheduling, attendance tracking, and prepaid lesson management through dedicated teacher and administrator dashboards.

**[Try the mini-lesson](https://baikalstudy.ru/?lang=en#lesson)** · [Run the code example](examples/lesson-credit/README.md) · [View screenshots](GALLERY.md)

## See it in 77 seconds

https://github.com/user-attachments/assets/6cbdc009-6b2d-452c-9d75-d1248bed1cae

Silent demo · 77 seconds. If playback fails, refresh the page or [download the video](https://github.com/vulandaev/baikal-online-school-case-study/raw/main/media/walkthrough-720p.mp4) (MP4, 3 MB).

<details>
<summary>Read the text version</summary>

| Time | On screen |
|---|---|
| 0:00 | A Russian sentence asks where the comma goes. The cursor picks a gap, a small seal swims into it, and the answer is confirmed with an explanation. |
| 0:07 | The English home page shows Lake Baikal. The **Winter** button freezes the lake, and the language button switches the page to Russian. |
| 0:16 | On the price page, choosing Grade 6 and a group shows 800 ₽ for a 50-minute lesson. |
| 0:26 | On a phone-sized screen, a parent enters an incomplete number. The page scrolls to the field and explains the problem. The other fields are still filled in. After the correction, one request is accepted. |
| 0:40 | The same request appears in the staff workspace, followed by a week of scheduled lessons. |
| 0:52 | An illustrated example shows two identical payment notifications. The first changes the balance from 2 lessons to 6. The second changes nothing. |
| 1:04 | The lesson explanation returns, then the address: baikalstudy.ru. |

</details>

[How the video was made](WALKTHROUGH.md#how-it-was-made) · [Visit the school in English](https://baikalstudy.ru/?lang=en) · [Русская версия](https://baikalstudy.ru/)

## One payment, one credit

**What happens if four payment notifications arrive at once?** In a local PostgreSQL test, I sent the same notification four times in parallel. The system credited the order once, taking the demo balance from 5 to 9 lessons. [See the test results](PAYMENT-INTEGRATION.md#repeated-notifications-checked-again-in-december-2026)

A payment provider may send a notification again if it misses the acknowledgment. A family that paid for four lessons should receive exactly four, however many times that message arrives.

1. The server checks the signature, amount, and order.
2. A transaction records the payment, marks the order paid, and updates the lesson balance. If a step fails, the transaction rolls back.
3. On a retry, the server checks the saved payment details before acknowledging the notification. A matching retry leaves the balance unchanged.
4. PostgreSQL unique indexes prevent duplicate credits for the same order.

I tested two orders on a local copy of the released application with a temporary PostgreSQL database, synthetic data, and the provider integration in test mode.

| Delivery pattern | Responses | Lesson balance |
|---|---|---|
| Three copies in sequence | Three HTTP 200 responses | 2 → 6 → 6 → 6 |
| Four copies at once, separate order | Three HTTP 200 responses and one HTTP 503 | 5 → 9 |

The server returned 503 while another transaction held the order lock. This leaves the provider free to retry. I didn't verify the provider's retry schedule.

![First order with demo data. Two lessons before payment, six after the first notification, still six after a retry.](media/lesson-credit-check.webp)

[How payments work](PAYMENT-INTEGRATION.md) · [Run a standalone SQLite example](examples/lesson-credit/README.md)

## A form that shows what went wrong

In WebKit, the engine behind Safari, moving focus to an invalid field didn't always bring it into view. A parent could tap **Submit request** and see nothing change. The form now scrolls to the field, its label and the message, and keeps everything already entered.

![Mobile request form with an incomplete phone number and an error message, then the corrected number with the other fields still filled in](media/mobile-form-recovery.webp)

I checked the fix across screen widths, languages and text sizes in WebKit and Chrome, then on my own Android phone. I haven't tested it on a physical iPhone. [More on the family's path](FAMILY-JOURNEY.md)

## How the parts connect

```mermaid
flowchart LR
    Family["Family"] --> Site["Public site<br>lesson, prices, request"]
    Staff["Teacher and administrator"] --> Workspace["Staff workspace<br>enrollment, schedule, attendance"]
    Site --> Rules["Server-side rules"]
    Workspace --> Rules
    Rules <--> DB[("PostgreSQL")]
    Family -->|pays| Checkout["Provider's checkout page"]
    Checkout -->|signed notification| Rules
```

It is one Next.js application, so a request, an enrollment and a payment can share one database and its transactions. A request doesn't start a payment. The teacher and the family agree on the program, schedule and number of lessons first.

## How I released the redesign

The new public site went live on December 28, 2026.

| Before release | Result |
|---|---|
| Offline checks | 1,221 of 1,221 passed |
| Browser scenarios in Chrome | 61 of 61 passed |
| Form and price layout combinations | 360 of 360 in WebKit and the same 360 in Chrome |
| Database backup | Restored in isolation. Row counts matched the backup in all 15 tables. |

After deployment, the home page, four program pages, and four information and legal pages matched the approved build in both languages. The test suites overlap, so I report each result separately. [Testing](TESTING.md) explains what each one covers and what it doesn't.

## My role

I worked with the teacher to define the enrollment and payment rules, chose what to ship, and tested the workflows on a computer and my Android phone. Claude Code and OpenAI Codex generated much of the implementation under my direction. I reviewed the results and requested fixes when the behavior didn't match the school's rules.

On an earlier release, I verified a real payment in production from checkout through lesson credit and the tax receipt.

## Read more

| Page | What you'll find |
|---|---|
| [Family journey](FAMILY-JOURNEY.md) | From the mini-lesson to the first scheduled class |
| [Engineering challenges](ENGINEERING-CHALLENGES.md) | Nine problems, decisions and trade-offs |
| [Payment integration](PAYMENT-INTEGRATION.md) | Pricing, notifications and tax receipts |
| [Architecture](ARCHITECTURE.md) and [database](DATABASE.md) | Application boundaries, data model and lesson lifecycle |
| [Testing](TESTING.md) and [deployment](DEPLOYMENT.md) | Results by release, limits, backup and rollback |
| [Security](SECURITY.md) and [roadmap](ROADMAP.md) | Safeguards, reporting and what comes next |

The application's source code and school records are private. This repository contains the written case study, demo images and one standalone example. The platform serves a single school and hasn't been load-tested.
