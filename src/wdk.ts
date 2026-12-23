import { Buffer } from 'buffer';
import WDK, { type WdkAccount } from '@tetherto/wdk';
import WalletManagerEvm from '@tetherto/wdk-wallet-evm';

// Polyfill Node's global Buffer for browser/extension contexts (required by bip39 & @tetherto/wdk-wallet-evm).
if (typeof globalThis.Buffer === 'undefined') {
  globalThis.Buffer = Buffer;
}

export type Tip3rNetwork =
  | 'sepolia'
  | 'monad-testnet'
  | 'arbitrum-sepolia'
  | 'polygon-amoy'
  | 'base-sepolia'
  | 'optimism-sepolia'
  | 'avalanche-fuji'
  | 'bsc-testnet'
  | 'linea-sepolia'
  | 'unichain-sepolia';

export interface TestnetConfig {
  id: Tip3rNetwork;
  name: string;
  chainId: number;
  symbol: string;
  rpcUrl: string;
  explorerUrl: string;
  /** Verified ERC-20 USDT testnet contract address, or null if none is deployed. */
  usdtAddress: string | null;
  /** Token decimals reported by the contract's `decimals()` on-chain. */
  usdtDecimals: number;
}

/**
 * Top 10 EVM testnet networks (TESTNET ONLY — no mainnet RPCs).
 * Each non-null `usdtAddress` and `usdtDecimals` was verified on-chain via RPC.
 */
export const TESTNET_NETWORKS: TestnetConfig[] = [
  {
    id: 'sepolia',
    name: 'Ethereum Sepolia',
    chainId: 11155111,
    symbol: 'ETH',
    rpcUrl: 'https://ethereum-sepolia-rpc.publicnode.com',
    explorerUrl: 'https://sepolia.etherscan.io',
    usdtAddress: '0x7169D38820dfd117C3FA1f22a697dBA58d90BA06',
    usdtDecimals: 6,
  },
  {
    id: 'monad-testnet',
    name: 'Monad Testnet',
    chainId: 10143,
    symbol: 'MON',
    rpcUrl: 'https://testnet-rpc.monad.xyz',
    explorerUrl: 'https://testnet.monadexplorer.com',
    // No canonical USDT contract exists in official monad-xyz/token-list after testnet reset.
    // Set your deployed Monad Testnet USDT contract address here if you have one.
    usdtAddress: null,
    usdtDecimals: 6,
  },
  {
    id: 'arbitrum-sepolia',
    name: 'Arbitrum Sepolia',
    chainId: 421614,
    symbol: 'ETH',
    rpcUrl: 'https://arbitrum-sepolia-rpc.publicnode.com',
    explorerUrl: 'https://sepolia.arbiscan.io',
    usdtAddress: '0xB9467B24117FD79D56F396ADC3cCDB695D905ae4',
    usdtDecimals: 6,
  },
  {
    id: 'polygon-amoy',
    name: 'Polygon Amoy',
    chainId: 80002,
    symbol: 'POL',
    rpcUrl: 'https://polygon-amoy-bor-rpc.publicnode.com',
    explorerUrl: 'https://amoy.polygonscan.com',
    usdtAddress: '0xdb643a4Bdd963E2196e6BAcb61b95a7333c34825',
    usdtDecimals: 6,
  },
  {
    id: 'base-sepolia',
    name: 'Base Sepolia',
    chainId: 84532,
    symbol: 'ETH',
    rpcUrl: 'https://base-sepolia-rpc.publicnode.com',
    explorerUrl: 'https://sepolia.basescan.org',
    usdtAddress: '0x2203cBb29D4bA9A8aE48A3fdE90591E8572Bc09a',
    usdtDecimals: 6,
  },
  {
    id: 'optimism-sepolia',
    name: 'OP Sepolia',
    chainId: 11155420,
    symbol: 'ETH',
    rpcUrl: 'https://optimism-sepolia-rpc.publicnode.com',
    explorerUrl: 'https://sepolia-optimism.etherscan.io',
    usdtAddress: '0xB9467B24117FD79D56F396ADC3cCDB695D905ae4',
    usdtDecimals: 6,
  },
  {
    id: 'avalanche-fuji',
    name: 'Avalanche Fuji',
    chainId: 43113,
    symbol: 'AVAX',
    rpcUrl: 'https://avalanche-fuji-c-chain-rpc.publicnode.com',
    explorerUrl: 'https://testnet.snowtrace.io',
    usdtAddress: '0x02823f9B469960Bb3b1de0B3746D4b95B7E35543',
    usdtDecimals: 6,
  },
  {
    id: 'bsc-testnet',
    name: 'BNB Smart Chain Testnet',
    chainId: 97,
    symbol: 'tBNB',
    rpcUrl: 'https://bsc-testnet-rpc.publicnode.com',
    explorerUrl: 'https://testnet.bscscan.com',
    usdtAddress: '0x337610d27c682E347C9cD60BD4b3b107C9d34dDd',
    usdtDecimals: 18,
  },
  {
    id: 'linea-sepolia',
    name: 'Linea Sepolia',
    chainId: 59141,
    symbol: 'ETH',
    rpcUrl: 'https://linea-sepolia-rpc.publicnode.com',
    explorerUrl: 'https://sepolia.lineascan.build',
    usdtAddress: '0x77E09640B5D0F99062459e3Eaa19b73Ed6865FF1',
    usdtDecimals: 18,
  },
  {
    id: 'unichain-sepolia',
    name: 'Unichain Sepolia',
    chainId: 1301,
    symbol: 'ETH',
    rpcUrl: 'https://unichain-sepolia-rpc.publicnode.com',
    explorerUrl: 'https://sepolia.uniscan.xyz',
    usdtAddress: '0xEd64A15A6223588794A976d344990001a065F3f1',
    usdtDecimals: 18,
  },
];

