# Sovereign Sign In

Claim-based identity sharing demo for the Clerk hackathon. Apps request individual claims; users approve a specific subset and the partner page verifies that only the approved data ships inside a short-lived token.

## Quick start

- Use Node 18 or 20.
- `cp .env.example .env.local`
- `npm install`

### SAFE MODE demo

1. Keep `VITE_SAFE_MODE=1` and `VITE_JWT_SECRET=change_me_for_demo_only` in `.env.local`.
2. Run `npm run dev` and open http://127.0.0.1:5175.
3. Approve the organization claim on `/`.
4. Switch to `/partner` -> **Request consent grant** -> see only `organization` in the payload plus a verified token.
5. Click **Deny all** on the dashboard -> toast reads 'Data leak blocked' -> partner page shows 'No grant for this app'.
6. Confirm the single-line audit entry under the dashboard cards.

### Clerk path

1. Remove `VITE_SAFE_MODE` from `.env.local`.
2. Set `VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxx` to your Clerk key.
3. Restart `npm run dev` and sign in with Clerk before walking through the same consent flow.

### Stability guardrails

- Guarded root renders a friendly prompt if the Clerk key is missing.
- ErrorBoundary keeps the tab responsive after runtime crashes.
- Vite server is pinned to `127.0.0.1:5175` with the overlay disabled so the demo stays stable.
