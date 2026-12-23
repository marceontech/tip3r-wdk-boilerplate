import {
  TESTNET_CHAIN_IDS,
  TESTNET_NATIVE_SYMBOLS,
  TESTNET_NETWORKS,
  TESTNET_RPCS,
  TESTNET_USDT_ADDRESSES,
  TESTNET_USDT_DECIMALS,
  generateTestnetSeedPhrase,
  getUsdtBalance,
  initTip3rWallet,
  quoteUsdtTransfer,
  sendUsdtTransfer,
  type Tip3rNetwork,
  type Tip3rWalletSession,
} from './wdk';

const STORAGE_KEY = 'tip3r_testnet_seed_phrase_v1';

interface ChromeStorageAreaLike {
  get(keys: string[]): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

interface ChromeLike {
  storage?: {
    local?: ChromeStorageAreaLike;
  };
}

const NATIVE_DECIMALS = 18;
const EVM_ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;

const networkSelect = document.getElementById('network-select') as HTMLSelectElement;
const connectBtn = document.getElementById('connect-btn') as HTMLButtonElement;
const refreshBtn = document.getElementById('refresh-btn') as HTMLButtonElement;
const receiveBtn = document.getElementById('receive-btn') as HTMLButtonElement;
const tipToggleBtn = document.getElementById('tip-toggle-btn') as HTMLButtonElement;
const tipPanel = document.getElementById('tip-panel') as HTMLDivElement;
const seedInput = document.getElementById('seed-input') as HTMLTextAreaElement;
const connPill = document.getElementById('conn-pill') as HTMLDivElement;
const connStatus = document.getElementById('conn-status') as HTMLSpanElement;
const balanceDisplay = document.getElementById('balance-display') as HTMLDivElement;
const addressDisplay = document.getElementById('address-display') as HTMLDivElement;
const recipientInput = document.getElementById('recipient-input') as HTMLInputElement;
const amountInput = document.getElementById('amount-input') as HTMLInputElement;
const amountLabel = document.getElementById('amount-label') as HTMLSpanElement;
const quoteBtn = document.getElementById('quote-btn') as HTMLButtonElement;
const sendBtn = document.getElementById('send-btn') as HTMLButtonElement;
const outputEl = document.getElementById('output') as HTMLPreElement;
const explorerLink = document.getElementById('explorer-link') as HTMLAnchorElement;

let session: Tip3rWalletSession | null = null;
let lastUsdtBalance: bigint | null = null;

function populateNetworks(): void {
  networkSelect.textContent = '';
  for (const net of TESTNET_NETWORKS) {
    const option = document.createElement('option');
    option.value = net.id;
    option.textContent = net.usdtAddress ? `${net.name} (USDT)` : `${net.name} (no USDT)`;
    networkSelect.appendChild(option);
  }
}

function setOutput(text: string): void {
  outputEl.textContent = text;
}

function setExplorerLink(url: string | null): void {
  if (url) {
    explorerLink.href = url;
    explorerLink.hidden = false;
  } else {
    explorerLink.href = '#';
    explorerLink.hidden = true;
  }
}

function getSelectedNetwork(): Tip3rNetwork {
  return networkSelect.value as Tip3rNetwork;
}

function updateAmountLabel(network: Tip3rNetwork): void {
  const decimals = TESTNET_USDT_DECIMALS[network];
  amountLabel.textContent = TESTNET_USDT_ADDRESSES[network]
    ? `Tip Amount (USDT, ${decimals} decimals)`
    : 'Tip Amount (USDT — unavailable on this chain)';
}

async function getOrCreateLocalSeedPhrase(): Promise<string> {
  const chromeApi = (globalThis as { chrome?: ChromeLike }).chrome;
  const storage = chromeApi?.storage?.local;

  if (storage) {
    const data = await storage.get([STORAGE_KEY]);
    const existing = data[STORAGE_KEY];
    if (typeof existing === 'string' && existing.trim().length > 0) {
      return existing.trim();
    }
    const fresh = generateTestnetSeedPhrase();
    await storage.set({ [STORAGE_KEY]: fresh });
    return fresh;
  }

  const existingLocal = window.localStorage.getItem(STORAGE_KEY);
  if (existingLocal && existingLocal.trim().length > 0) {
    return existingLocal.trim();
  }
  const fresh = generateTestnetSeedPhrase();
  window.localStorage.setItem(STORAGE_KEY, fresh);
  return fresh;
}

async function getSeedPhrase(): Promise<string> {
  const custom = seedInput.value.trim().replace(/\s+/g, ' ');
  if (custom.length > 0) {
    return custom;
  }
  return getOrCreateLocalSeedPhrase();
}

function isUsingCustomSeed(): boolean {
  return seedInput.value.trim().length > 0;
}

function formatUnits(value: bigint, decimals: number, maxFractionDigits = 6): string {
  const isNegative = value < 0n;
  const abs = isNegative ? -value : value;
  const factor = 10n ** BigInt(decimals);
  const whole = abs / factor;
  const fracRaw = (abs % factor).toString().padStart(decimals, '0');
  const fracTrimmed = fracRaw.slice(0, maxFractionDigits).replace(/0+$/, '');
  const sign = isNegative ? '-' : '';
  return fracTrimmed.length > 0 ? `${sign}${whole}.${fracTrimmed}` : `${sign}${whole}`;
}

function parseUnits(input: string, decimals: number): bigint {
  const trimmed = input.trim();
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    throw new Error('Enter a valid non-negative decimal amount.');
  }

