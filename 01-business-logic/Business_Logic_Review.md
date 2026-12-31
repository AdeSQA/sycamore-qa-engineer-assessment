# 01 — Transfer business logic and edge-case review

**AI-assisted practice draft for candidate review.** Source: Sycamore NG’s *QA Engineer (Mid-Level) — Take-Home Assignment*, sections 1 and 8. These are proposed tests of the hypothetical wallet, not observations of a running system. Use synthetic data and an isolated test environment. The rules are not the same as ParaBank's actual transfer implementation.

## Test approach and initial assumptions

Use equivalence partitioning and boundary value analysis for amounts, fees, balances and KYC limits; use decision tables for PIN, beneficiary and funding prerequisites; use state-transition testing for pending/success/failure and lockout; use targeted concurrency and reconciliation checks for financial integrity. Validate both the customer-facing result and the authoritative wallet/ledger state, not only a toast or HTTP status.

For integer-amount examples below, amounts are Naira; include kobo tests only once precision rules are clarified. Daily totals exclude fees (section 8) and the stated limits are treated as inclusive. Product-owner clarification is required for day boundary, which states consume daily capacity, rounding and refund-fee policy. Test users are distinct fictitious people, with controlled balances, KYC tiers and fake bank details.

## 1. Edge cases and scenarios

| ID | Group | Scenario / input | Expected result or verification |
|---|---|---|---|
| BL-01 | Amount | Transfer ₦0 or a negative value | Reject; no debit, bank request or fee. |
| BL-02 | Amount | Transfer ₦99 | Reject below minimum (assuming integer amounts); wallet unchanged. |
| BL-03 | Amount | Transfer exactly ₦100 | Accept if other conditions pass; charge ₦25 and debit ₦125 exactly once. |
| BL-04 | Amount | Transfer ₦1,000,000 as Tier 3, no prior transfers, balance ₦1,000,050 | Accept; debit ₦1,000,050, no negative balance. |
| BL-05 | Amount | Transfer ₦1,000,001 with adequate Tier 3 allowance and balance | Reject above per-transfer maximum even though daily capacity remains. |
| BL-06 | Amount | Empty, nonnumeric, exponent notation, malformed or precision-extreme amount | Missing or invalid amount rejected without side effects. Acceptance of numeric equivalent formats and allowable precision requires clarification. |
| BL-07 | Daily limits | Tier 1: already sent ₦49,900; send ₦100 | Permit amount total of ₦50,000; fees do not consume the section 8 amount limit. |
| BL-08 | Daily limits | Tier 1: already sent ₦49,901; send ₦100 | Reject daily total of ₦50,001; no debit or bank submission. |
| BL-09 | Daily limits | Tier 2: sent ₦199,900, then ₦100; separately repeat from ₦199,901 | Exact ₦200,000 allowed; ₦200,001 rejected. |
| BL-10 | Daily limits | Tier 3: sent ₦4,999,900, then ₦100; separately repeat from ₦4,999,901 | Exact ₦5,000,000 allowed; ₦5,000,001 rejected. |
| BL-11 | Daily limits | Two concurrent distinct transfers each fit remaining capacity individually, but combined exceed it | Atomic limit enforcement: do not accept a combination that breaches the tier limit. Check persisted total. |
| BL-12 | Daily limits | Transfer immediately before and after the defined midnight; previous day is at limit | New-day allowance follows agreed time zone and rollover policy; no double-counting. Blocked pending and failed/reversed cases need explicit quota rules. |
| BL-13 | Fees | Transfer ₦4,999, then separate test at ₦5,000 | ₦25 fee on both; debit ₦5,024 and ₦5,025 respectively. |
| BL-14 | Fees | Transfer ₦5,001 | ₦50 fee; debit exactly ₦5,051. |
| BL-15 | Balance | ₦5,025 balance; transfer ₦5,000 | Approved if other prerequisites pass; debit ₦5,025, ending balance ₦0. |
| BL-16 | Balance | ₦5,050 balance; transfer ₦5,001 | Reject; requires ₦5,051 including fee. No negative or partial debit. |
| BL-17 | Balance | Two distinct simultaneous transfers together exceed balance plus fees | Prevent overdraft atomically; verify accepted debits against opening balance and final ledger. |
| BL-18 | Beneficiary | Valid destination belonging to sender | Reject self-transfer after normalized account resolution; no debit. |
| BL-19 | Beneficiary | Correct destination returned by name lookup; user cancels instead of confirming | No payment request or debit; must explicitly confirm before submitting PIN. |
| BL-20 | Beneficiary | Bank/account edited after name confirmation | Require confirmation of the new resolved beneficiary. Never submit funds using stale beneficiary confirmation. |
| BL-21 | PIN | Correct four-digit PIN, including one with a leading zero (if policy allows) | Confirm correct PIN as a string; allowed payment honors all other rules. |
| BL-22 | PIN | Blank, three-digit, five-digit, or nonnumeric PIN | Invalid authorization cannot submit funds. Clarify whether malformed entry consumes an attempt. |
| BL-23 | PIN | Three wrong PINs; immediately attempt a correct PIN | Third wrong attempt locks transfers. Correct PIN cannot send during next 24 hours; all blocked attempts leave wallet and ledger unchanged. |
| BL-24 | PIN | Correct PIN immediately before and at defined lock expiry | Remain blocked before expiry; at 24-hour expiry, allow valid transaction assuming other checks pass and reset behavior agreed. |
| BL-25 | Bank timeout | Bank response exceeds configured timeout | Show Pending, not Success or Failed; retain one identifiable transfer; avoid duplicate debit and recheck later. |
| BL-26 | Reconciliation | Pending transfer subsequently succeeds | Transition to Success exactly once, finalize one debit (amount + fee) and one beneficiary credit/reference; repeated callback must not duplicate the entries. |
| BL-27 | Reconciliation | Pending transfer subsequently fails | Restore debited/held transfer amount once; final state Failed, no beneficiary credit. Fee treatment needs confirmation. |
| BL-28 | Duplicate | Identical request submitted twice, same logical reference | At most one payout, one fee and one debit; replay returns existing result/status, even during Pending. |
| BL-29 | Duplicate | Same request identifier with changed beneficiary or amount | Do not apply the changed payload as a second payment; reject conflicting reuse. Confirm conflict/error contract. |
| BL-30 | Duplicate | Same amount and recipient with two independently confirmed transfers, distinct logical references | Treat as two separate payments if rules and balance allow. Idempotency must not deduplicate genuinely distinct transfers. |

