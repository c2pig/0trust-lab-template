import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  assertFailClosedRouterSecret,
  assertHardenedJsonEndpoint
} from '@c2pig/lab-runtime/testing';
import { createCloudRunApp } from '../server/app';
import { onRequestPost } from '../server/routes/action';

describe('0trust-lab-template Layer 1 server invariants', () => {
  it('enforces fail-closed X-Lab-Router-Secret on /api/template-lab/*', async () => {
    await assertFailClosedRouterSecret({
      createApp: ({ env, kv }) => createCloudRunApp({ env, kv }),
      apiPath: '/api/template-lab/action',
      method: 'POST',
      body: JSON.stringify({ session_id: 's1', seat: 'operator', action: 'simulate_allow' }),
      headers: { 'Content-Type': 'application/json' },
      labSlug: 'template-lab'
    });
  });

  it('enforces Layer-1 JSON size and session_id guards', async () => {
    await assertHardenedJsonEndpoint({
      handler: (request) => onRequestPost({ request, env: {} })
    });
  });
});
