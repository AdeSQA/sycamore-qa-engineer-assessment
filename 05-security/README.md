# Section 5 — security and failure scenarios (AI-assisted review draft)

The matrix covers eight proposed QA checks. None has been executed against the live shared ParaBank site in this package. The target is a shared demo, not a production system. Use only two fictional accounts that you personally create, never other users’ IDs/data, and perform authorization, duplicate transfer and failure testing only on a specifically authorized test environment. If an intended test is not permitted or cannot be reproduced, record it as BLOCKED with the reason. A safer alternative is an isolated local ParaBank deployment with explicit permission. Do not load test ParaBank.

## Money-moving API checks to discuss

- Validate ownership and access on the server for every source, destination and transaction; avoid returning another customer's data even if IDs are changed.
- Test amount, fees, limits, balance, currency and precision boundaries; verify rejection leaves balance and ledger unchanged.
- Verify one logical request causes exactly one debit/credit, with idempotency, concurrent requests and retries covered in an isolated environment.
- Simulate timeouts and network interruption; reconcile Pending, Success, Failed and reversal entries before retrying or displaying a final outcome.
- Check sensitive-data exposure in errors and logs; verify authorization failure produces a safe, actionable message and auditable event.

## Evidence workflow

Before execution, verify the intended URL and controlled test accounts. Record timestamp, test IDs, environment, browser/API version, pre/post balances and transaction references (only fake data). Mark PASS, FAIL or BLOCKED after comparing with expected behavior. If observed results differ, reproduce once with fresh controlled data and save sanitized screenshots or request/response evidence in this folder. Do not invent an actual result or declare that the demo implements every hypothetical wallet rule.