  const [wholePart, fracPart = ''] = trimmed.split('.');
  if (fracPart.length > decimals) {
    throw new Error(`Amount supports at most ${decimals} decimal places.`);
  }

  const paddedFrac = fracPart.padEnd(decimals, '0');
  return BigInt(wholePart) * 10n ** BigInt(decimals) + BigInt(paddedFrac);
}

function setConnectedState(active: boolean): void {
  connPill.classList.toggle('connected', active);
  connStatus.textContent = active ? 'Connected' : 'Offline';
  refreshBtn.disabled = !active;
  receiveBtn.disabled = !active;
  tipToggleBtn.disabled = !active;
  quoteBtn.disabled = !active;
  sendBtn.disabled = !active;
  addressDisplay.hidden = !active;
  if (!active) {
    addressDisplay.textContent = '';
    balanceDisplay.textContent = '—';
    lastUsdtBalance = null;
    tipPanel.hidden = true;
    tipToggleBtn.textContent = 'Tip';
  }
}

function disposeSession(): void {
  if (session) {
    session.wdk.dispose();
    session = null;
  }
  setConnectedState(false);
  setExplorerLink(null);
}

function formatError(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return String(err);
}

async function fetchBalance(reportToOutput = false): Promise<void> {
  if (!session) return;

  const network = session.network;
  const usdtAddress = TESTNET_USDT_ADDRESSES[network];
  const usdtDecimals = TESTNET_USDT_DECIMALS[network];

  if (!usdtAddress) {
    lastUsdtBalance = null;
    balanceDisplay.textContent = '0 USDT';
    if (reportToOutput) {
      setOutput(
        [
          `No verified USDT contract deployed on ${network}.`,
          `Address : ${session.address}`,
          `Tip     : Add a deployed ${network} USDT contract in src/wdk.ts.`,
        ].join('\n')
      );
    }
    return;
  }

  balanceDisplay.textContent = '...';
  refreshBtn.disabled = true;

  try {
    const tokenBalance = await getUsdtBalance(session.account, network);
    lastUsdtBalance = tokenBalance;
    const formatted = formatUnits(tokenBalance, usdtDecimals, 6);
    balanceDisplay.textContent = `${formatted} USDT`;

    if (reportToOutput) {
      const checkedAt = new Date().toLocaleTimeString();
      setOutput(
        [
          `USDT balance refreshed (${checkedAt})`,
          `Network : ${network} (ID ${TESTNET_CHAIN_IDS[network]})`,
          `Token   : ${usdtAddress}`,
          `Address : ${session.address}`,
          `Balance : ${formatted} USDT (${tokenBalance.toString()} base units)`,
        ].join('\n')
      );
    }
  } catch (err) {
    lastUsdtBalance = null;
    balanceDisplay.textContent = 'RPC error';
    setOutput(
      [
        `USDT balance lookup failed on ${network}:`,
        formatError(err),
        '',
        'The public testnet RPC may be rate-limited or unreachable.',
      ].join('\n')
    );
  } finally {
    refreshBtn.disabled = session === null;
  }
}

