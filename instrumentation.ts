// Exclude weak finite-field DHE so airbnbnew.cybersoft.edu.vn negotiates ECDHE at SECLEVEL=2.
const SAFE_ECDHE_CIPHERS = [
  "TLS_AES_256_GCM_SHA384",
  "TLS_CHACHA20_POLY1305_SHA256",
  "TLS_AES_128_GCM_SHA256",
  "ECDHE-ECDSA-AES128-GCM-SHA256",
  "ECDHE-RSA-AES128-GCM-SHA256",
  "ECDHE-ECDSA-AES256-GCM-SHA384",
  "ECDHE-RSA-AES256-GCM-SHA384",
  "ECDHE-ECDSA-CHACHA20-POLY1305",
  "ECDHE-RSA-CHACHA20-POLY1305",
  "ECDHE-RSA-AES256-SHA384",
  "ECDHE-RSA-AES128-SHA256",
  "!DHE",
  "!kDHE",
].join(":");

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const tls = await import("node:tls");
    tls.default.DEFAULT_CIPHERS = SAFE_ECDHE_CIPHERS;
  }
}
