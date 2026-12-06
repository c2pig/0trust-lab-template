import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createMockStateStore } from '@c2pig/lab-runtime/testing';
import { onRequestPost } from '../server/routes/action';

describe('POST /api/template-lab/action', () => {
  it('allows simulate_allow, persists session state, and fails closed on simulate_deny', async () => {
    const kv = createMockStateStore({ labSlug: 'template-lab' });

    const allowRes = await onRequestPost({
      request: new Request('https://lab.0trust.dev/api/template-lab/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Verified-User-Name': 'Alice Tan'
        },
        body: JSON.stringify({
          session_id: 'sess-1',
          seat: 'operator',
          action: 'simulate_allow'
        })
      }),
      env: { STATE_KV: kv }
    });
    assert.equal(allowRes.status, 200);
    const allowBody = (await allowRes.json()) as { ok: boolean; decision: string; actor: string };
    assert.equal(allowBody.ok, true);
    assert.equal(allowBody.decision, 'ALLOWED');
    assert.equal(allowBody.actor, 'Alice Tan');

    const stored = await kv.get('lab-template:state:sess-1');
    assert.ok(stored);

    const denyRes = await onRequestPost({
      request: new Request('https://lab.0trust.dev/api/template-lab/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: 'sess-1',
          seat: 'security-reviewer',
          action: 'simulate_deny'
        })
      }),
      env: { STATE_KV: kv }
    });
    assert.equal(denyRes.status, 403);
    const denyBody = (await denyRes.json()) as { ok: boolean; decision: string };
    assert.equal(denyBody.ok, false);
    assert.equal(denyBody.decision, 'BLOCKED');
  });
});