async function handleConnect(): Promise<void> {
  const network = getSelectedNetwork();
  const usdtAddress = TESTNET_USDT_ADDRESSES[network];
  const usdtDecimals = TESTNET_USDT_DECIMALS[network];
  const gasSymbol = TESTNET_NATIVE_SYMBOLS[network];
  const walletMode = isUsingCustomSeed() ? 'Custom testnet seed' : 'Local generated testnet wallet';

  disposeSession();
  updateAmountLabel(network);
  connectBtn.disabled = true;
  networkSelect.disabled = true;
  setOutput(`Connecting to ${network} (chain ${TESTNET_CHAIN_IDS[network]})...\nRPC: ${TESTNET_RPCS[network]}`);

  try {
    const seedPhrase = await getSeedPhrase();
    const nextSession = await initTip3rWallet(seedPhrase, network);
    session = nextSession;
    setConnectedState(true);
    addressDisplay.textContent = nextSession.address;

    await fetchBalance();

    const balText = !usdtAddress
      ? `N/A (no verified USDT contract on ${network})`
      : lastUsdtBalance !== null
        ? `${formatUnits(lastUsdtBalance, usdtDecimals, 6)} USDT`
        : 'unavailable (check RPC)';

    setOutput(
      [
        `Connected (TESTNET ONLY)`,
        `Mode    : ${walletMode}`,
        `Network : ${nextSession.network} (ID ${TESTNET_CHAIN_IDS[network]})`,
        `Address : ${nextSession.address}`,
        `Balance : ${balText}`,
        usdtAddress ? `USDT    : ${usdtAddress}` : `USDT    : none deployed (set in src/wdk.ts)`,
        `Gas Fee : paid in ${gasSymbol}`,
        '',
        'Use "Receive" to copy your address, or "Tip" to send USDT.',
      ].join('\n')
    );
  } catch (err) {
    disposeSession();
    setOutput(`Connection failed:\n${formatError(err)}`);
  } finally {
    connectBtn.disabled = false;
    networkSelect.disabled = false;
  }
}

async function handleReceive(): Promise<void> {
  if (!session) {
    setOutput('Connect your wallet first.');
    return;
  }

  const addr = session.address;
  let copied = false;

  try {
    await navigator.clipboard.writeText(addr);
    copied = true;
  } catch {
    // Fallback for restricted clipboard contexts
    const temp = document.createElement('textarea');
    temp.value = addr;
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.focus();
    temp.select();
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    document.body.removeChild(temp);
  }

  if (copied) {
    receiveBtn.textContent = 'Copied!';
    setTimeout(() => {
      receiveBtn.textContent = 'Receive';
    }, 1500);
    const token = TESTNET_USDT_ADDRESSES[session.network];
    setOutput(
      [
        `Wallet address copied to clipboard!`,
        `Network : ${session.network} (USDT)`,
        token ? `Token   : ${token}` : `Token   : no verified USDT on ${session.network}`,
        `Address : ${addr}`,
      ].join('\n')
    );
  } else {
    setOutput(`Copy manually from above:\n${addr}`);
  }
}

function handleToggleTip(): void {
  if (!session) return;
  const opening = tipPanel.hidden;
  tipPanel.hidden = !opening;
  tipToggleBtn.textContent = opening ? 'Close Tip' : 'Tip';
  if (opening) {
    recipientInput.focus();
  }
}

function validateTipForm(): { to: string; amount: bigint; rawAmount: string } | null {
  if (!session) return null;

  const network = session.network;
  if (!TESTNET_USDT_ADDRESSES[network]) {
    setOutput(`No verified USDT contract is deployed on ${network}. Set one in src/wdk.ts first.`);
    return null;
  }

  const to = recipientInput.value.trim();
  if (!EVM_ADDRESS_RE.test(to)) {
    setOutput('Invalid receiver address. Paste a valid 0x-prefixed 40-hex EVM address.');
    return null;
  }

  const decimals = TESTNET_USDT_DECIMALS[network];
  const rawAmount = amountInput.value.trim();
  let amount: bigint;
  try {
    amount = parseUnits(rawAmount, decimals);
  } catch (err) {
    setOutput(formatError(err));
    return null;
  }

  if (amount <= 0n) {
    setOutput('Tip amount must be greater than 0 USDT.');
    return null;
  }

  return { to, amount, rawAmount };
}

