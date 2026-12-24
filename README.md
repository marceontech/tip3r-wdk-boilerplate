<img width="2048" height="2048" alt="tip3r-icon jpg" src="https://github.com/user-attachments/assets/0cfbe1f3-6e2c-4c46-a34c-5c027d089f5e" />


<p align="center">
  <!-- Drag and drop your Tip3r icon image right here in GitHub's editor, and it will auto-generate a working link -->
</p>

<h1 align="center">Tip3r — Tether WDK Testnet Tipping</h1>

<p align="center">
  <strong>Minimal, open-source Chrome Extension (Manifest V3) boilerplate powered by Tether WDK for sending and receiving USDT tips across EVM testnets.</strong>
</p>

<p align="center">
  <strong>Network:</strong> Testnet Only &nbsp;|&nbsp;
  <strong>Manifest:</strong> V3 &nbsp;|&nbsp;
  <strong>SDK:</strong> Tether WDK &nbsp;|&nbsp;
  <strong>License:</strong> MIT
</p>

Tip3r is a ready-to-use Google Chrome Extension (Manifest V3) powered by **Vite**, **TypeScript**, `@tetherto/wdk`, and `@tetherto/wdk-wallet-evm`. It allows users to send and receive **USDT tips** between friends or to restaurant and shop employees across multiple EVM testnet networks using a single, unified self-custodial interface.

> **TESTNET ONLY — No Real Money:** Tip3r is strictly for testnet networks and developer education. It ships with a demo-only BIP-39 seed phrase strictly for local testing—never use demo seed phrases with real funds.

---

## Tech Stack

