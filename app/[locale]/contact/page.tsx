import { readServerCsrfToken } from "@/lib/csrf-server";
import ContactForm from "./contact-form";

const ContactPage = async () => {
  const csrfToken = await readServerCsrfToken();
  return <ContactForm csrfToken={csrfToken} />;
};

export default ContactPage;
