import { readServerCsrfToken } from "@/lib/csrf-server";
import RegistrationForm from "./registration-form";

const RegistrationPage = async () => {
  const csrfToken = await readServerCsrfToken();
  return <RegistrationForm csrfToken={csrfToken} />;
};

export default RegistrationPage;
