import StoreDashboardFrame from "../../components/main/store-dashboard/StoreDashboardFrame";

export default function StoreDashboardLayout({
 children,
}: {
 children: React.ReactNode;
}) {
 return <StoreDashboardFrame>{children}</StoreDashboardFrame>;
}
