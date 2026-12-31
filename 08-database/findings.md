# Section 8 — Wallet ledger validation (AI-assisted reference)

**Environment:** SQLite 3.55.0, Python 3.12.16; in-memory database loaded with the exact fictional dataset in the brief. All six read-only checks executed, and all six result assertions passed. That confirms the checks detect the seeded anomalies; it does **not** mean that the wallet ledger passes reconciliation.

## Findings and next actions

Amounts below are in naira (₦). A positive difference means the stored account balance is higher than its calculated posted ledger balance.

| Check | Observed finding | Impact and next action |
|---|---|---|
| 1: Balance reconciliation | Account 1002: stored ₦52,900; calculated ₦50,875; difference ₦2,025. | Investigate the extra ₦2,025 posting on TRF-0004 and reconcile the account through an approved compensating adjustment after confirming the authoritative transaction history. |
| 1: Balance reconciliation | Account 1003: stored ₦101,950; calculated ₦100,950; difference ₦1,000. | Trace the unexplained TRF-0099 ledger entry before reconciling the account; do not blindly overwrite the balance. |
| 2: Transfer integrity | TRF-0003 is successful but has one successful debit (₦15,050) and no successful credit for account 1001. | The recipient may not have received ₦15,000; verify the settlement and transfer lifecycle, then repair via approved reconciliation and add an atomic posting regression. |
| 2 and 3: Duplicate debit | TRF-0004 has two successful ₦2,025 debits on sender 1002 and one successful ₦2,000 credit; total debit ₦4,050 instead of ₦2,025. | Confirm which posting is duplicate, reverse the excess through an audited compensating transaction, and test idempotency and concurrent retries. |
| 4: Orphan reference | Transaction 15: TRF-0099, successful debit ₦1,000 on account 1003, has no corresponding transfer. | Investigate the source and missing transfer record; verify the actual authorization, then reconcile through a reviewed correction. |
| 5: Failed transfer debit | TRF-0005 is FAILED but transaction 12 debited sender 1001 by ₦8,050 successfully. | Confirm whether funds were actually settled or reversed; if unrecovered, compensate through the approved refund/reconciliation workflow and test failure recovery. |
| 6: KYC limit | Customer 102 (Tier 1) successfully sent ₦60,000 on October 7, 2026, exceeding the ₦50,000 daily limit by ₦10,000. | Verify historical KYC tier and transaction timestamps; investigate the missing cumulative limit enforcement and test boundary and concurrent requests. |

**Important observation:** Account 1001 reconciles to ₦71,900 using the posted transactions even though it is affected by the independent missing-credit and failed-transfer-debit anomalies. A matching balance alone does not prove that each transfer was processed correctly. All six checks are needed.

## How the queries work

1. **Balances:** start with every account, LEFT JOIN only SUCCESS ledger entries, convert amounts to integer kobo, sum credits minus debits, compare with stored balance; include zero-transaction accounts.
2. **Transfer integrity:** start with every SUCCESS transfer and LEFT JOIN posted entries by reference; conditionally count debits and credits and check matching sender/receiver account IDs and debit amount plus fee / credit amount.
3. **Duplicates:** group SUCCESS debits by reference and account; HAVING COUNT(*) > 1 reveals multiple posted debits.
4. **Orphans:** use NOT EXISTS to find transactions lacking any matching transfer; omit FND- funding references by the brief's explicit exception.
5. **Failed transfers:** join FAILED transfers to ledger by reference and return any SUCCESS debit, including the actual debited account for comparison.
6. **Daily limit:** group successful transfers across all accounts of each customer by calendar day, sum transfer amounts excluding fees, and compare to the applicable tier limit.

## Assumptions and limitations

- Only SUCCESS entries change posted balances; a FAILED transfer should not have a SUCCESS debit. The seed has no explicit reversal type or reversal linkage.
- Monetary values have two decimal places. SQLite uses numeric affinity, so comparison and summation in integer kobo avoid exact floating-point equality problems. Production financial systems should use fixed precision or integer minor units with validated positive amounts.
- Query 6 counts SUCCESS sent amounts using the provided timestamps as the relevant banking day and uses each customer's recorded tier. Confirm timezone, historical tier changes, PENDING reservations and midnight cutoff with the product owner before a production implementation.
- The database is a test fixture, not an actual wallet. No live account or financial data was accessed and no corrective transactions were executed.
- This is an AI-assisted reference run. The candidate should personally review, rerun, explain and document any permitted assistance and their genuine preparation/time-tracker record before deciding what to submit.

## Run

From this directory with Python 3 installed (no external packages):

```sh
python run_checks.py
```

On Windows, if necessary use `py -3 run_checks.py`. The script creates a fresh in-memory database, loads `seed.sql`, switches SQLite to query-only mode, executes the six queries from `queries.sql`, displays the actual rows and verifies them against the known expected findings. `console-output.txt` contains the recorded run, not a fabricated screenshot.
