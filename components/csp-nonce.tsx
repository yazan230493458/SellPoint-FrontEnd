"use client";

import * as React from "react";

const CspNonceContext = React.createContext<string | undefined>(undefined);

export function CspNonceProvider({
  nonce,
  children,
}: {
  nonce?: string;
  children: React.ReactNode;
}) {
  return (
    <CspNonceContext.Provider value={nonce}>{children}</CspNonceContext.Provider>
  );
}

export function useCspNonce() {
  return React.useContext(CspNonceContext);
}
