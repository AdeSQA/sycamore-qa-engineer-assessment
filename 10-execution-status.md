# Execution status

This is an evidence register for the actual practice run. It is not a submission and does not replace the candidate's own review or time record.

## Completed

- Environment: Java 17, Maven, Node.js/Playwright, Appium 2.19.0, UiAutomator2 4.2.9, Android API 30 emulator, ADB, Postman desktop, and the specified APK were verified.
- Appium/TestNG: the supplied suite completed with 3 passed, 0 failed.
- ParaBank web registration: the fictitious user `SycamoreQA` was created successfully; the confirmation page stated that the account was created and the user was logged in. Evidence: `04-playwright/test-results/sycamoreqa-registration.png`.
- Playwright: the four-test suite was executed; the account-dependent suite did not complete because generated-user registration returned `This username already exists`. A separate manual run with `SycamoreQA` did create an account. The generated-user failures and traces remain in `04-playwright/test-results`; they are not relabeled as passes.
- Playwright targeted negative check: a live wrong-password test for `SycamoreQA` passed its assertion by capturing the actual ParaBank message `An internal error has occurred and has been logged.` This is recorded as an error-disclosure observation, not as a normal generic authentication failure.
- SQL: all six supplied read-only SQLite assertions passed; the seeded ledger anomalies were observed and recorded in `08-database/findings.md`.
- Postman live evidence: a real GET login request and an encoded-password retry were sent. Both returned HTTP 400 with `Invalid username and/or password`.
- Bug reports: `06-bugs/bug-report-template.csv` now records the two observed ParaBank behaviors with their evidence, without claiming an unproven root cause.
- Test cases: the wallet cases were mapped to ParaBank where an equivalent existed. The ParaBank-adapted $1.00 owned-account transfer passed: account 13788 moved from $314.50 to $313.50 and account 14121 moved from $100.00 to $101.00. Wallet-only fee, tier, PIN, timeout and idempotency cases are explicitly marked not applicable or not executed in the updated CSV/XLSX.

## Blocked or not run

- Postman requests after login: blocked by the observed API credential rejection. No transfer request was sent.
- Security checks SEC-01, SEC-02, SEC-03, SEC-04, SEC-07 and SEC-08: blocked because they require an explicitly authorized isolated sandbox and controlled owned accounts; the shared public demo is not an acceptable target for cross-account or duplicate money-movement testing.
- SEC-05: not run; no safe need to submit additional registration input after the account was created.
- SEC-06: a live wrong-password web check displayed `An internal error has occurred and has been logged.` This is an actual error-disclosure observation, not a complete required error-input matrix; evidence is the Playwright failure screenshot under `04-playwright/test-results/sycamoreqa-negative-live-o-4a4aa--is-rejected-for-SycamoreQA-chromium/`.
- k6: not run. The specified endpoint is retired, and no replacement target was authorized.
- Two bug/observation records: the registration/API credential inconsistency and the repeated fresh-username registration rejection are recorded in `06-bugs/bug-report-template.csv`; both are phrased without asserting an unproven root cause.

## Evidence integrity

## Latest retry

- Playwright full Chromium rerun: 5 tests executed; 1 passed (the targeted wrong-password check) and 4 failed during the shared-demo registration prerequisite because the site returned `This username already exists`. The generated report and traces remain under `04-playwright/playwright-report` and `04-playwright/test-results`.
- Postman retry: no new request result was produced. The desktop client was minimized/unavailable to the automation surface, while the web client required a separate sign-in; no result was fabricated.
- Security retry: only the non-destructive wrong-password error-disclosure observation was retried. Cross-account, duplicate-transfer, and other money-movement checks remain blocked without an authorized isolated sandbox.
- Playwright `sycamoreQASS` authentication retry: 1 passed. The account registration was accepted by the live site (or an existing-user response was tolerated), and the wrong-password check verified rejection with no authenticated navigation. Evidence is under `04-playwright/test-results`; the dedicated test is `04-playwright/tests/sycamoreqass-auth.spec.js`.
- The requested `sycamoreQASS` savings/transfer workflow was executed with fictitious data after authorization: the workflow passed, opened a savings account, transferred $1.00 between owned accounts, and verified both balances.

No assessment was submitted and no contact was made with Sycamore. Work performed with assistant/tool support must be disclosed if the employer permits its use. The Clockify record and actual elapsed assessment time remain the candidate's responsibility.
