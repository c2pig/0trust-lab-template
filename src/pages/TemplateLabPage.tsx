import React, { useCallback, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Play, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  CodeProofBlock,
  RoleSwitcherBar,
  StatusBadge,
  SurfaceCard,
  XRayTelemetryDrawer,
  type ObservabilitySpan,
  type RoleSeatItem,
  type XRayDecodedProofSection,
  useVerifiedUser
} from '@c2pig/lab-shell';

export interface TemplateLabPageProps {
  onBack: () => void;
  onOpenLabBrief: () => void;
}

type SeatId = 'operator' | 'security-reviewer';

interface ActionResponse {
  ok: boolean;
  session_id: string;
  seat: SeatId;
  decision: 'ALLOWED' | 'BLOCKED';
  actor: string;
  _telemetry?: {
    trace_id?: string;
    span_id?: string;
    parent_span_id?: string;
    traceparent?: string;
    latency_ms?: number;
    otlp_export?: 'configured' | 'in-lab-only';
    redacted_auth_header?: string | null;
    redaction_applied?: boolean;
  };
}

function createSessionId(): string {
  return `tpl-${Math.random().toString(36).slice(2, 10)}`;
}

export const TemplateLabPage: React.FC<TemplateLabPageProps> = ({
  onBack,
  onOpenLabBrief
}) => {
  const [sessionId, setSessionId] = useState<string>(() => createSessionId());
  const [activeSeat, setActiveSeat] = useState<SeatId>('operator');
  const [busy, setBusy] = useState(false);
  const [lastResult, setLastResult] = useState<ActionResponse | null>(null);
  const [spans, setSpans] = useState<ObservabilitySpan[]>([]);
  const { name: verifiedUserName } = useVerifiedUser({ fallbackEndpoint: null });

  const seats: RoleSeatItem[] = useMemo(
    () => [
      {
        id: 'operator',
        name: 'Alex Morgan',
        roleLabel: 'Operator',
        appLabel: 'Workload Console'
      },
      {
        id: 'security-reviewer',
        name: 'Sam Chen',
        roleLabel: 'Security Reviewer',
        appLabel: 'Policy & Audit Console',
        isAssignedSecurityRole: true
      }
    ],
    []
  );

  const runAction = useCallback(
    async (action: 'simulate_allow' | 'simulate_deny') => {
      setBusy(true);
      const started = performance.now();
      try {
        const res = await fetch('/api/template-lab/action', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-Id': sessionId
          },
          body: JSON.stringify({
            session_id: sessionId,
            seat: activeSeat,
            action
          })
        });
        const data = (await res.json()) as ActionResponse;
        setLastResult(data);
        const latencyMs =
          data._telemetry?.latency_ms ?? Math.max(1, Math.round(performance.now() - started));
        const traceId = data._telemetry?.trace_id || '00000000000000000000000000000000';
        const spanId = data._telemetry?.span_id || '0000000000000000';
        const span: ObservabilitySpan = {
          id: `span-${Date.now()}`,
          timestamp: new Date().toISOString(),
          traceparent: data._telemetry?.traceparent || `00-${traceId}-${spanId}-01`,
          trace_id: traceId,
          span_id: spanId,
          parent_span_id: data._telemetry?.parent_span_id || '0000000000000000',
          session_id: sessionId,
          method: 'POST',
          path: '/api/template-lab/action',
          status: res.status,
          latency_ms: latencyMs,
          otlp_export: data._telemetry?.otlp_export ?? 'in-lab-only',
          redacted_auth_header: data._telemetry?.redacted_auth_header ?? null,
          redaction_applied: Boolean(data._telemetry?.redaction_applied),
          execution_origin: 'cloudflare-edge',
          response_summary: {
            seat: activeSeat,
            action,
            decision: data.decision
          }
        };
        setSpans((prev) => [span, ...prev].slice(0, 30));
      } finally {
        setBusy(false);
      }
    },
    [activeSeat, sessionId]
  );

  const decodedProofSections: XRayDecodedProofSection[] = useMemo(
    () => [
      {
        id: 'latest-action',
        label: 'Latest Server Decision',
        payload: lastResult ?? { status: 'idle', session_id: sessionId }
      }
    ],
    [lastResult, sessionId]
  );

  const handleReset = () => {
    setSessionId(createSessionId());
    setLastResult(null);
    setSpans([]);
    setActiveSeat('operator');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          backgroundColor: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--border-subtle)'
        }}
      >
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '0 16px',
            height: '56px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <button type="button" onClick={onBack} className="btn btn-sm">
              <ArrowLeft size={13} />
              <span>All Labs</span>
            </button>
            <span style={{ fontSize: '14px', fontWeight: 700, whiteSpace: 'nowrap' }}>
              Zero Trust Lab Template
            </span>
            <StatusBadge tone={lastResult?.decision === 'BLOCKED' ? 'blocked' : 'allowed'}>
              {lastResult ? lastResult.decision : 'READY'}
            </StatusBadge>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <RoleSwitcherBar
              variant="dropdown"
              seats={seats}
              activeSeatId={activeSeat}
              onSelectSeat={(id) => setActiveSeat(id as SeatId)}
              currentUserName={verifiedUserName}
            />
            <button type="button" onClick={onOpenLabBrief} className="btn btn-sm">
              <BookOpen size={14} />
              <span>Lab Brief</span>
            </button>
            <button type="button" onClick={handleReset} className="btn btn-sm">
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, padding: '16px', paddingBottom: '88px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <SurfaceCard
            title={
              activeSeat === 'operator'
                ? 'Operator · Workload Console'
                : 'Security Reviewer · Policy & Audit Console'
            }
            subtitle={`Session: ${sessionId}${verifiedUserName ? ` · Verified Visitor: ${verifiedUserName}` : ''}`}
            actions={
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  disabled={busy}
                  onClick={() => void runAction('simulate_allow')}
                >
                  <Play size={14} />
                  Run Allowed Call
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={busy}
                  onClick={() => void runAction('simulate_deny')}
                >
                  <ShieldCheck size={14} />
                  Trigger Policy Block
                </button>
              </div>
            }
          >
            <p style={{ marginBottom: '12px', color: 'var(--text-secondary)' }}>
              Replace this starter card with your lab&apos;s domain workspace (Archetypes A–D).
              All <code>/api/template-lab/*</code> requests run through{' '}
              <code>@c2pig/lab-runtime</code> and emit W3C <code>traceparent</code> spans to the
              sticky bottom X-Ray Telemetry Drawer.
            </p>
            <CodeProofBlock
              code={JSON.stringify(
                lastResult ?? {
                  hint: 'Click "Run Allowed Call" or "Trigger Policy Block" to test /api/template-lab/action'
                },
                null,
                2
              )}
              language="json"
            />
          </SurfaceCard>
        </div>
      </main>

      <XRayTelemetryDrawer
        spans={spans}
        decodedProofSections={decodedProofSections}
        onClear={() => setSpans([])}
      />
    </div>
  );
};
