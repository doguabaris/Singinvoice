import { Router } from "express";
import {
  createCustomer,
  deleteCustomer,
  getCustomer,
  listCustomers,
  updateCustomer,
} from "../controllers/customer.controller.js";
import { validate } from "../middleware/validate.js";
import { createCustomerSchema, updateCustomerSchema } from "../schemas/customer.schema.js";

export const customerRouter = Router();

customerRouter.get("/", listCustomers);
customerRouter.get("/:id", getCustomer);
customerRouter.post("/", validate(createCustomerSchema), createCustomer);
customerRouter.put("/:id", validate(updateCustomerSchema), updateCustomer);
customerRouter.delete("/:id", deleteCustomer);

