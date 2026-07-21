# AGENTS.md

## Project

Chrome Extension (Manifest V3) that displays the next upcoming coding plan time from z.ai.

## Structure

- `manifest.json` — extension root, `manifest_version: 3`
- `content.js` — MAIN world content script that patches `XMLHttpRequest` to intercept the API response and injects the next reset time beside the page's Refresh button
- `icons/` — extension icons
- `docs/api-to-use.md` — API reference

## Key Decisions

- **No service worker, no popup, no permissions** — uses a `world: "MAIN"` content script (`manifest.json:11`) that runs at `document_start` to monkey-patch `XMLHttpRequest` before the Next.js app boots. The page handles auth; the script just intercepts the API response body.
- **No separate API call** — intercepts the page's own request to `https://api.z.ai/api/monitor/usage/quota/limit`
- **Displays**: absolute time of the nearest `nextResetTime` (epoch ms) next to the Refresh button
- **`world: "MAIN"`** is required to patch the page's `XMLHttpRequest` (content script isolated world can't). Chrome 105+.
- The z.ai page uses **XMLHttpRequest** (not `fetch`) for this API call

## API

- `docs/api-to-use.md` — source of truth
- Endpoint: `https://api.z.ai/api/monitor/usage/quota/limit`
- Fields: `nextResetTime` in `TIME_LIMIT` / `TOKENS_LIMIT` types
- No auth required by the endpoint (auth cookies come from the page session)

## Style

- `chrome.*` API only
- No MV2 patterns
- No speculative dependencies

## Conventions

- Commit messages: short imperative, lowercase, no period
