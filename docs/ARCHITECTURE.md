# Zero Trust Lab Template (`0trust-lab-template`) — Local Architecture

> **Role in the 0trust.dev Ecosystem**: Canonical Model 1 starter template for standalone `0trust-lab-*` repositories consuming `@c2pig/lab-{contracts,shell,runtime}` and `c2pig/0trust.dev` reusable workflows.
> **Global Architecture Reference**: [`c2pig/0trust.dev/docs/ARCHITECTURE.md`](https://github.com/c2pig/0trust.dev/blob/main/docs/ARCHITECTURE.md)

## Request Split & Runtime Topology

```mermaid
flowchart LR
  Visitor["Browser (https://lab.0trust.dev/<slug>)"] --> Router["0trust-lab-router (Cloudflare Worker)"]
  Router -- "Static SPA (/<slug>/*)" --> Pages["Cloudflare Pages (dist/ only)"]
  Router -- "/api/<slug>/* + X-Lab-Router-Secret + X-Verified-User-*" --> CloudRun["GCP Cloud Run (Hono + Node 22, min=0)"]
  CloudRun --> Firestore["GCP Firestore Native (kv_state + expireAt TTL)"]
```

## Components & Contracts

1. **Frontend Shell (`src/`, `@c2pig/lab-shell`)**:
   - `src/App.tsx` wraps `<TemplateLabPage>` with `<LabLeaseGuard>` and `<LabBriefModal>`.
   - `src/pages/TemplateLabPage.tsx` renders `RoleSwitcherBar`, `useVerifiedUser` (`GET /api/auth/me`), `@c2pig/lab-shell/ds` primitives (`SurfaceCard`, `StatusBadge`, `CodeProofBlock`), and the sticky bottom `XRayTelemetryDrawer`.
   - `vite.config.ts` uses `createLabViteConfig({ slug, localDevPort })`, proxying `/api` to `http://127.0.0.1:${localDevPort + 1000}`.
2. **Cloud Run Backend (`server/`, `@c2pig/lab-runtime`)**:
   - `server/app.ts` calls `createBaseLabApp` (enforcing fail-closed `X-Lab-Router-Secret` validation, `GET /healthz`, OTLP trace/log middleware, and `FirestoreStateStore` / `MemoryStateStore`).
   - `server/routes/action.ts` uses `parseHardenedJsonRequest` (64 KB body cap, `session_id` check) and `resolveVerifiedUserFromHeaders` (`X-Verified-User-*`).
   - `Dockerfile` builds a non-root `node:22-alpine` image using BuildKit `--mount=type=secret,id=npmrc,target=/root/.npmrc`.
3. **3-Layer Testing & Reusable Workflows (`tests/`, `.github/workflows/`)**:
   - `tests/server.test.ts` uses `@c2pig/lab-runtime/testing` (`assertFailClosedRouterSecret`, `assertHardenedJsonEndpoint`).
   - `tests/api.test.ts` tests domain route handlers against `createMockStateStore`.
   - `.github/workflows/{ci,deploy,diagram-check}.yml` delegate to `c2pig/0trust.dev/.github/workflows/reusable-lab-*.yml@<pinned-sha> # main (bump the SHA deliberately when 0trust.dev workflows change)`.
4. **Terraform Infrastructure (`infra/terraform/`)**:
   - Pins `c2pig/managed-infrastructure//modules/cloudflare-pages-lab?ref=v1.1.0` and `cloud-run-lab?ref=v1.1.0` with GCS remote state (`bucket = "0trust-dev-tfstate"`).

## Router authentication and cold start

Router authentication: `/api/*` accepts only calls with a valid signed `X-Lab-Router-Token` JWT (`ES256`, `https://lab.0trust.dev/.well-known/router-jwks.json`, `exp <= 60s`), checked by `@c2pig/lab-runtime` 0.4.4 or later. This replaces the shared `X-Lab-Router-Secret` mentioned above: `LAB_ROUTER_SECRET` is retired and no longer mounted.

Cloud Run holds the first request after idle until `/healthz` passes; the shared Terraform module probes it every second to keep that wait short.
