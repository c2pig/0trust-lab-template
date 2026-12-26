# `0trust-lab-template` — Canonical Model 1 Lab Starter

[![Portfolio Hub](https://img.shields.io/badge/Portfolio-0trust.dev-blue.svg)](https://github.com/c2pig/0trust.dev)
[![Packages](https://img.shields.io/badge/Packages-%40c2pig%2Flab--*-brightgreen.svg)](https://github.com/c2pig/0trust.dev/tree/main/packages)

Canonical GitHub template repository for creating new standalone **Model 1** Zero Trust labs in the [`0trust.dev`](https://github.com/c2pig/0trust.dev) ecosystem.

## What's Included

- **Shared Packages (`@c2pig/*`)**: Pre-wired to consume `@c2pig/lab-contracts`, `@c2pig/lab-shell` (`LabLeaseGuard`, `RoleSwitcherBar`, `XRayTelemetryDrawer`, `LabBriefModal`, `useVerifiedUser`, `createLabViteConfig`, `@c2pig/lab-shell/styles.css`), and `@c2pig/lab-runtime` (`createBaseLabApp`, `startLabServer`, `FirestoreStateStore`/`MemoryStateStore`, OTLP middleware, `@c2pig/lab-runtime/testing`).
- **BuildKit Secret Hygiene**: Multi-stage `Dockerfile` using `--mount=type=secret,id=npmrc,target=/root/.npmrc` so `NODE_AUTH_TOKEN` is never baked into image layers.
- **Reusable CI/CD & Diagram Guard**: `.github/workflows/{ci,deploy,diagram-check}.yml` calling `c2pig/0trust.dev/.github/workflows/reusable-lab-*.yml@<pinned-sha> # main (bump the SHA deliberately when 0trust.dev workflows change)` plus `.github/renovate.json`.
- **Immutable Terraform Stack**: `infra/terraform/` pinned to `c2pig/managed-infrastructure?ref=v1.1.0` with GCS remote state.

## Quick Start (Creating a New Lab)

1. Click **Use this template → Create a new repository** on GitHub (e.g., `0trust-Learn-It/0trust-lab-<slug>`).
2. Configure `~/.npmrc` (or export `NODE_AUTH_TOKEN`) with a GitHub PAT (`read:packages`) for `https://npm.pkg.github.com` (see [`0trust.dev/ONBOARDING.md`](https://github.com/c2pig/0trust.dev/blob/main/ONBOARDING.md)).
3. Replace `template-lab` / `5183` / `6183` across `lab.manifest.json`, `package.json`, `vite.config.ts`, `src/`, `server/`, `tests/`, `infra/terraform/`, `.env.example`, and `.github/workflows/deploy.yml` with your assigned slug and next unused port.
4. Register the new lab manifest in `c2pig/0trust.dev/src/contracts/labManifest.ts` (and `workers/lab-router/src/index.ts` `Env` if adding Cloud Run origin keys) and run `node scripts/validate-lab-manifests.mjs --local`.
5. Configure repository secrets (`NPM_PACKAGES_TOKEN`, `MANAGED_INFRA_READ_TOKEN`, Cloudflare/GCP WIF deploy secrets) and set `run_terraform_validate: true` in `.github/workflows/ci.yml`.

## Local Development

```bash
cp .env.example .env
npm install
npm run dev
# Web UI: http://localhost:5183/template-lab/
# API:    http://127.0.0.1:6183/healthz
```

Run checks:

```bash
npm run typecheck
npm test
npm run build
```
