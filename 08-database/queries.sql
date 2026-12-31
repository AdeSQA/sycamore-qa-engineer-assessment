-- SQLite. AI-assisted reference draft for review and independent explanation.
-- Monetary comparisons convert exact two-decimal inputs to integer kobo
-- to avoid floating-point equality and accumulation errors in SQLite.

-- CHECK 1: Stored balance versus posted SUCCESS ledger.
-- Starting with accounts preserves closed or new accounts with zero transactions.
WITH ledger AS (
 SELECT a.account_id,
        CAST(ROUND(a.balance * 100) AS INTEGER) AS stored_kobo,
        COALESCE(SUM(CASE
          WHEN tx.txn_type = 'CREDIT'
            THEN CAST(ROUND(tx.amount * 100) AS INTEGER)
          WHEN tx.txn_type = 'DEBIT'
            THEN -CAST(ROUND(tx.amount * 100) AS INTEGER)
          ELSE 0 END), 0) AS calculated_kobo
 FROM accounts a
 LEFT JOIN transactions tx
   ON tx.account_id = a.account_id AND tx.status = 'SUCCESS'
 GROUP BY a.account_id, a.balance
)
SELECT account_id, stored_kobo / 100.0 AS stored_balance,
       calculated_kobo / 100.0 AS calculated_balance,
       (stored_kobo - calculated_kobo) / 100.0 AS difference
FROM ledger
WHERE stored_kobo <> calculated_kobo
ORDER BY account_id;

-- CHECK 2: SUCCESS transfers must have exactly one posted debit and credit.
-- Additionally check their account IDs and amounts against the transfer.
WITH postings AS (
 SELECT t.transfer_id, t.reference, t.from_account_id, t.to_account_id,
        COUNT(CASE WHEN tx.txn_type = 'DEBIT' THEN 1 END) AS debit_count,
        COUNT(CASE WHEN tx.txn_type = 'CREDIT' THEN 1 END) AS credit_count,
        COUNT(CASE WHEN tx.txn_type = 'DEBIT'
                    AND tx.account_id = t.from_account_id
                    AND CAST(ROUND(tx.amount * 100) AS INTEGER)
                      = CAST(ROUND(t.amount * 100) AS INTEGER)
                      + CAST(ROUND(t.fee * 100) AS INTEGER)
                  THEN 1 END) AS matching_debits,
        COUNT(CASE WHEN tx.txn_type = 'CREDIT'
                    AND tx.account_id = t.to_account_id
                    AND CAST(ROUND(tx.amount * 100) AS INTEGER)
                      = CAST(ROUND(t.amount * 100) AS INTEGER)
                  THEN 1 END) AS matching_credits
 FROM transfers t
 LEFT JOIN transactions tx
   ON tx.reference = t.reference AND tx.status = 'SUCCESS'
 WHERE t.status = 'SUCCESS'
 GROUP BY t.transfer_id, t.reference, t.from_account_id, t.to_account_id
)
SELECT reference, debit_count, credit_count, matching_debits, matching_credits
FROM postings
WHERE debit_count <> 1 OR credit_count <> 1
   OR matching_debits <> 1 OR matching_credits <> 1
ORDER BY transfer_id;

-- CHECK 3: Duplicate posted debits per reference and account.
SELECT reference, account_id, COUNT(*) AS debit_count,
       SUM(CAST(ROUND(amount * 100) AS INTEGER)) / 100.0 AS total_debited
FROM transactions
WHERE txn_type = 'DEBIT' AND status = 'SUCCESS'
GROUP BY reference, account_id
HAVING COUNT(*) > 1
ORDER BY reference, account_id;

-- CHECK 4: Orphan transaction references, excluding wallet funding.
-- NOT EXISTS avoids accidentally losing orphan rows due to an inner join.
SELECT tx.txn_id, tx.reference, tx.account_id, tx.txn_type, tx.amount, tx.status
FROM transactions tx
WHERE tx.reference NOT LIKE 'FND-%'
  AND NOT EXISTS (
    SELECT 1 FROM transfers t WHERE t.reference = tx.reference
  )
ORDER BY tx.txn_id;

-- CHECK 5: FAILED transfers with posted SUCCESS debits.
SELECT t.reference, t.status AS transfer_status,
       t.from_account_id AS expected_sender,
       tx.txn_id, tx.account_id AS debited_account, tx.amount AS debit_amount
FROM transfers t
JOIN transactions tx ON tx.reference = t.reference
WHERE t.status = 'FAILED'
  AND tx.txn_type = 'DEBIT' AND tx.status = 'SUCCESS'
ORDER BY t.transfer_id, tx.txn_id;

-- CHECK 6: Successful send total across all accounts owned by each customer,
-- grouped by calendar day and compared with their KYC tier (amount, not fee).
-- Assumption for the seed: timestamps already reflect the applicable banking day.
WITH daily_totals AS (
 SELECT c.customer_id, c.full_name, c.kyc_tier, DATE(t.created_at) AS transfer_day,
        SUM(CAST(ROUND(t.amount * 100) AS INTEGER)) AS sent_kobo,
        CASE c.kyc_tier
          WHEN 1 THEN 5000000
          WHEN 2 THEN 20000000
          WHEN 3 THEN 500000000
        END AS limit_kobo
 FROM transfers t
 JOIN accounts a ON a.account_id = t.from_account_id
 JOIN customers c ON c.customer_id = a.customer_id
 WHERE t.status = 'SUCCESS'
 GROUP BY c.customer_id, c.full_name, c.kyc_tier, DATE(t.created_at)
)
SELECT customer_id, full_name, kyc_tier, transfer_day,
       sent_kobo / 100.0 AS sent_amount,
       limit_kobo / 100.0 AS daily_limit,
       (sent_kobo - limit_kobo) / 100.0 AS over_limit_by
FROM daily_totals
WHERE sent_kobo > limit_kobo
ORDER BY customer_id, transfer_day;
