"""Read-only checks on a freshly seeded, in-memory SQLite database."""
from pathlib import Path
import re
import sqlite3
import sys

ROOT = Path(__file__).resolve().parent
EXPECTED = [
    [(1002, 52900.0, 50875.0, 2025.0), (1003, 101950.0, 100950.0, 1000.0)],
    [('TRF-0003', 1, 0, 1, 0), ('TRF-0004', 2, 1, 2, 1)],
    [('TRF-0004', 1002, 2, 4050.0)],
    [(15, 'TRF-0099', 1003, 'DEBIT', 1000, 'SUCCESS')],
    [('TRF-0005', 'FAILED', 1001, 12, 1001, 8050)],
    [(102, 'Tunde Bello', 1, '2026-10-07', 60000.0, 50000.0, 10000.0)],
]

def main():
    print(f"Python {sys.version.split()[0]} | SQLite {sqlite3.sqlite_version}")
    print("Source: fictional assessment dataset, in-memory DB. AI-assisted reference run.")
    with sqlite3.connect(":memory:") as db:
        db.executescript((ROOT / "seed.sql").read_text(encoding="utf-8"))
        counts = {t: db.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
                  for t in ("customers", "accounts", "transfers", "transactions")}
        print("Seed row counts:", counts)
        assert counts == {"customers": 4, "accounts": 4, "transfers": 6, "transactions": 15}
        db.execute("PRAGMA query_only = ON")
        queries = re.split(r"(?m)^-- CHECK (\d+): ", (ROOT / "queries.sql").read_text(encoding="utf-8"))
        checks = [(int(queries[i]), queries[i+1]) for i in range(1, len(queries), 2)]
        assert len(checks) == len(EXPECTED)
        for (number, block), expected in zip(checks, EXPECTED):
            heading, sql = block.split("\n", 1)
            cursor = db.execute(sql)
            observed = cursor.fetchall()
            print(f"\nCHECK {number}: {heading}")
            print(" | ".join(c[0] for c in cursor.description))
            for row in observed:
                print(" | ".join(str(v) for v in row))
            assert observed == expected, f"Check {number}: expected {expected}, got {observed}"
            print(f"Verified {len(observed)} finding(s) against the supplied seed.")
    print("\nAll six query result assertions passed. Anomalies remain in seed by design.")

if __name__ == "__main__":
    main()
