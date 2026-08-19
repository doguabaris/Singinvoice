import { z } from "zod";

export const updateSettingsSchema = z.object({
  companyName: z.string().trim().min(2, "Company name must contain at least 2 characters").max(160),
  email: z.string().trim().email("Please enter a valid email address").max(190).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  taxNumber: z.string().trim().max(80).optional().or(z.literal("")),
  currency: z.enum(["EUR", "USD", "GBP", "RSD", "CHF"]),
});
