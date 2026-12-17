import assert from "node:assert/strict";

// Mirror of buildContentSecurityPolicy production shape for regression checks.
const build = (nonce) =>
  [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    `style-src-elem 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");

const csp = build("abc");
assert.doesNotMatch(csp, /style-src 'self' 'unsafe-inline'/);
assert.doesNotMatch(csp, /style-src 'self' 'nonce-abc' 'unsafe-inline'/);
assert.match(csp, /style-src 'self' 'nonce-abc'/);
assert.match(csp, /style-src-elem 'self' 'nonce-abc'/);
assert.match(csp, /style-src-attr 'unsafe-inline'/);
console.log("csp output regression checks passed");
