# CryptoTracker — Real-Time Crypto Listings

A premium, dark-themed crypto tracking platform featuring live price streaming, coin listings, and subscriber management.

## Install and Run

```bash
npm install
npm run dev
```

The app runs on `http://localhost:5173` and connects to the backend on port 8080.

## Environment Variables

| Variable | Purpose | Default | Production |
|---|---|---|---|
| `VITE_API_BASE_URL` | HTTP backend base URL | `http://localhost:8080` | `https://api.yourdomain.com` |
| `VITE_WS_URL` | WebSocket base URL | `ws://localhost:8080` | `wss://api.yourdomain.com` |

Both are defined in `.env.example`. Copy to `.env`:

```bash
cp .env.example .env
```

## Font Choice

Display font: **Geist Mono** — chosen for its precise, technical appearance that complements the terminal-inspired Bloomberg-style aesthetic. All price and metric displays use tabular-numeral variants. Headings use the same monospace family for visual consistency — the entire application reads as a single instrument panel.

Fallback chain: `'Geist Mono', 'JetBrains Mono', 'SF Mono', 'Fira Code', 'Cascadia Code', monospace`

## Refresh Token Storage Decision

The refresh token is stored in `localStorage` under the key `refreshToken`. The backend does not set `httpOnly` cookies — it accepts `{ refreshToken }` in the request body via `POST /api/auth/refresh`. Since the backend contract requires the client to send the refresh token as a JSON payload, `localStorage` is the correct storage mechanism for this architecture.

The **access token** lives only in memory (Zustand store) and does not survive page reload. This is intentional — a compromised access token is limited to its short lifetime.

## World Screen Performance Approach

- Listings are stored in a `useRef<Map>` — updates target individual entries by `listingId`
- Individual `ListingCard` components use `React.memo` with custom comparison
- Price data is held in a Zustand-style `usePriceMap` hook — updating one listing does not re-render other cards or the parent list
- The listing order array is set on mount and only changes when the user changes sort — SSE events never rearrange the list
- Benchmark target: 500 listings, 2 events/second, ≥55fps

## Token Rotation

The backend rotates **both** tokens on every call to `POST /api/auth/refresh`. The response returns a full `AuthResponse` including a new `accessToken` and a new `refreshToken`. The frontend must save the new `refreshToken` to `localStorage` on every successful refresh.

## WebSocket Reconnect Sequence

When the WebSocket connection drops on the subscriber dashboard:
1. Silently call `POST /api/auth/refresh` with the stored refresh token
2. If refresh succeeds: save the new refreshToken to localStorage, update in-memory access token, re-fetch `GET /api/subscriptions/mine`, open WebSocket with new token
3. If refresh fails: clear auth state, show session-expired toast, redirect to login

The access token must be refreshed before reconnecting because the WebSocket URL carries the token as a query parameter: `ws://host/ws/dashboard/{userId}?token={accessToken}`. If the old token is expired, the connection will be rejected.

## Tab Visibility Behavior

When the browser tab goes to `document.hidden`:
- SSE (World Screen) and WebSocket (Subscriber Dashboard) pause their reconnection timers
- No retries are burned while the tab is backgrounded
- When the tab returns to foreground:
  - If the connection is closed/stale, immediately attempt reconnect (skip next backoff delay)
  - Reset backoff counter to zero

## Known Limitations

- **WebSocket subscription filter is a snapshot at connection time** — new subscriptions created while the WebSocket is open require a reconnect to receive updates for them.
- **Subscriber counts on the world screen are static** — taken from the REST snapshot response. They are not updated via SSE.
- **The Pro pricing tier is a placeholder** — marked as "Coming Soon" with no backend implementation.
- **Price flash animation debounce** — uses a per-listing 150ms debounce ref. In rare burst scenarios, only the final value in the window triggers the flash.

## Backend Contract Assumptions

- The backend exposes `GET /api/listings`, `GET /api/listings/mine`, `GET /api/listings/{id}`, `POST /api/listings`, `PUT /api/listings/{id}`, `DELETE /api/listings/{id}`
- `GET /api/coins` returns a list of `{ symbol: string, name: string }`
- `POST /api/auth/register` and `POST /api/auth/login` return `{ accessToken, refreshToken, userId, role }`
- `POST /api/auth/refresh` accepts `{ refreshToken }` and returns `{ accessToken, userId, role }`
- `POST /api/auth/logout` accepts `{ refreshToken }`
- `POST /api/subscriptions/{listingId}` subscribes, `DELETE /api/subscriptions/{listingId}` unsubscribes
- `GET /api/subscriptions/mine` returns subscribed listings with joined listing data
- `POST /api/payments/create-session` accepts `{ listingId }` and returns `{ sessionId, checkoutUrl }`
- `GET /stream/world` is an SSE endpoint emitting `PriceEvent` JSON objects
- `WS /ws/dashboard/{userId}?token={accessToken}` is a WebSocket endpoint emitting `PriceEvent` JSON objects
- Error responses follow `{ status, error, message, path, timestamp }` format
