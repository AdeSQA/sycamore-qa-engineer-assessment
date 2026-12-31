# Section 9 — k6 performance test (AI-assisted review draft)

**Execution status: BLOCKED / NOT RUN.** The specified `https://test-api.k6.io` legacy public service was discontinued in May 2025; its homepage now redirects to QuickPizza. Grafana's archived source is marked deprecated. The assessment expressly prohibits load testing any alternative target. Do **not** run this script on the demo bank, QuickPizza, or any other host; ask Sycamore for a working, permitted test API. A script below demonstrates the old contract, which is not proof of a successful run. No live load, registration, performance measurement or screenshot was performed.

## What the script demonstrates

- One unique synthetic user is created in `setup()` and logs in for a JWT access token.
- Each VU lists and creates records belonging to that user. It cleans up only the record just created, avoiding the legacy API's per-account cap and limiting persistent fake data.
- The scenario ramps 0→10 VUs for 30 seconds, holds 10 for 60 seconds and ramps down to 0 for 15 seconds: 105 seconds. Setup is capped at 25 seconds and teardown at 10 seconds; no graceful extension, no automatic retries and each request has a five-second timeout.
- Checks validate the expected status for each endpoint and presence of token/create ID. HTTP-specific expected status callbacks mean unexpected successful-looking statuses and redirects count as failures. The overall thresholds are p95 < 800 ms and failed requests < 1%; checks additionally require >99% success.
- The literal specified host is fixed. Redirects are blocked globally and per request. Setup stops before load for a failed registration, login or token. An explicit confirmation environment variable prevents accidental execution against a retired service.
- Cleanup adds a third request per successful iteration, with a separate tag and contributes to overall HTTP statistics. This is intentional; the test API has a per-user record limit. A ramp-down interruption may leave synthetic records; do not manually clean up anyone else's data.

## Endpoint verification

Original archived official source: [routes](https://github.com/grafana-cold-storage/test-api.k6.io/blob/main/base/urls.py), [serializers](https://github.com/grafana-cold-storage/test-api.k6.io/blob/main/api/serializers.py), [views](https://github.com/grafana-cold-storage/test-api.k6.io/blob/main/api/views.py).

| Endpoint | Method | Previously documented expected status |
|---|---|---|
| /user/register/ | POST | 201 |
| /auth/token/login/ | POST | 200 (JSON `access` field) |
| /my/crocodiles/ | GET | 200 |
| /my/crocodiles/ | POST | 201 |
| /my/crocodiles/{id}/ | DELETE | 204 |

[Official Grafana retirement announcement, May 7, 2025](https://community.grafana.com/t/legacy-k6-test-services-replaced-by-quickpizza-grafana-com/149902). [Archived repository](https://github.com/grafana-cold-storage/test-api.k6.io). The homepage was observed redirecting to QuickPizza through a read-only public lookup; the old endpoints were not contacted. The replacement URL is evidence of retirement, **not** a permitted alternative for this assessment.

## How to execute — conditional on permission and availability

1. Install k6 using the [official installation guide](https://grafana.com/docs/k6/latest/set-up/install-k6/), then check `k6 version`.
2. Ask Sycamore to confirm the exact original host is functional and permitted, or to supply a revised brief specifying a replacement. If a replacement is authorized in writing, update its endpoint contract and review the script before use. Do not bypass the guard to try a different host.
3. If the **original host** is confirmed functional, execute from this folder. Do not add CLI overrides, cloud execution or increased VUs.

PowerShell:
```powershell
$env:K6_LEGACY_ENDPOINT_CONFIRMED = "yes"
k6 run .\transfer-performance.js 2>&1 | Tee-Object -FilePath .\k6-output.txt
Remove-Item Env:\K6_LEGACY_ENDPOINT_CONFIRMED
```

Bash:
```bash
K6_LEGACY_ENDPOINT_CONFIRMED=yes k6 run transfer-performance.js 2>&1 | tee k6-output.txt
```

4. Save the real console output and note exit status/failed thresholds. Do not fabricate a screenshot when blocked, and do not retry automatically. Stop within the assessment's three-hour total work limit.

## Candidate review

- Why use setup? One registration/login, token reused in each VU; authentication pressure is separate from the list/create workload.
- Why explicit timeouts and disabled redirects? Avoid unintended test traffic, especially because the old host is retired.
- Why cleanup? Keep the dataset bounded and avoid load caused by steadily growing lists.
- Why p95? The tail shows the slowest portion of real responses that averages can conceal; it is not the maximum latency.
- Actual setup/run time, metrics and candidate understanding remain to be recorded by the applicant. This draft was prepared with AI assistance and has not been executed as a hiring submission.


## Offline verification

Run `node --input-type=module --check < transfer-performance.js` in Bash for JavaScript parsing, or `node verify-offline.cjs` (no dependencies) in either PowerShell or Bash for five mocked logic cases. These checks verify the guard, refusal to follow redirects, request sequence, headers, cleanup ID, stage configuration, thresholds, and handling of failed list/create requests. They do not verify the k6 runtime, the public endpoint, live performance, or candidate work.
