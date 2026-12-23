# Tip3r — Tether WDK Testnet Tipping

Tip3r is a ready-to-run **Google Chrome Extension (Manifest V3)** powered by **Vite**, **TypeScript**, **`@tetherto/wdk`**, and **`@tetherto/wdk-wallet-evm`**, styled in a gold gradient theme with custom marketplace-ready extension icons.

> **⚠️ TESTNET ONLY — No Real Money**  
> On first launch, Tip3r generates and saves a **unique local random 12-word BIP-39 testnet wallet** in `chrome.storage.local` (instead of a publicly known mnemonic whose funds get instantly drained by sweeper bots). You can also optionally enter a custom **testnet** seed phrase inside the popup (memory-only, never persisted). **Never** use real funds or mainnet seed phrases.

---

## Supported EVM Testnets & USDT Contracts (10 Networks)

| Network | Chain ID | Gas Token | Verified Testnet USDT Contract | Decimals |
| --- | --- | --- | --- | --- |
| Ethereum Sepolia | `11155111` | `ETH` | `0x7169D38820dfd117C3FA1f22a697dBA58d90BA06` | `6` |
| Monad Testnet | `10143` | `MON` | *None in official `monad-xyz/token-list` (configurable in `src/wdk.ts`)* | `6` |
| Arbitrum Sepolia | `421614` | `ETH` | `0xB9467B24117FD79D56F396ADC3cCDB695D905ae4` | `6` |
| Polygon Amoy | `80002` | `POL` | `0xdb643a4Bdd963E2196e6BAcb61b95a7333c34825` | `6` |
| Base Sepolia | `84532` | `ETH` | `0x2203cBb29D4bA9A8aE48A3fdE90591E8572Bc09a` | `6` |
| OP Sepolia | `11155420` | `ETH` | `0xB9467B24117FD79D56F396ADC3cCDB695D905ae4` | `6` |
| Avalanche Fuji | `43113` | `AVAX` | `0x02823f9B469960Bb3b1de0B3746D4b95B7E35543` | `6` |
| BNB Smart Chain Testnet | `97` | `tBNB` | `0x337610d27c682E347C9cD60BD4b3b107C9d34dDd` | `18` |
| Linea Sepolia | `59141` | `ETH` | `0x77E09640B5D0F99062459e3Eaa19b73Ed6865FF1` | `18` |
| Unichain Sepolia | `1301` | `ETH` | `0xEd64A15A6223588794A976d344990001a065F3f1` | `18` |

> **Note:** Balances and tips are always in **USDT** (`getTokenBalance`, `quoteTransfer`, `transfer`). Remember that ERC-20 transfers still require a small amount of the network's native token (`ETH`, `POL`, `AVAX`, `tBNB`, `MON`) to pay gas fees.

---

## Features

- **10 EVM testnets** including **Monad Testnet**
- **Connect** button to initialize `@tetherto/wdk` + `@tetherto/wdk-wallet-evm` and derive BIP-44 account `0`
- **Live Balance Display** fetched from the connected testnet RPC (with **Refresh** button)
- **Receive** button to copy the connected wallet address to the clipboard
- **Tip** button that reveals the receiver wallet address input, amount input, **Quote Fee** (dry-run), and **Send Tip** (broadcast testnet transfer with block explorer link)
- **Gold Gradient UI** and Chrome extension icons (`16`, `32`, `48`, `128`) declared in `manifest.json`
- **Strict Chrome MV3 CSP Compliant** — pure-JS `sodium-universal` shim (`src/sodium-shim.ts`) avoids WebAssembly compilation errors under `script-src 'self'`

---

## Project Structure

```text
Tip3r/
├── public/
│   ├── manifest.json          # MV3 manifest, icons & strict CSP
│   └── icons/
│       ├── icon16.png
│       ├── icon32.png
│       ├── icon48.png
│       └── icon128.png
├── src/
│   ├── wdk.ts                 # 10 testnet configs, WDK init, quote & send helpers
│   ├── popup.ts               # UI event wiring, balance, Receive & Tip flows
│   └── sodium-shim.ts         # Pure-JS sodium_memzero shim (no WASM for MV3 CSP)
├── index.html                 # 360px gold-gradient extension popup UI
├── vite.config.ts             # Aliases sodium-universal -> src/sodium-shim.ts
├── package.json               # Dependencies and Vite build scripts
├── tsconfig.json              # Strict Vite + TypeScript configuration
├── .gitignore                 # Ignores node_modules, dist, and .env
└── README.md                  # Documentation
```

---

## Install & Build

```bash
npm install
npm run build
```

Type-check only:

```bash
npm run typecheck
```

---

## Load in Chrome (`chrome://extensions`)

1. Open Google Chrome and navigate to `chrome://extensions`.
2. Toggle **Developer mode** ON (top-right corner).
3. Click **Load unpacked** (or click the **Reload** icon if Tip3r is already loaded).
4. Select the **`dist/`** folder inside this project.
5. Click the **Tip3r** icon in your toolbar to open the popup.

---

## Chrome MV3 CSP & WDK Notes

- **`buffer`**: Polyfilled onto `globalThis.Buffer` in `src/wdk.ts` because `bip39` and `@tetherto/wdk-wallet-evm` call `Buffer.from(...)`.
- **`src/sodium-shim.ts`**: `@tetherto/wdk-wallet-evm` only uses `sodium_memzero` from `sodium-universal`. Aliasing it to a pure-JS shim prevents `sodium-javascript`'s transitive WASM dependencies from triggering Chrome MV3's `CompileError: WebAssembly.Module() violates CSP "script-src 'self'"`.
- **Public RPCs**: Default RPC URLs use public community endpoints (`publicnode.com` and `testnet-rpc.monad.xyz`). Replace them in `src/wdk.ts` with dedicated API keys if you encounter rate limits.
