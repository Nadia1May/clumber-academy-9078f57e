export const billingOptions = {
  module: {
    label: "Single module",
    shortLabel: "6 weeks of study",
    pure: { price: "£45", saving: "One complete module", action: "Enrol in Pure Self-Paced · £45" },
    supported: { price: "£65", saving: "One complete module", action: "Enrol in Supported Self-Paced · £65", calls: "One 20-minute check-in included" },
  },
  term: {
    label: "Term pass",
    shortLabel: "2 modules",
    pure: { price: "£85", saving: "Save £5", action: "Get the Pure Term Pass · £85" },
    supported: { price: "£120", saving: "Save £10", action: "Get the Supported Term Pass · £120", calls: "Two 20-minute check-ins included" },
  },
  year: {
    label: "Full course",
    shortLabel: "All 6 modules",
    pure: { price: "£240", saving: "Save £30", action: "Get the Pure Full Course · £240" },
    supported: { price: "£350", saving: "Save £40", action: "Get the Supported Full Course · £350", calls: "Six 20-minute check-ins included" },
  },
} as const;

export type BillingKey = keyof typeof billingOptions;

export const POD_PRICE = "£150";
