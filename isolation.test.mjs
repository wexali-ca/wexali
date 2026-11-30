// Proves tenant isolation. Needs one real client account (A) and the id of a different organization (B).
// Env: SUPABASE_URL, SUPABASE_ANON_KEY, TEST_A_EMAIL, TEST_A_PASSWORD, TEST_B_ORG_ID
import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';

const { SUPABASE_URL, SUPABASE_ANON_KEY, TEST_A_EMAIL, TEST_A_PASSWORD, TEST_B_ORG_ID } = process.env;
const ready = SUPABASE_URL && SUPABASE_ANON_KEY && TEST_A_EMAIL && TEST_A_PASSWORD && TEST_B_ORG_ID;
const skip = ready ? false : 'Set the TEST_* environment variables to run isolation tests';

const anon = () => createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
async function asA() {
  const c = anon();
  const { error } = await c.auth.signInWithPassword({ email: TEST_A_EMAIL, password: TEST_A_PASSWORD });
  assert.equal(error, null, 'client A must be able to sign in');
  return c;
}

test('visitors cannot read private tables', { skip }, async () => {
  const c = anon();
  for (const t of ['wex_leads', 'wex_projects', 'wex_files', 'wex_invoices', 'wex_tasks', 'wex_proposals', 'wex_activity_events']) {
    const { data } = await c.from(t).select('*').limit(1);
    assert.deepEqual(data ?? [], [], t + ' must be empty for visitors');
  }
});

test('visitors can read the public services catalog', { skip }, async () => {
  const { data } = await anon().from('wex_services').select('slug').limit(1);
  assert.ok((data ?? []).length > 0);
});

test('client A cannot read organization B records', { skip }, async () => {
  const c = await asA();
  const org = await c.from('wex_organizations').select('id').eq('id', TEST_B_ORG_ID);
  assert.deepEqual(org.data ?? [], []);
  const proj = await c.from('wex_projects').select('id').eq('org_id', TEST_B_ORG_ID);
  assert.deepEqual(proj.data ?? [], []);
  const tix = await c.from('wex_support_tickets').select('id').eq('org_id', TEST_B_ORG_ID);
  assert.deepEqual(tix.data ?? [], []);
});

test('client A cannot write into organization B', { skip }, async () => {
  const c = await asA();
  const { error } = await c.from('wex_support_tickets').insert({ org_id: TEST_B_ORG_ID, subject: 'isolation test', status: 'open' });
  assert.ok(error, 'insert into another organization must be rejected');
});

test('clients cannot read internal tasks or change proposals', { skip }, async () => {
  const c = await asA();
  const tasks = await c.from('wex_tasks').select('id').limit(1);
  assert.deepEqual(tasks.data ?? [], []);
  const upd = await c.from('wex_proposals').update({ price_amount: 1 }).neq('id', '00000000-0000-0000-0000-000000000000').select();
  assert.deepEqual(upd.data ?? [], []);
});
