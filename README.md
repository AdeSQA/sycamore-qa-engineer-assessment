# Sycamore NG QA Engineering Assessment — evidence and practice package

**Practice/evidence package; not a candidate-authored submission.** This package contains AI-assisted drafts, local checks, live evidence from the documented practice run, and run guides based on the emailed QA Engineer (Mid-Level) brief. Check whether Sycamore permits AI assistance, review and understand the material, record your own actual working time, and disclose assistance if required. The filtered deliverables were uploaded to the public GitHub repository created for this practice package; nothing was submitted to Sycamore or emailed to the employer.

**Reporting note:** The package reports only observed outcomes. Items described as blocked, incomplete, or not run have not been converted into passes.

The email deadline is Thursday, 31 December 2026 at noon WAT. The brief requires a hard maximum of three hours actual work, measured with Clockify or Toggl Track; installation/downloads are excluded. Use fake data only; stop at 180 minutes even if unfinished. No time-tracker screenshot has been fabricated.

## Proposed time allocation (not actual work log)

| Section | Minutes |
|---|---:|
| 1 Business logic | 15 |
| 2 Postman | 30 |
| 3 Appium | 30 |
| 4 Playwright | 30 |
| 5 Security | 15 |
| 6 Reports | 15 |
| 7 Detailed test cases | 15 |
| 8 SQL | 15 |
| 9 k6 | 10 |
| Final review and packaging | 5 |
| **Total** | **180** |

If you are falling behind, prioritize critical money movement checks, clear reproducible evidence and tests you understand, then explicitly mark unfinished work. Track your actual time separately, not this plan.

## Files and evidence status

See each numbered folder's README or main document for its usage. The table describes the required outputs, not claims of live execution; see `Verification.md` for final validation status.

| Section | Contents and current status |
|---|---|
| 01 | Transfer scenario and edge-case review draft |
| 02 | Postman collection/environment and negative testing worksheet |
| 03 | Maven/Appium/TestNG suite — 3 tests passed |
| 04 | Playwright JavaScript suite — targeted auth check passed; full suite partially failed on shared-demo registration state |
| 05 | Security/failure testing matrix and safe test scope |
| 06 | Bug report spreadsheet template to complete with real findings |
| 07 | Detailed test case spreadsheet |
| 08 | SQLite seed, checks and local findings — six read-only assertions passed |
| 09 | k6 script and performance run guide — blocked because the specified endpoint is retired |

## Setup and verification
Install or download permitted tools before starting the timer. Read the supplied brief. Prepare Postman desktop, Java 11+ (check the project Java version), Maven, Appium 2 and Android emulator, Node.js/Playwright Chromium, SQLite and k6. The official brief supplies ParaBank, SauceLabs Android demo APK and a legacy k6 service. Confirm the test targets are available and explicitly approved for the specified use; see the section 9 note about decommissioning. Do not substitute a different load target without employer permission. All data must be fake. Use test credentials unique to each run; never commit credentials belonging to a real service.

## Candidate's evidence checklist
- Postman collection/environment and actual request outcomes; the full Runner and six negative tests remain incomplete.
- Playwright HTML report/artifact and Appium actual console report.
- Security matrix with actual values and sanitized evidence; two reproducible actual bug/observation reports, where supported.
- SQL result rows from your own run, explained in plain English.
- k6 output (only if a permitted reachable target exists), with actual p95, failures and throughput or a clear blocker.
- Your actual Clockify/Toggl screenshot and honest time per section; disclose which work was AI-assisted if permitted. If using GitHub, only grant access to intended reviewer after reviewing privacy; otherwise ZIP the verified work.

## Follow-up interview prep
Explain the difference between a boundary and an equivalence partition; how a limit differs from balance-plus-fee coverage; why a 200 response alone does not prove a transfer succeeded; how environment variables chain API requests; why tests need independent state; what explicit waits and POM accomplish; what idempotency protects; how SQL reconciliation uses the ledger not the displayed balance; what p95 and error rate tell you. For any failed/blocked check, explain your observed evidence, business impact and next action rather than guessing a root cause.

## Self-verification and honest submission
Do not pass AI-generated drafts off as personal completed work. Confirm the employer's assistance policy before deciding whether this material can be reused; if independent work is required, use it as study only and produce your own answers under the time limit. The time limit belongs to the assessment, not to tool installation or a fabricated log. Where results are marked NOT RUN, that means the specific check was not executed; do not replace it with PASS without new evidence. Nothing in the package is a hiring decision.
