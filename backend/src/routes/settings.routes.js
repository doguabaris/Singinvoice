import { Router } from "express";
import { getSettings, updateSettings } from "../controllers/settings.controller.js";
import { validate } from "../middleware/validate.js";
import { updateSettingsSchema } from "../schemas/settings.schema.js";

export const settingsRouter = Router();

settingsRouter.get("/", getSettings);
settingsRouter.put("/", validate(updateSettingsSchema), updateSettings);
