# Section 2 — API testing (Postman)

**Status:** Practice evidence; **partially executed in Postman**. AI assistance was used in preparing this material and must be disclosed if required by Sycamore. The collection and environment are importable JSON authored against the published ParaBank interfaces. A live GET login request and an encoded-password retry were sent; both returned HTTP 400 with `Invalid username and/or password`. The complete seven-request Runner flow and six negative transfer cases were not executed, and no transfer request was sent. Track actual working time and submit only work that has been reviewed and understood.

## Prepare and run in Postman only

1. In the public **demo** at https://parabank.parasoft.com/parabank/register.htm, register a fresh fictional user and log in. Use fake identity, address and credentials that have never been used on a real service. Open a second Checking or Savings account using the demo site. Inspect your own Accounts Overview and confirm that both accounts belong to your fake customer and one has at least one demo currency unit.
2. In a current Postman desktop application, import `ParaBank.postman_collection.json` and `ParaBank.postman_environment.json`. Select the imported environment. Set local `username` and `password` to your new demo credentials, `ownDemoAccountsOnly` to `YES`, and `amount` to a small positive value such as `1.00`; do not change the base URL. Leave dynamic fields blank. Keep the values local, do not share/export the credentials.
3. Select **Run collection**. Run all seven requests once, in saved order, with the selected environment, no data file, **one iteration**, and stop on exceptions/request errors. If you need the environment's generated IDs and balances for Part B, use Keep variable values, but redact any secrets in exported files and screenshots. Do not use a scheduled run or parallel run.
4. Inspect every request and test result. The demo is shared and can reset; if preconditions fail, the collection blocks downstream requests. The first six requests must pass before the transfer confirmation can be used for the last comparison. If the transfer was sent but its outcome is unclear, inspect our own balances and transactions before attempting anything further. A skipped or incomplete run is **not** a pass. Do not automatically retry a write.
5. Capture a genuine Collection Runner screenshot showing the result counts and individual requests. Redact credentials from the screenshot (the demo login endpoint puts credentials in its URL). Record exact response codes and actual evidence in the negative table. Export the sanitized collection and environment for submission (clear credentials, dynamic IDs, balances, stage and confirmation first). Do not reuse our sample filenames as evidence unless the contents reflect your own execution.

## What the positive flow checks

| Order | Request | Verification |
|---|---|---|
| 1 | GET login | A 200 response in under 3000 ms, JSON customer fields and numeric ID; save customer ID. |
| 2 | GET customer accounts | Account ownership, IDs, types, numeric balances; select distinct owned Checking/Savings accounts with funded sender. |
| 3 | GET sender | Verify ID/owner, sufficient balance; save pre-transfer balance (integer minor units). |
| 4 | GET receiver | Verify ID/owner, distinct sender/receiver; save pre-transfer balance. |
| 5 | GET sender transactions | Validate array, transaction IDs, owning account, types, amounts, dates and descriptions; an empty list is acceptable. |
| 6 | POST transfer | Use chained IDs and amount; verify confirmation string with exact amount and IDs, and timing/status. A successful response alone cannot prove correctness. |
| 7 | GET customer accounts, post-transfer | Verify independently that the sender lost the exact amount, receiver gained it, and combined balance was conserved. |

The demo API does not apply the fictional wallet fee schedule from Section 1. Positive checks assume the published ParaBank transfer semantics: debit and credit the same amount. The small example amount is configurable; account IDs and starting balances are obtained from responses. Minor-unit comparisons avoid common floating point comparison errors; responses must contain numeric balances matching the documented model. For differing API deployments (e.g., response wrapper or alternate success format), inspect actual content and revise only after understanding the difference.

## Part B: negative request execution

Use the negative test table in `negative-test-results.csv` as a plan. This remains **Not run**. In Postman, use a separate request draft with the same `Accept: application/json` header and the supplied `POST /transfer` endpoint; change only the parameter under test. Do not modify the positive collection to run negative writes automatically.

Before each manual test, use the GET account endpoints for the two owned accounts; record balances and transaction histories. After each one, verify these records remain unchanged. Expected exact status codes need to be confirmed with the API contract; a suitable validation/business rejection should be clear, with no ledger change. If the endpoint accepts an invalid input, capture the evidence and treat it as a defect, not a passed negative test. Stop if unexpected ledger changes occur and use fresh owned fake test accounts if further manual cases are necessary. For the nonexistent-account case, use only a known absent ID in an isolated controlled demo fixture, or mark blocked if no absent ID can be confirmed safely; never guess at IDs belonging to other public-demo users. Never act on real money, real customers, or other users' data.

## Published references

- [ParaBank Swagger UI](https://parabank.parasoft.com/parabank/api-docs/index.html)
- [ParaBank REST interface](https://github.com/parasoft/parabank/blob/master/src/main/java/com/parasoft/parabank/service/ParaBankService.java)
- [Service implementation](https://github.com/parasoft/parabank/blob/master/src/main/java/com/parasoft/parabank/service/ParaBankServiceImpl.java)
- [Published models: Account](https://github.com/parasoft/parabank/blob/master/src/main/java/com/parasoft/parabank/domain/Account.java), [Customer](https://github.com/parasoft/parabank/blob/master/src/main/java/com/parasoft/parabank/domain/Customer.java), [Transaction](https://github.com/parasoft/parabank/blob/master/src/main/java/com/parasoft/parabank/domain/Transaction.java)
- [Postman request workflow documentation](https://learning.postman.com/docs/tests-and-scripts/running-collections/building-workflows/)
- [Postman collection runner configuration](https://learning.postman.com/docs/tests-and-scripts/running-collections/intro-to-collection-runs/configure-collection-run/)

The Swagger UI returned no readable text to the public documentation reader; source interfaces and models were reviewed. Differences between source and deployment are unverified.

## Follow-up interview points

Be ready to explain what variables flow from login and accounts, why read-before/write/read-after is important, how integer minor units avoid inaccurate decimal comparisons, why the two-account ownership guard matters on a shared demo, and how you distinguish a transport success from a successful, correct financial outcome. Discuss the measured performance assertion separately from a real load test. Describe only tests you actually executed and evidence you personally inspected.

## Offline design check (not assessment API evidence)

`offline-validation.cjs` and `offline-validation.txt` record a small synthetic guard/logic check of the draft scripts on fictional response objects. This is **not** an API test runner or a replacement for Postman. It exercises the happy chain and intentional failure cases (ownership mismatch, balance mismatch, missing opt-in, lost stage and wrong URL). If reviewing only the guard logic, run `node offline-validation.cjs` from this directory. Do not represent its output as live ParaBank evidence.
