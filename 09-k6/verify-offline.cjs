// Offline logic check only, using stubs. No k6 engine or real network.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(__dirname + '/transfer-performance.js', 'utf8')
  .replace(/^import .*;$/gm, '')
  .replace(/export default function\s*\(/, 'function main(')
  .replace(/^export (const|function) /gm, '$1 ')
  + '\n;({options, setup, main});';
function harness(env, overrides={}) {
  const calls = [];
  const response = (status, json = {}) => ({ status, json: (key) => json[key] });
  const http = {
    expectedStatuses: (n) => n,
    post: (url, body, params) => {
      calls.push(['POST',url,JSON.parse(body),params]);
      if (url.endsWith('/user/register/')) return response(overrides.registerStatus ?? 201);
      if (url.endsWith('/auth/token/login/')) return response(overrides.loginStatus ?? 200, {access: 'synthetic-token'});
      return response(overrides.createStatus ?? 201, {id: 42});
    },
    get: (url, params) => {
      calls.push(['GET',url,null,params]);
      return response(overrides.listStatus ?? 200);
    },
    del: (url, _, params) => {
      calls.push(['DELETE',url,null,params]);
      return response(204);
    },
  };
  const context = {
    __ENV: env,
    http,
    check: (value, tests) => Object.values(tests).every(test => test(value)),
    sleep: () => {},
    exec: {vu: {idInTest: 1, iterationInScenario: 0}},
  };
  return { calls, ...vm.runInNewContext(source, context) };
}
const disabled = harness({});
assert.throws(() => disabled.setup(), /BLOCKED/);
assert.equal(disabled.calls.length,0);
const redirected = harness({K6_LEGACY_ENDPOINT_CONFIRMED:'yes'}, {registerStatus:301});
assert.throws(() => redirected.setup(), /received 301/);
assert.equal(redirected.calls.length,1);
assert.equal(redirected.calls[0][3].redirects,0);
const happy = harness({K6_LEGACY_ENDPOINT_CONFIRMED:'yes'});
const setup = happy.setup();
assert.equal(setup.token,'synthetic-token');
happy.main(setup);
assert.deepEqual(happy.calls.map(c=>c[0]), ['POST','POST','GET','POST','DELETE']);
assert.ok(happy.calls.every(c=>c[1].startsWith('https://test-api.k6.io/')));
assert.ok(happy.calls.every(c=>c[3].redirects===0));
assert.equal(happy.calls[2][3].headers.Authorization,'Bearer synthetic-token');
assert.equal(happy.calls[4][1],'https://test-api.k6.io/my/crocodiles/42/');
assert.deepEqual(JSON.parse(JSON.stringify(happy.options.scenarios.crocodile_records.stages)), [
  {duration:'30s',target:10},{duration:'1m',target:10},{duration:'15s',target:0},
]);
assert.equal(happy.options.thresholds.http_req_duration[0],'p(95)<800');
assert.equal(happy.options.thresholds.http_req_failed[0],'rate<0.01');
const failedList = harness({K6_LEGACY_ENDPOINT_CONFIRMED:'yes'},{listStatus:401});
failedList.main(failedList.setup());
assert.deepEqual(failedList.calls.map(c=>c[0]), ['POST','POST','GET']);
const failedCreate = harness({K6_LEGACY_ENDPOINT_CONFIRMED:'yes'},{createStatus:400});
failedCreate.main(failedCreate.setup());
assert.deepEqual(failedCreate.calls.map(c=>c[0]), ['POST','POST','GET','POST']);
console.log('5 offline mocked cases passed: guard, redirect stop, success path + thresholds, failed list, failed create. No network requests.');