async function handleQuote(): Promise<void> {
  if (!session) {
    setOutput('Connect your wallet first.');
    return;
  }

  const parsed = validateTipForm();
  if (!parsed) return;

  const gasSymbol = TESTNET_NATIVE_SYMBOLS[session.network];
  setExplorerLink(null);
  quoteBtn.disabled = true;
  sendBtn.disabled = true;
  setOutput(`Estimating gas for ${parsed.rawAmount} USDT on ${session.network}...`);

  try {
    const quote = await quoteUsdtTransfer(session.account, session.network, parsed.to, parsed.amount);
    const feeFormatted = formatUnits(quote.feeWei, NATIVE_DECIMALS, 8);

    setOutput(
      [
        `Dry-Run USDT Quote (NOT Broadcast)`,
        `Network  : ${session.network}`,
        `From     : ${session.address}`,
        `To       : ${quote.to}`,
        `Amount   : ${parsed.rawAmount} USDT`,
        `Est. Fee : ${feeFormatted} ${gasSymbol} (${quote.feeWei.toString()} wei)`,
      ].join('\n')
    );
  } catch (err) {
    setOutput(
      [
        `USDT quote failed on ${session.network}:`,
        formatError(err),
        '',
        `Tip: Ensure ${session.address} holds USDT and testnet ${gasSymbol} for gas.`,
      ].join('\n')
    );
  } finally {
    quoteBtn.disabled = session === null;
    sendBtn.disabled = session === null;
  }
}

async function handleSend(): Promise<void> {
  if (!session) {
    setOutput('Connect your wallet first.');
    return;
  }

  const parsed = validateTipForm();
  if (!parsed) return;

  const activeSession = session;
  const gasSymbol = TESTNET_NATIVE_SYMBOLS[activeSession.network];
  setExplorerLink(null);
  quoteBtn.disabled = true;
  sendBtn.disabled = true;
  setOutput(`Sending ${parsed.rawAmount} USDT to ${parsed.to} on ${activeSession.network}...`);

  try {
    const tx = await sendUsdtTransfer(
      activeSession.account,
      activeSession.network,
      parsed.to,
      parsed.amount
    );

    setExplorerLink(tx.explorerTxUrl);
    setOutput(
      [
        `USDT Tip Sent!`,
        `Network : ${activeSession.network}`,
        `To      : ${tx.to}`,
        `Amount  : ${parsed.rawAmount} USDT`,
        `Max Fee : ${formatUnits(tx.feeWei, NATIVE_DECIMALS, 8)} ${gasSymbol}`,
        `Tx Hash : ${tx.hash}`,
      ].join('\n')
    );

    await fetchBalance();
  } catch (err) {
    setOutput(
      [
        `USDT transfer failed on ${activeSession.network}:`,
        formatError(err),
        '',
        `Ensure your wallet has enough USDT plus testnet ${gasSymbol} for gas.`,
      ].join('\n')
    );
  } finally {
    quoteBtn.disabled = session === null;
    sendBtn.disabled = session === null;
  }
}

populateNetworks();
updateAmountLabel(getSelectedNetwork());

connectBtn.addEventListener('click', () => {
  void handleConnect();
});

refreshBtn.addEventListener('click', () => {
  void fetchBalance(true);
});

receiveBtn.addEventListener('click', () => {
  void handleReceive();
});

tipToggleBtn.addEventListener('click', () => {
  handleToggleTip();
});

quoteBtn.addEventListener('click', () => {
  void handleQuote();
});

sendBtn.addEventListener('click', () => {
  void handleSend();
});

networkSelect.addEventListener('change', () => {
  const network = getSelectedNetwork();
  updateAmountLabel(network);
  if (session && session.network !== network) {
    void handleConnect();
  } else {
    setOutput(`Selected ${network}. Click "Connect" to derive your WDK testnet wallet.`);
  }
});

window.addEventListener('unload', () => {
  disposeSession();
});
