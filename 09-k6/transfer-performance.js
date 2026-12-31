// AI-assisted review draft. Do not execute against the retired public API.
// Run only after the assessment owner confirms the exact target is available
// and authorized; this script has no alternative host and follows no redirects.
import http from 'k6/http';
import { check, sleep } from 'k6';
import exec from 'k6/execution';

const BASE_URL = 'https://test-api.k6.io';
const JSON_HEADERS = { 'Content-Type': 'application/json', Accept: 'application/json' };

export const options = {
  setupTimeout: '25s',
  teardownTimeout: '10s',
  maxRedirects: 0,
  scenarios: {
    crocodile_records: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 10 },
        { duration: '1m', target: 10 },
        { duration: '15s', target: 0 },
      ],
      gracefulRampDown: '0s',
      gracefulStop: '0s',
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<800'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

function params(status, name, headers = JSON_HEADERS) {
  return {
    headers,
    redirects: 0,
    timeout: '5s',
    tags: { name },
    responseCallback: http.expectedStatuses(status),
  };
}

function requireStatus(response, expected, label) {
  const ok = check(response, {
    [label]: (r) => r.status === expected,
  });
  if (!ok) {
    // Do not log response bodies, usernames, passwords or token values.
    throw new Error(label + ': expected ' + expected + ', received ' + response.status
      + '. Do not retry or follow redirects on this legacy target.');
  }
}

export function setup() {
  if (__ENV.K6_LEGACY_ENDPOINT_CONFIRMED !== 'yes') {
    throw new Error('BLOCKED: test-api.k6.io was retired. Run only if Sycamore confirms this exact host is active and authorized.');
  }

  const unique = Date.now() + '_' + Math.random().toString(36).slice(2, 9);
  const username = 'sycamoreqa_' + unique;
  const password = 'DemoOnly!_' + unique;
  const user = {
    username,
    password,
    first_name: 'QA',
    last_name: 'Demo',
    email: username + '@example.invalid',
  };

  const registered = http.post(BASE_URL + '/user/register/', JSON.stringify(user), params(201, 'register'));
  requireStatus(registered, 201, 'register returns 201');
  const login = http.post(
    BASE_URL + '/auth/token/login/',
    JSON.stringify({ username, password }),
    params(200, 'login')
  );
  requireStatus(login, 200, 'login returns 200');
  const token = login.json('access');
  if (!check(token, { 'access token exists': (t) => typeof t === 'string' && t.length > 0 })) {
    throw new Error('No access token: stop before starting VUs.');
  }
  return { token, prefix: username };
}

export default function (data) {
  const headers = { ...JSON_HEADERS, Authorization: 'Bearer ' + data.token };
  const records = BASE_URL + '/my/crocodiles/';

  const list = http.get(records, params(200, 'list_records', headers));
  if (!check(list, { 'list returns 200': (r) => r.status === 200 })) {
    sleep(2);
    return;
  }

  const name = data.prefix + '_' + exec.vu.idInTest + '_' + exec.vu.iterationInScenario;
  const create = http.post(
    records,
    JSON.stringify({ name, sex: 'F', date_of_birth: '2020-01-01' }),
    params(201, 'create_record', headers)
  );
  const created = check(create, { 'create returns 201': (r) => r.status === 201 });

  if (created) {
    let id;
    try { id = create.json('id'); } catch (_) { id = undefined; }
    const validId = check(id, { 'created id is positive integer': (x) => Number.isInteger(x) && x > 0 });
    if (validId) {
      // Remove only the record created by this iteration. This avoids filling
      // the legacy API's per-user record limit and minimizes persistent test data.
      const cleanup = http.del(records + id + '/', null, params(204, 'cleanup_record', headers));
      check(cleanup, { 'cleanup returns 204': (r) => r.status === 204 });
    }
  }

  // Conservative think time to lower request pressure on the public demo.
  sleep(2);
}
