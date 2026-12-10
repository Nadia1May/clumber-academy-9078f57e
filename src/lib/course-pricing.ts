/** The iGCSE course sample, separate from the universal Animal Cells sample. */
export const IGCSE_FIRST_LESSON_ID = "230e554b-522e-4ae2-88e2-3bc48e932d21";

export const supportAllowances = {
  pure: { consultationMinutes: 20, checkInMinutesPerModule: 0, weeklyDropInMinutes: 0, weeklyGroupMinutes: 0 },
  supported: { consultationMinutes: 20, checkInMinutesPerModule: 20, weeklyDropInMinutes: 60, weeklyGroupMinutes: 0 },
  pod: { consultationMinutes: 20, checkInMinutesPerModule: 20, weeklyDropInMinutes: 0, weeklyGroupMinutes: 60 },
} as const;

export const billingOptions = {
  module: {
    label: "Single module",
    shortLabel: "Approx. 3 to 6 weeks",
    pure: { price: "£45", saving: "One complete module", action: "Enrol in Pure Self-Paced · £45" },
    supported: { price: "£65", saving: "One complete module", action: "Enrol in Supported Self-Paced · £65", calls: "Weekly booked drop-in available" },
    pod: { price: "£150", saving: "Weekly live clinics for one module", action: "Join the Weekly Pod · £150" },
  },
  term: {
    label: "Term pass",
    shortLabel: "2 modules",
    pure: { price: "£85", saving: "Save £5", action: "Get the Pure Term Pass · £85" },
    supported: { price: "£120", saving: "Save £10", action: "Get the Supported Term Pass · £120", calls: "Weekly booked drop-in available" },
    pod: { price: "£290", saving: "Save £10 · Weekly live clinics across 2 modules", action: "Get the Pod Term Pass · £290" },
  },
  year: {
    label: "Full course",
    shortLabel: "All 6 modules",
    pure: { price: "£240", saving: "Save £30", action: "Get the Pure Full Course · £240" },
    supported: { price: "£350", saving: "Save £40", action: "Get the Supported Full Course · £350", calls: "Weekly booked drop-in available" },
    pod: { price: "£850", saving: "Save £50 · Weekly live clinics across all 6 modules", action: "Get the Pod Full Course · £850" },
  },
} as const;

export type BillingKey = keyof typeof billingOptions;
