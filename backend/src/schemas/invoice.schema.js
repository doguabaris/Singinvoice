import { z } from "zod";

const invoiceFields = {
  invoiceNumber: z.string().trim().min(1, "Invoice number is required").max(50),
  issueDate: z.coerce.date({ error: "Please enter a valid issue date" }),
  dueDate: z.coerce.date({ error: "Please enter a valid due date" }),
  status: z.enum(["PAID", "UNPAID", "CANCELLED"]),
  customerId: z.coerce.number().int().positive("Please select a customer"),
  items: z
    .array(
      z.object({
        catalogItemId: z.coerce.number().int().positive("Please select a product or service"),
        quantity: z.coerce.number().positive("Quantity must be greater than zero").max(99999999),
        unitPrice: z.coerce.number().positive("Unit price must be greater than zero").finite().optional(),
      }),
    )
    .min(1, "Add at least one invoice item")
    .max(100, "An invoice can contain at most 100 items"),
};

export const createInvoiceSchema = z.object(invoiceFields);

export const updateInvoiceSchema = z
  .object(invoiceFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required");
