import { Router } from "express";
import {
  createCatalogItem,
  deleteCatalogItem,
  getCatalogItem,
  listCatalogItems,
  updateCatalogItem,
} from "../controllers/catalog-item.controller.js";
import { validate } from "../middleware/validate.js";
import { createCatalogItemSchema, updateCatalogItemSchema } from "../schemas/catalog-item.schema.js";

export const catalogItemRouter = Router();

catalogItemRouter.get("/", listCatalogItems);
catalogItemRouter.get("/:id", getCatalogItem);
catalogItemRouter.post("/", validate(createCatalogItemSchema), createCatalogItem);
catalogItemRouter.put("/:id", validate(updateCatalogItemSchema), updateCatalogItem);
catalogItemRouter.delete("/:id", deleteCatalogItem);
