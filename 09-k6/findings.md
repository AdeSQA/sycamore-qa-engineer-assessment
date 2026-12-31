# Performance findings — blocked / not run (AI-assisted review draft)

## Observations and results
No k6 request workload was executed because the named public target was retired; Grafana confirmed decommissioning in May 2025 and the homepage redirects elsewhere. All actual performance measurements are consequently **N/A**, not zero or passed. The test's maximum configured VU count is 10 and planned workload is 105 seconds, but this is configuration, not an observed run length. The appropriate next step is to obtain an employer-approved, usable test target, then rerun within the brief's limits and replace this note with actual console evidence.

| Metric | Requirement | Observed | Verdict |
|---|---|---|---|
| HTTP request duration p95 | <800 ms | N/A — not run | Blocked |
| HTTP request failure rate | <1% | N/A — not run | Blocked |
| Requests per second | Report observed rate | N/A — not run | Blocked |
| Passed status/payload checks | additional >99% guard | N/A — not run | Blocked |

Once authorized: record exact p95 in ms, failure percentage, requests/sec, total requests, endpoint breakdown and threshold verdicts from the real summary; discuss any unexpected errors rather than assuming the test passed. Note that overall metrics include setup and cleanup requests.

## Designing an actual money-transfer load test

Use a dedicated isolated pre-production environment with a stub bank network; seed synthetic KYC tiers, distinct funded test wallets, beneficiaries, valid/pending/failed outcomes and unique idempotency keys, never real balances or customer data. Model realistic read/transfer/status mixes and staged normal/peak traffic with a safe workload bound, including controlled duplicate retries, bank timeouts and concurrent debits against the same wallet. Monitor latency percentiles, throughput, failure/error rates, timeout-to-resolution time, queue depth and database saturation/locking, and correlate each request ID with the ledger. Reconcile every transfer and balance after the test: one business debit/credit for each successful reference, no negative wallet balance, no duplicate debits, fees correct, pending transfers resolving and reversals consistent with policy; fail on any financial integrity violation even when latency passes. Obtain clear stakeholder-approved limits, environment, data cleanup rules and abort thresholds before executing, then report observed capacity rather than extrapolating from the small public-demo test.