## 2. Three highest-risk scenarios

| Rank | Scenario | Consequence if it fails | Why first / evidence |
|---|---|---|---|
| 1 | BL-28: retry duplicates financial effects | User loses money twice for a single transfer; incorrect payout and ledgers cause reconciliation loss, complaints and potential regulatory exposure. | Highly plausible (network retry/double tap). Compare opening/closing balance, immutable reference, one debit/fee, payout record and both responses. |
| 2 | BL-17: concurrent requests overdraw the wallet | Account becomes negative or pays funds the customer did not have, creating direct company losses and an unreliable ledger. | A UI check cannot prevent races. Run controlled simultaneous requests; compare persisted balance and accepted transaction set; verify atomicity. |
| 3 | BL-27: failed Pending transfer not restored, or restored more than once | User funds are trapped after a failed payout, or excess refunds inflate balances; support and settlement operations cannot trust the account. | Failures at bank boundaries are normal operational conditions. Verify final Failed state, one effective refund/release, no beneficiary credit, fee policy, and repeated callback safety. |

These are ranked by financial impact and likelihood in retry, concurrency and asynchronous failure paths. PIN lockout and ownership checks remain critical release checks.

## 3. Questions for the product owner before execution

1. **Amount precision:** Are kobo/decimal amounts supported, how many fractional digits, what rounding policy applies to amounts and fees, and are scientific notation or formatted numeric strings accepted? Which exact units are canonical for API and ledger?
2. **Daily time window:** Is “one day” a calendar day in Africa/Lagos, UTC or a rolling 24-hour window? Which event timestamp defines quota usage, and what happens during KYC upgrades/downgrades?
3. **Pending quota:** Do initiated and Pending transfers reserve daily transfer capacity? When a transfer fails or reverses, does the amount return to the day's allowance? Can a callback after midnight affect the previous day's allowance?
4. **Fees and balances:** On Pending initiation, is amount plus fee a posted debit or an available-balance hold? If the bank fails, is the fee refunded too? When should posted balance and available balance reconcile?
5. **PIN lifecycle:** Are incorrect attempts consecutive or cumulative? Does a successful PIN reset the counter? Do malformed entries consume attempts? Is the lock per user/account/device, and exactly how is 24 hours calculated?
6. **Bank timeout and retry:** What timeout marks Pending, retry cadence and maximum retry horizon apply? What if a bank response never arrives? How are late, duplicate and contradictory callbacks handled?
7. **Idempotency:** Who issues the logical transfer/request identifier, what is its uniqueness scope and expiry, and what response should an exact replay or same key/different payload receive? Does a replay after client reconnect retrieve the prior reference?
8. **Beneficiary:** How is own-account ownership recognized across banks and aliases? Is beneficiary lookup mandatory, what is its expiry, and must the user reconfirm when details change?
9. **Testing and observability:** Is there a sandbox for bank timeouts, late callbacks, fake users, KYC tiers, controlled clocks and simultaneous requests, with read-only ledger/reference views for QA and a cleanup method?
10. **State management:** What exact statuses, response codes and user-facing messages are agreed? Is cancellation allowed while Pending, and who authorizes reconciliation or correction?

## Release criterion

Before release, verify that rejected or unauthenticated requests produce no financial effects, that successful transfers produce the expected ledger entries exactly once, and that pending failures converge to a reconciled final state. Record ambiguous policy cases as blocked pending clarification rather than forcing a guessed expected result. The proposed test design has not been executed because this wallet feature is hypothetical in the brief.
