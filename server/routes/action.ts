import {
  parseHardenedJsonRequest,
  resolveVerifiedUserFromHeaders,
  type BaseCloudRunEnv
} from '@c2pig/lab-runtime';

export type TemplateLabEnv = BaseCloudRunEnv;

const ALLOWED_SEATS = new Set(['operator', 'security-reviewer']);
const ALLOWED_ACTIONS = new Set(['simulate_allow', 'simulate_deny']);

export async function onRequestPost(context: {
  request: Request;
  env: TemplateLabEnv;
}): Promise<Response> {
  const parsed = await parseHardenedJsonRequest(context.request);
  if (!parsed.ok) {
    return parsed.response;
  }

  const { sessionId, body } = parsed;
  const seat = typeof body.seat === 'string' ? body.seat : 'operator';
  const action = typeof body.action === 'string' ? body.action : '';

  if (!ALLOWED_SEATS.has(seat)) {
    return Response.json({ error: 'INVALID_SEAT' }, { status: 400 });
  }
  if (!ALLOWED_ACTIONS.has(action)) {
    return Response.json({ error: 'INVALID_ACTION' }, { status: 400 });
  }

  const verifiedUser = resolveVerifiedUserFromHeaders(context.request.headers);
  const decision = action === 'simulate_deny' ? 'BLOCKED' : 'ALLOWED';
  const payload = {
    ok: decision === 'ALLOWED',
    session_id: sessionId,
    seat,
    decision,
    actor: verifiedUser.name || 'Sandbox Visitor',
    updated_at: new Date().toISOString()
  };

  if (context.env.STATE_KV) {
    await context.env.STATE_KV.put(
      `lab-template:state:${sessionId}`,
      JSON.stringify(payload),
      { expirationTtl: 3600 }
    );
  }

  return Response.json(payload, {
    status: decision === 'BLOCKED' ? 403 : 200,
    headers: { 'Cache-Control': 'no-store' }
  });
}
