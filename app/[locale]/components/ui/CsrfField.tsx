"use client";

import { useEffect, useRef } from "react";
import { readBrowserCsrfToken } from "@/lib/csrf";

const CsrfField = ({ token = "" }: { token?: string }) => {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!token && ref.current) {
      ref.current.value = readBrowserCsrfToken();
    }
  }, [token]);

  return (
    <input
      ref={ref}
      type="hidden"
      name="csrf_token"
      defaultValue={token}
      autoComplete="off"
    />
  );
};

export default CsrfField;
