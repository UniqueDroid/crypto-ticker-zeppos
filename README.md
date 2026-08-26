# Crypto Ticker

Live cryptocurrency prices on your watch. Tap refresh to pull the latest
values for the coins you configure.

## How it works
The watch sends a request over Bluetooth to the **Side Service** (companion
program in the phone app), which fetches prices from the public CoinGecko API
(no API key needed) and returns a trimmed list.

## Build & install
Requires Node ≥ 14 and the Zeus CLI (`npm i -g @zeppos/zeus-cli`).

```
npm install
zeus build
```

Sideload `dist/*.zab` via Developer Mode, or use `zeus dev` with a connected watch.

## Configuration
Open the app's Settings page and enter:
- **coins** — comma-separated CoinGecko IDs, e.g. `bitcoin,ethereum,solana`

Prices are shown in USD with an "Updated HH:MM" timestamp.
