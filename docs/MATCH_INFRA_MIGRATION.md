# Next My CV — match-infra migration preflight (2026-12-03)

## Decision and existing public URLs

- Repository: `poom-ytthpch/next_mycv`; Vercel production source: `c5bbc439b9b3fe2ca98a21dd911bff202cf3efe1`.
- Recommended final hosting: isolated `tenant-next-mycv` namespace on `match-infra`, with GitOps-managed deployment, service, NGINX ingress and cert-manager TLS.
- Canonical host: `www.poom-ytthpch.me`; redirect `poom-ytthpch.me` to the canonical host, preserving `/YutthapichaiCV.pdf`, `/admin` and `/api/*` semantics.
- **`poom-ytthpch.vercel.app` cannot point its DNS directly to match-infra.** Vercel controls `vercel.app`; a redirect/rewrite would still require a working Vercel project. At preflight the URL returned HTTP 402.
- External DNS for `poom-ytthpch.me` and `www` currently resolves to `163.44.197.147` and public HTTPS times out. Registry lists `ns1.expired-bkk1.cloud.z.com` / `ns2.expired-bkk1.cloud.z.com` nameservers; registrar/DNS service needs recovery or verification. The registry renewal/expiration details do not prove the registration itself is expired.

## Persistent user data and auth

- The current app uses **private Vercel Blob** for `portfolio/content.json` and `portfolio/assets/{uuid}.{pdf|png|jpg|webp}`; the built-in bundled projects and resume are only fallback content.
- The API endpoints `/api/admin/portfolio`, `/api/resume`, `/api/media/[name]` must preserve their existing contracts after migration.
- Never copy `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `BLOB_READ_WRITE_TOKEN` into Git, Docker build args, container layers, shell logs, or browser variables.
- In phase 1, keep the Vercel Blob store and configure runtime-only Kubernetes Secrets through an authorized secret-management process. Verify **read-only** current portfolio manifest and resume/media before attempting any publish/upload test, and back up the manifest and all referenced objects.
- In phase 2 (optional), add a compatible MinIO-backed storage adapter and migrate referenced objects with checksum/ETag verification. Do not delete existing Vercel Blob objects until successful rollback-capable validation.
- Confirm Admin login with an authorized account, upload, project publish, resume download, media rendering, cache behavior, and asset URL compatibility on a private/staging origin **before public DNS cutover**. Test writes against isolated staging data, not the live private store.

## Technical candidate already prepared

- `Dockerfile`: multi-stage `node:22-alpine`, unprivileged runtime user, standalone Next.js output, explicit `node --experimental-strip-types --test`, ESLint and `next build` gates.
- `.dockerignore`: excludes local `.env`, Git metadata, Next.js output and node_modules.
- `package-lock.json`: repaired via `npm audit fix --package-lock-only`; full npm audit returned **zero** findings on 2026-12-03. This candidate uses npm/package-lock as its image reproducibility source; if developers also use pnpm, regenerate and validate `pnpm-lock.yaml` before publishing an npm/pnpm release.

## Required rollout gates

1. Verify the domain registration/DNS zone at the registrar and obtain authoritative DNS write control; preserve all other records, especially mail/TXT/MX/CAA.
2. Verify private Vercel Blob store access and take an immutable backup. Provision runtime Secrets securely, test the real portfolio in isolated staging without changing live objects.
3. Build and regression-test the exact Git commit; publish an immutable `linux/amd64` image to the approved registry. No secrets in the image.
4. Add **only** `apps/next-mycv` to `sws-gitops` with dedicated namespace, service, deployment, resource limits, probes, restricted security context and an ingress/certificate for the two custom hosts.
5. Before DNS: check Argo CD `Synced/Healthy`, Pod Ready 1/1 and ingress responses via forced Host/IP; confirm Vercel Blob media/Resume and Admin isolated staging tests.
6. At the approved cutover, change the DNS authority's A/CNAME records for only `poom-ytthpch.me` and `www` to match-infra. These domains are **not currently in the shared Cloudflare DDNS zone for `matchchemical.co`**.
7. Verify both Let's Encrypt SANs, public HTTPS (no `-k`), all routes/assets and resume download; compare unaffected SWS/Backend/UAT baselines. Preserve the previous DNS target and a tested rollback image.

## Current restriction

This preflight must **not** change DNS, public ingress or production Blob data until the registrar/domain and storage parity gates above pass. Keep the original Vercel project for possible old-URL redirection; never delete it during migration.