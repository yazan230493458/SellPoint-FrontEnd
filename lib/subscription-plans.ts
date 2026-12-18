export type CatalogPlan = {
  id: number;
  name: string;
  price: string;
  currency: string;
  durationDays: number;
  features?: string[];
  description?: string | null;
};

export type BillingCycle = "monthly" | "yearly";

export type PaidPlanFamily = "Premium" | "Business";

export const isFreePlan = (plan: CatalogPlan) =>
  plan.name === "Free" || plan.durationDays === 0 || Number(plan.price) === 0;

export const isMonthlyPlan = (plan: CatalogPlan) =>
  plan.durationDays > 0 && plan.durationDays <= 40;

export const isYearlyPlan = (plan: CatalogPlan) => plan.durationDays >= 300;

export const planFamily = (plan: CatalogPlan): PaidPlanFamily | "Free" | "Other" => {
  if (isFreePlan(plan)) return "Free";
  if (plan.name === "Business" || plan.name === "Business Yearly") return "Business";
  if (plan.name === "Premium" || plan.name === "Premium Yearly") return "Premium";
  return "Other";
};

export const paidPlanNameForCycle = (family: PaidPlanFamily, cycle: BillingCycle) =>
  cycle === "yearly" ? `${family} Yearly` : family;

export const findFreePlan = (plans: CatalogPlan[]) =>
  plans.find((plan) => isFreePlan(plan)) ?? null;

export const findPaidPlan = (
  plans: CatalogPlan[],
  family: PaidPlanFamily,
  cycle: BillingCycle,
) => {
  const exact = plans.find((plan) => plan.name === paidPlanNameForCycle(family, cycle));
  if (exact) return exact;
  return (
    plans.find((plan) => {
      if (planFamily(plan) !== family) return false;
      return cycle === "yearly" ? isYearlyPlan(plan) : isMonthlyPlan(plan);
    }) ?? null
  );
};

export const paidPlansForCycle = (plans: CatalogPlan[], cycle: BillingCycle) => {
  const families: PaidPlanFamily[] = ["Premium", "Business"];
  return families
    .map((family) => findPaidPlan(plans, family, cycle))
    .filter((plan): plan is CatalogPlan => Boolean(plan));
};

export const siblingPlanForCycle = (
  plans: CatalogPlan[],
  current: CatalogPlan | null,
  cycle: BillingCycle,
) => {
  if (!current) {
    return findPaidPlan(plans, "Premium", cycle) ?? paidPlansForCycle(plans, cycle)[0] ?? null;
  }
  const family = planFamily(current);
  if (family === "Premium" || family === "Business") {
    return findPaidPlan(plans, family, cycle) ?? current;
  }
  return findPaidPlan(plans, "Premium", cycle) ?? current;
};
