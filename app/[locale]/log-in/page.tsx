import { Suspense } from "react";
import { readServerCsrfToken } from "@/lib/csrf-server";
import LoginForm from "./login-form";

const LoginPage = async () => {
  const csrfToken = await readServerCsrfToken();
  return (
    <Suspense fallback={null}>
      <LoginForm csrfToken={csrfToken} />
    </Suspense>
  );
};

export default LoginPage;