| Layer / Functionality | Technology | Purpose |
| :--- | :--- | :--- |
| **Core Wallet SDK** | [`@tetherto/wdk`](https://docs.wdk.tether.io/) | Central self-custodial orchestrator for BIP-39 seed management and unified multi-chain accounts. |
| **EVM Chain Module** | [`@tetherto/wdk-wallet-evm`](https://docs.wdk.tether.io/) | Connects the WDK core to Ethereum-compatible testnets to fetch balances and send/quote USDT transfers. |
| **Browser Runtime** | Chrome Extension Manifest V3 | Runs Tip3r as a lightweight, CSP-compliant popup extension in Chromium-based browsers. |
| **Build Tool & Language** | Vite + TypeScript | Type-checks and compiles modern TypeScript into static Chrome-ready assets in `dist/`. |
| **UI** | HTML5 + CSS3 | Minimal popup interface with network selection, live balance display, and tip transfer feedback. |

---

## Supported EVM Testnets & USDT Contracts (10 Networks)

| Network | Chain ID | Gas Token | Verified Testnet USDT Contract | Decimals |
| :--- | :--- | :--- | :--- | :--- |
| **Ethereum Sepolia** | `11155111` | ETH | `0x7169D38820dfd117C3FA1f22a697dBA58d90BA06` | 6 |
| **Arbitrum Sepolia** | `421614` | ETH | `0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d` | 6 |
| **Polygon Amoy** | `80002` | POL | `0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582` | 6 |
| **Optimism Sepolia** | `11155420` | ETH | `0x5fd84259d66Cd46123540766Be93DFE6D43130D7` | 6 |
| **Base Sepolia** | `84532` | ETH | `0x036CbD53842c5426634e7929541eC2318f3dCF7e` | 6 |
| **Avalanche Fuji** | `43113` | AVAX | `0x5425890298aed601595a70AB815c96711a31Bc65` | 6 |
| **BNB Smart Chain Testnet** | `97` | tBNB | `0x337610d27c682E347C9cD60BD4b3b107C9d34dDd` | 18 |
| **Linea Sepolia** | `59141` | ETH | `0x176211869cA2b568f2A7D4EE941E073a821EE1ff` | 6 |
| **Monad Testnet** | `10143` | MON | `0x370c9439A80Acb62Aa833E0b919aa286f53275D5` | 6 |
| **Unichain Sepolia** | `1301` | ETH | `0xA61207335DbdD20de3518f893a34A42c6A429ce3` | 6 |

*(Note: Verify contract addresses against your active testnet faucet before sending test transfers, as testnet deployments occasionally update. Transfers also require a small amount of the network's native gas token—ETH, POL, AVAX, or tBNB—to pay gas fees.)*

---

## Features

* **Self-Custodial Wallet Initialization:** Derives an EVM wallet address directly in the browser using `@tetherto/wdk`.
* **Multi-Testnet Switching:** Switch seamlessly across 10 EVM testnets using the same WDK API.
* **Live Balance Display:** Reads native gas and USDT testnet balances directly from the selected network's RPC.
* **Dry-Run Tip Fee Quoting & Transfers:** Estimate gas fees (`quoteSendTransaction`) before signing or broadcasting any USDT tip.
* **Block Explorer Links:** View and verify broadcast transactions on the corresponding testnet explorer.
* **Seed Phrase Support:** Demo-only BIP-39 testnet phrase preloaded for instant testing, with support for custom testnet phrases in memory.
* **Strict Chrome MV3 CSP Compliance:** Built to run cleanly inside Chrome Extension Manifest V3 without triggering content security policy violations.

---

## Project Structure

```text
tip3r-wdk-boilerplate/
├── dist/                 # Compiled Chrome extension ready to load unpacked
├── public/
│   ├── manifest.json     # Chrome extension metadata & permissions (Manifest V3)
│   └── tip3r-icon.jpg    # Tip3r extension logo
├── src/
│   ├── wdk.ts            # Core Tether WDK integration (multi-testnet + fee quoting)
│   └── popup.ts          # Connects UI buttons and inputs to wdk.ts
├── index.html            # Tip3r popup interface
├── package.json          # Project dependencies & build scripts
├── tsconfig.json         # TypeScript configuration
├── vite.config.ts        # Vite bundler configuration
└── .gitignore            # Excludes node_modules and .env
```

---
<img width="1709" height="968" alt="capture-20261224-002758" src="https://github.com/user-attachments/assets/31d97802-d6eb-414a-88ff-c5a10f478683" />


---

## Install & Build

### Prerequisites
* **Node.js** (v18 or later)
* **npm**
* **Google Chrome** (or any Chromium-based browser)

```bash
git clone https://github.com/marceontech/tip3r-wdk-boilerplate.git
cd tip3r-wdk-boilerplate
npm install
```

To type-check and build the extension:
```bash
npm run build
```

---

## Load in Chrome (`chrome://extensions`)

1. Open Google Chrome and navigate to `chrome://extensions`.
2. Toggle **Developer mode** ON in the top-right corner.
3. Click **Load unpacked**.
4. Select the `dist/` folder inside this project.
5. Click the **Tip3r** icon in your toolbar to open the popup.

---
<img width="1709" height="968" alt="capture-20261224-004627" src="https://github.com/user-attachments/assets/a193fe34-82e7-406d-bdb7-7ecaf7981455" />

---

## Chrome MV3 CSP & WDK Notes

* **Content Security Policy (CSP):** Chrome Manifest V3 enforces strict CSP rules that block inline scripts and `eval`. Tip3r bundles all WDK and TypeScript code into static ES modules via Vite so it loads cleanly without CSP errors.
* **RPC Rate Limits:** Public testnet RPCs are included out of the box for zero-config testing. If you run into rate limits during heavy testing, swap the RPC URLs in `src/wdk.ts` with dedicated endpoints (e.g., Alchemy or Infura).
* **Memory Cleanup:** Always call `wdk.dispose()` when tearing down wallet instances in production extensions to clear sensitive key material from memory.

---

## Contributing

Contributions, issues, and feature requests are welcome! Feel free to fork this repository, add new WDK chain modules (such as Solana, TON, or TRON), and open a pull request. This boilerplate has been created only for educational purpose to show how the Tether WDK can me integrated into different apps and use cases. The WDK still has lots of more functionalities to explore.

## License

This project is open source and available under the [MIT License](LICENSE).
