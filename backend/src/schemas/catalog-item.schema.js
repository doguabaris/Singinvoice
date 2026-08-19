import { z } from "zod";

const catalogItemFields = {
  name: z.string().trim().min(2, "Name must contain at least 2 characters").max(120),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  type: z.enum(["PRODUCT", "SERVICE"]),
  unitPrice: z.coerce.number().positive("Unit price must be greater than zero").finite(),
};

export const createCatalogItemSchema = z.object(catalogItemFields);

export const updateCatalogItemSchema = z
  .object(catalogItemFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required");
