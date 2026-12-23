/**
 * Pure-JS browser shim for `sodium-universal`.
 * `@tetherto/wdk-wallet-evm` only imports `sodium_memzero`, and avoiding
 * `sodium-javascript`'s transitive WASM modules keeps the extension fully
 * compliant with strict Chrome MV3 CSP (`script-src 'self'`).
 */
export function sodium_memzero(buf: Uint8Array): void {
  buf.fill(0);
}

export default {
  sodium_memzero,
};
