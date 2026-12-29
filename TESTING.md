# Testing and Validation

[Back to the case study](README.md)

## Where the numbers come from

The metrics were collected from the private repository at the version released on December 28, 2026. The results come from the test reports stored with each release. They are summaries: this repository can't run the application's tests. It does include one [standalone example](examples/lesson-credit/README.md) with its own tests.

## Project metrics

The counts cover the files and history of the December 28 release.

| Measure | Count | Definition |
|---|---:|---|
| Commits | 83 | Reachable from the release |
| Tracked files | 285 | Application, tests, SQL, docs, assets, and lockfile |
| Application pages | 24 | App Router page modules |
| Page modules outside staff workspaces | 10 | File count in the application source tree |
| Staff pages | 14 | Administrator and teacher page modules |
| API route modules | 40 | Route modules in the API tree |
| HTTP handlers | 44 | Exported method handlers; some routes export more than one method |
| Library modules | 37 | JavaScript modules in the domain and helper library |
| Database tables | 15 | Tables defined by the release's migration files |
| SQL migrations | 10 | Migration files in the release |
| Top-level test scripts | 44 | Files matching `scripts/test-*` directly under `scripts`: 43 JavaScript modules and one PowerShell script |

These numbers measure engineering scope, not users, revenue, throughput, or availability.

The JavaScript test files comprise 39 modules importing the built-in Node.js test runner and four standalone opt-in integration runners. The PowerShell script checks the local launcher. Additional nested integration helpers are outside the 44-file count. Offline runs use `node --test` and assertions from `node:assert/strict`; a test file, a reported test, an assertion, and an integration group are different units.

## Levels of validation

| Level | What it shows | What it doesn't show |
|---|---|---|
| Offline function and component tests | Calculations, state transitions, and UI contracts | Real database or browser behavior |
| Handler tests with in-memory database models | Application paths and modeled transaction outcomes | Real PostgreSQL execution |
| PostgreSQL integration tests | Real SQL, constraints, locks, and transaction outcomes | Full browser interaction, unless a browser is involved |
| Browser QA | User interactions in the stated browser and configuration | Untested browsers or physical devices |
| Build check | The candidate builds on the target runtime | A successful cloud deployment |
| Production acceptance | Real workflow outcomes in the deployed system | A row-level data audit or infrastructure verification |

## Release results

| Release | Offline tests | PostgreSQL integration | Other checks |
|---|---|---|---|
| Atomic intake | 353/353 across 12 selected suites | 31/31 groups | Chrome 8/8 groups; six browser-driven SQL cross-checks; build passed |
| Public lead recovery | 271/271 across seven selected files, run together | 26/26 groups | Mobile Chrome 8/8 groups; build passed |
| School time picker and public UI | 966/966 across 34 files in the full available offline run; 66/66 focused checks | 18 calendar groups reused from the unchanged, previously accepted calendar release | Calendar: Chromium 8 and Firefox 8 groups; public UI 17 groups; build passed |
| Balance and responsive UI | **987/987** across 35 files in the full available offline run | 25 scenario groups plus three identity/schema groups | Browser 36/36 groups; responsive matrix 24/24; four browser SQL-check groups; build passed |
| Payment receipts | **213/213** targeted | **35/35 groups** | Provider line-item preview; production acceptance; build passed |
| Public redesign and mini-lesson (December 28, 2026) | **1,221/1,221** in the full available offline run | 21/21 and 16/16 checks in two runs, on the commit before the final form fix | Chrome scenarios 61/61; form and price matrix 360/360 in WebKit and 360/360 in Chrome; build passed |

How to read this table:

