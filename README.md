# z.ai Next Reset Time Viewer

A lightweight Chrome extension (Manifest V3) that displays your z.ai coding plan's next reset time right beside the Refresh button on the usage dashboard.

## Features

- ⏰ **Real-time reset countdown** – Shows the exact time your coding plan tokens will reset
- 🔍 **Zero configuration** – No setup, permissions, or API keys required
- ⚡ **Lightweight** – Tiny footprint, no service workers or popups
- 🔒 **Secure** – Intercepts your existing API calls; no external requests
- 🎨 **Non-intrusive** – Seamlessly integrates with the z.ai dashboard UI

## How It Works

The extension runs a content script in the MAIN world on your z.ai usage page. When the dashboard loads quota data, the script:

1. Intercepts the `XMLHttpRequest` to `https://api.z.ai/api/monitor/usage/quota/limit`
2. Extracts the nearest `nextResetTime` from the API response
3. Displays the formatted time next to the Refresh button

No separate API calls, no external permissions, no authentication required—it piggybacks on your existing session.

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked** and select the extension folder
5. Visit [https://z.ai/manage-apikey/coding-plan/personal/usage](https://z.ai/manage-apikey/coding-plan/personal/usage) to see it in action

## File Structure

```
ext-zai-reset-timer/
├── manifest.json          # Manifest V3 configuration
├── content.js             # Main content script (MAIN world)
├── icons/                 # Extension icons (16, 32, 48, 128px)
├── docs/
│   └── api-to-use.md      # z.ai API reference
├── README.md              # This file
└── AGENTS.md              # Internal project notes
```

## Key Technical Decisions

### Why MAIN World?

The extension uses `world: "MAIN"` in the content script to run in the same context as the page's JavaScript. This allows it to patch `XMLHttpRequest` *before* the Next.js app boots, intercepting API calls the page makes. An isolated content script cannot access the page's `XMLHttpRequest` prototype.

**Requirement:** Chrome 105+

### Why No Service Worker?

The extension has no background service worker because it doesn't need one:
- It doesn't need to persist state across page loads
- It doesn't handle badge updates or notifications
- It doesn't need to respond to extension UI events

Everything happens inline on the usage page.

### Why No Permissions?

The extension requests zero permissions because:
- It doesn't make external API calls
- It doesn't modify other sites
- It relies on the page's existing authentication
- The z.ai API endpoint doesn't require CORS or special headers

## Configuration

There is no configuration. The extension automatically detects:
- The Refresh button by aria-label, data attributes, or text content
- The nearest `nextResetTime` from all limits (TIME_LIMIT and TOKENS_LIMIT)
- The page readiness and injects the UI at the optimal time

## Development

### Debug Mode

Edit `content.js` and set `DEBUG = true` to log interception events to the browser console.

### Testing Locally

1. Make changes to `content.js` or `manifest.json`
2. Go to `chrome://extensions/`
3. Click the refresh icon for this extension
4. Refresh the z.ai usage page

### Code Style

- Commit messages: short imperative, lowercase, no period (e.g., "add reset timer display")
- Use `chrome.*` APIs only; no MV2 patterns or speculative dependencies

## API Reference

The extension monitors this endpoint:

**URL:** `https://api.z.ai/api/monitor/usage/quota/limit`

**Response structure:** See [`docs/api-to-use.md`](docs/api-to-use.md)

The response contains a `limits` array with objects that include:
- `type` – `"TIME_LIMIT"` or `"TOKENS_LIMIT"`
- `nextResetTime` – Unix timestamp (milliseconds) of the next reset

The extension finds the minimum `nextResetTime` across all limits and displays it.

## Display Format

The reset time is shown in your system locale:

```
🕐 Jul 21, 2:45 PM
```

The format is: `MMM DD, h:MM AP` (e.g., "Jul 21, 2:45 PM")

## Browser Support

- Chrome 105+ (due to `world: "MAIN"` requirement)
- Chromium-based browsers (Edge, Brave, Opera) should work but are untested

## License

No license specified. Feel free to use, modify, or distribute as needed.

## Contributing

Found a bug? Have a feature idea? Open an issue or submit a pull request on GitHub.

---

Built with ❤️ for z.ai users.
