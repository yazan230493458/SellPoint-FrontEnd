import { readServerCsrfToken } from "@/lib/csrf-server";
import PaymentClient from "./payment-client";

const PaymentPage = async () => {
  const csrfToken = await readServerCsrfToken();
  return <PaymentClient csrfToken={csrfToken} />;
};

export default PaymentPage;
