import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashboardClient from "./dashboard-client";

type DashboardPageProps = {
  params: Promise<{ locale: string }>;
};

const DashboardPage = async ({ params }: DashboardPageProps) => {
  const { locale } = await params;
  const jar = await cookies();
  // Server gate: admin UI requires a session cookie. Role is still enforced by /api/admin/*.
  if (!jar.get("sp_access")?.value && !jar.get("sp_refresh")?.value) {
    redirect(`/${locale}/log-in`);
  }
  return <DashboardClient />;
};

export default DashboardPage;