- Each row is a separate release. **Don't add the counts together**: test sets overlap and change between releases.
- A **PostgreSQL integration group** is a scenario, such as two concurrent notifications for one invoice, run against a real database with several assertions. Browser group counts are separate; neither measure is a count of individual assertions.
- The 353-test intake run and the 271-test combined public-lead run were selected regressions, not full-project suites. Combined means the seven selected files ran together, not that earlier release counts were added.
- The 966- and 987-test runs were the full available offline sets for their respective candidates, excluding opt-in database runners and separate browser/build checks. The 66 focused checks overlap the full set and are not added to it.
- The 987-test regression run belongs to the balance and responsive UI release. The payment receipt release ran a targeted set of 213 offline tests and did not rerun the full offline suite.
- The two PostgreSQL runs for the December 28 release used the commit just before the final one. The last commit changed only the form component, its styles and a browser test, so they weren't repeated.
- The 360 cases are combinations of screen width, language, text size and scenario. The same matrix ran in two browser engines. It isn't 720 different tests.

## Failure scenarios covered

- Missing or invalid enrollment requirements.
- Registration rollback when the initial enrollment fails.
- Repeated and concurrent registration requests.
- Access denial for teachers outside their assignments.
- Stale forms and version conflicts.
- Lost responses after a successful write or commit.
- Concurrent lesson completion without reusing a paid unit.
- Rollback when related financial posting fails.
- Payment signature and amount mismatches.
- Repeated and concurrent notifications for one invoice.
- Legacy checkout terms and changed operation intent.
- Exact monetary totals and receipt encoding.
- Scheduling boundaries, minimum breaks, and school-time conversion.
- Responsive table geometry, beyond a generic overflow check.
- An invalid phone number on a small screen, with the rest of the form preserved.

## Browser coverage

Browser testing covered Chromium and Firefox on Windows. The December 28 release added WebKit, the engine behind Safari, for the request form and prices. Calendar checks varied the locale and time zone. Responsive checks covered desktop, tablet-sized, and mobile-sized viewports.

I also used the form on my own Android phone over a home network, with a local build and invented data. The error, consent and successful submission worked, and one request was stored.

Some browser scenarios ran against real PostgreSQL. The 17 public UI groups in the time picker release used a real browser, the real handler and rate limits, and a synthetic in-memory store, not PostgreSQL. The eight mobile Chrome groups in the lead recovery release also used synthetic in-memory API storage; its 26 PostgreSQL groups were a separate run.

## Test isolation

Integration tests ran against explicitly identified test databases with synthetic data, isolated from production. Builds were verified on Node.js 22.

Failures in test setup or harnesses were recorded as failures and fixed separately, never counted as passing product checks. PostgreSQL results from an earlier release were reused after UI-only changes only when the business logic they cover was verified as unchanged.

## Production acceptance

For the payment receipt release, production acceptance covered the deployment, administrator and teacher access, existing operational views, and a real single-lesson payment with an automatic tax receipt and the correct lesson-balance effect. A later administrator review confirmed consistent financial-summary results. No customer identifiers, financial figures, or receipt documents are included.

After the December 28 deployment, the bilingual content check covered nine pages for families in each language. These were the home page, four program pages, and four information and legal pages. This check measured content coverage separately from the source file count above. The release report did not yet confirm a new production submission or a staff workspace check.

## Known limitations

- Production acceptance was a workflow-level check. It didn't include a review of the provider's raw notification log or a row-level audit of the production ledger.
- The tax receipt was verified for one real single-lesson scenario, not for every receipt case. Receipt delivery timing/channel and income visibility in the separate tax application were not independently verified.
- Package-prepayment tax treatment remains unconfirmed. A successful multi-lesson itemization preview is not tax acceptance.
- A physical iPhone and Safari on macOS haven't been tested. WebKit on Windows and touch emulation don't replace them. The Android check covered one phone and a local build.
- There is no complete CI regression pipeline. Release tests run locally, not automatically on every push.

## What is not claimed

- An additive total of unique tests across releases.
- Any code-coverage percentage.
- Load-test results, latency targets, uptime, or an SLA.
- A runnable copy of the application's test environment in this repository.
