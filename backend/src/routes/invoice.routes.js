import { Router } from "express";
import {
  createInvoice,
  deleteInvoice,
  getInvoice,
  listInvoices,
  updateInvoice,
} from "../controllers/invoice.controller.js";
import { validate } from "../middleware/validate.js";
import { createInvoiceSchema, updateInvoiceSchema } from "../schemas/invoice.schema.js";

export const invoiceRouter = Router();

invoiceRouter.get("/", listInvoices);
invoiceRouter.get("/:id", getInvoice);
invoiceRouter.post("/", validate(createInvoiceSchema), createInvoice);
invoiceRouter.put("/:id", validate(updateInvoiceSchema), updateInvoice);
invoiceRouter.delete("/:id", deleteInvoice);

