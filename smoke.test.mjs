// Runs against a deployed address. Env: SMOKE_URL (for example the staging address)
import test from 'node:test';
import assert from 'node:assert/strict';
const url = process.env.SMOKE_URL;
const skip = url ? false : 'Set SMOKE_URL to run the smoke test';

test('site responds with the WEXALI page', { skip }, async () => {
  const r = await fetch(url);
  assert.equal(r.status, 200);
  const t = await r.text();
  assert.ok(t.includes('WEXALI'));
  assert.ok(t.includes('Built by'), 'the Built by WEXALI credit must be present');
  assert.ok(!t.includes('__SB_URL__') && !t.includes('__SITE__'), 'placeholders must be replaced');
});
