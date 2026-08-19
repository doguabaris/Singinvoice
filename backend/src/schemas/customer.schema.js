import { z } from "zod";

const customerFields = {
  name: z.string().trim().min(2, "Name must contain at least 2 characters").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(190),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
};

export const createCustomerSchema = z.object(customerFields);

export const updateCustomerSchema = z
  .object(customerFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required");

