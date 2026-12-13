# Security review and deployment readiness

## Scope
This review covers the AVL Tree Interactive Lab frontend in this repository. It is a client-side React/Vite application with no API server or authentication layer.

## Changes made
- Added `.gitignore` rules for `node_modules/`, `.next/`, `dist/`, `build/`, `.vercel/`, `.DS_Store`, `.env`, and `.env.*`, while allowing `.env.example`. Also ignores the local npm cache, TypeScript build info, and npm debug logs.
- Added `vercel.json` with a restrictive Content Security Policy, HSTS, MIME sniffing protection, referrer and permissions policies, clickjacking protection, and cache rules for the app shell and hashed assets.
- Disabled production source maps and removed `console` and `debugger` statements from production builds.
- Added bounded, safe-integer validation to tree inputs and capped sequence input/tree size to limit accidental or abusive resource use.
- Updated generated C++ key types to `long long` so generated code represents the full accepted JavaScript safe-integer range.
- Updated Vitest to a version with a clean current dependency audit.

## Verification
- `npm test`: 14 tests passed across 2 files.
- `npm run lint`: passed.
- `npm run build`: passed; generated JS/CSS bundle and no source maps.
- `npm audit` and `npm audit --omit=dev`: both report 0 vulnerabilities.
- Static source scan: no `dangerouslySetInnerHTML`, direct HTML injection, dynamic eval/function construction, browser storage/cookie use, debug logging, or common private-key/cloud-key patterns found in the reviewed source/config files.
- `vercel.json` parses as valid JSON; required ignore patterns are present.

## Deployment notes
The Vercel headers are configured in `vercel.json`, but only take effect after deployment. This review did not publish the app or verify headers over a live HTTPS response. After deployment, inspect the response headers on the site and confirm Monaco Editor works under the deployed CSP. No environment variables are currently used by the reviewed frontend; keep real secrets out of Vite client variables because client-side values are visible to visitors.
