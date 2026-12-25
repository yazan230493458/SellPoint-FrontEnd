"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";

const BuyerDashboardPage = () => {
 const router = useRouter();
 useEffect(() => {
 router.replace("/freelance/orders");
 }, [router]);
 return null;
};

export default BuyerDashboardPage;
