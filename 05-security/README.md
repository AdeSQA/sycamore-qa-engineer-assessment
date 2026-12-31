# Section 5 — security and failure scenarios
## Money-moving API checks to discuss

- Validate ownership and access on the server for every source, destination and transaction; avoid returning another customer's data even if IDs are changed.
- Test amount, fees, limits, balance, currency and precision boundaries; verify rejection leaves balance and ledger unchanged.
- Verify one logical request causes exactly one debit/credit, with idempotency, concurrent requests and retries covered in an isolated environment.
- Simulate timeouts and network interruption; reconcile Pending, Success, Failed and reversal entries before retrying or displaying a final outcome.
- Check sensitive-data exposure in errors and logs; verify authorization failure produces a safe, actionable message and auditable event.

## Evidence workflow

Before execution, verify the intended URL and controlled test accounts. Record timestamp, test IDs, environment, browser/API version, pre/post balances and transaction references (only fake data). Mark PASS, FAIL or BLOCKED after comparing with expected behavior. If observed results differ, reproduce once with fresh controlled data and save sanitized screenshots or request/response evidence in this folder. Do not invent an actual result or declare that the demo implements every hypothetical wallet rule.