export const TESTNET_RPCS: Record<Tip3rNetwork, string> = Object.fromEntries(
  TESTNET_NETWORKS.map((n) => [n.id, n.rpcUrl])
) as Record<Tip3rNetwork, string>;

export const TESTNET_CHAIN_IDS: Record<Tip3rNetwork, number> = Object.fromEntries(
  TESTNET_NETWORKS.map((n) => [n.id, n.chainId])
) as Record<Tip3rNetwork, number>;

export const TESTNET_NATIVE_SYMBOLS: Record<Tip3rNetwork, string> = Object.fromEntries(
  TESTNET_NETWORKS.map((n) => [n.id, n.symbol])
) as Record<Tip3rNetwork, string>;

export const TESTNET_EXPLORERS: Record<Tip3rNetwork, string> = Object.fromEntries(
  TESTNET_NETWORKS.map((n) => [n.id, n.explorerUrl])
) as Record<Tip3rNetwork, string>;

export const TESTNET_USDT_ADDRESSES: Record<Tip3rNetwork, string | null> = Object.fromEntries(
  TESTNET_NETWORKS.map((n) => [n.id, n.usdtAddress])
) as Record<Tip3rNetwork, string | null>;

export const TESTNET_USDT_DECIMALS: Record<Tip3rNetwork, number> = Object.fromEntries(
  TESTNET_NETWORKS.map((n) => [n.id, n.usdtDecimals])
) as Record<Tip3rNetwork, number>;

export interface Tip3rWalletSession {
  wdk: WDK;
  account: WdkAccount;
  address: string;
  network: Tip3rNetwork;
  rpcUrl: string;
}

export interface TipQuoteResult {
  to: string;
  amountWei: bigint;
  feeWei: bigint;
}

export interface TipSendResult extends TipQuoteResult {
  hash: string;
  explorerTxUrl: string;
}

/**
 * Generates a fresh, random 12-word BIP-39 testnet seed phrase so each
 * extension installation gets its own unique address instead of a publicly
 * swept demo mnemonic.
 */
export function generateTestnetSeedPhrase(): string {
  return WDK.getRandomSeedPhrase(12);
}

/**
 * Initializes a Tether WDK session bound to the selected EVM testnet and
 * derives BIP-44 account index 0.
 */
export async function initTip3rWallet(
  seedPhrase: string,
  network: Tip3rNetwork
): Promise<Tip3rWalletSession> {
  const rpcUrl = TESTNET_RPCS[network];
  const chainId = TESTNET_CHAIN_IDS[network];

  const wdk = new WDK(seedPhrase).registerWallet(network, WalletManagerEvm, {
    provider: rpcUrl,
    chainId,
  });

  const account = await wdk.getAccount(network, 0);
  const address = await account.getAddress();

  return {
    wdk,
    account,
    address,
    network,
    rpcUrl,
  };
}

/**
 * Dry-run fee estimation via WDK without signing or broadcasting a transaction.
 */
export async function quoteTipTransaction(
  account: WdkAccount,
  to: string,
  amountWei: bigint
): Promise<TipQuoteResult> {
  const quote = await account.quoteSendTransaction({
    to,
    value: amountWei,
  });

  return {
    to,
    amountWei,
    feeWei: quote.fee,
  };
}

/**
 * Fetches the connected account's ERC-20 USDT balance on the given testnet.
 */
export async function getUsdtBalance(
  account: WdkAccount,
  network: Tip3rNetwork
): Promise<bigint> {
  const token = TESTNET_USDT_ADDRESSES[network];
  if (!token) {
    throw new Error(`No verified USDT contract is deployed on ${network}.`);
  }
  return account.getTokenBalance(token);
}

/**
 * Dry-run fee estimation for an ERC-20 USDT transfer via WDK.
 */
export async function quoteUsdtTransfer(
  account: WdkAccount,
  network: Tip3rNetwork,
  recipient: string,
  amount: bigint
): Promise<TipQuoteResult> {
  const token = TESTNET_USDT_ADDRESSES[network];
  if (!token) {
    throw new Error(`No verified USDT contract is deployed on ${network}.`);
  }

  const quote = await account.quoteTransfer({
    token,
    recipient,
    amount,
  });

  return {
    to: recipient,
    amountWei: amount,
    feeWei: quote.fee,
  };
}

/**
 * Signs and broadcasts an ERC-20 USDT transfer on the selected testnet via WDK.
 */
export async function sendUsdtTransfer(
  account: WdkAccount,
  network: Tip3rNetwork,
  recipient: string,
  amount: bigint
): Promise<TipSendResult> {
  const token = TESTNET_USDT_ADDRESSES[network];
  if (!token) {
    throw new Error(`No verified USDT contract is deployed on ${network}.`);
  }

  const result = await account.transfer({
    token,
    recipient,
    amount,
  });

  return {
    to: recipient,
    amountWei: amount,
    feeWei: result.fee,
    hash: result.hash,
    explorerTxUrl: `${TESTNET_EXPLORERS[network]}/tx/${result.hash}`,
  };
}

/**
 * Signs and broadcasts a native testnet tip transfer via WDK.
 */
export async function sendTipTransaction(
  account: WdkAccount,
  network: Tip3rNetwork,
  to: string,
  amountWei: bigint
): Promise<TipSendResult> {
  const result = await account.sendTransaction({
    to,
    value: amountWei,
  });

  return {
    to,
    amountWei,
    feeWei: result.fee,
    hash: result.hash,
    explorerTxUrl: `${TESTNET_EXPLORERS[network]}/tx/${result.hash}`,
  };
}
