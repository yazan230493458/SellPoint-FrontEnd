import { headers } from "next/headers";

export const readServerCsrfToken = async () =>
  (await headers()).get("x-csrf-token")?.trim() ?? "";
