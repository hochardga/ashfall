import type { BillingPlan } from "@/lib/case-content";

export const billingPlans: Record<
  BillingPlan,
  {
    description: string;
    label: string;
  }
> = {
  annual: {
    description: "Full premium archive access billed once a year.",
    label: "Annual",
  },
  monthly: {
    description: "Premium archive access with monthly billing.",
    label: "Monthly",
  },
};
