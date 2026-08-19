import cors from "cors";
import express from "express";
import morgan from "morgan";
import { catalogItemRouter } from "./routes/catalog-item.routes.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { customerRouter } from "./routes/customer.routes.js";
import { invoiceRouter } from "./routes/invoice.routes.js";
import { settingsRouter } from "./routes/settings.routes.js";

export const app = express();

app.disable("x-powered-by");
app.use(
  cors({
    origin: process.env.FRONTEND_URL?.split(",").map((url) => url.trim()) ?? "http://localhost:3000",
  }),
);
app.use(express.json({ limit: "100kb" }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

app.get("/api/health", (request, response) => {
  response.json({ status: "ok", service: "singinvoice-api" });
});

app.use("/api/customers", customerRouter);
app.use("/api/catalog-items", catalogItemRouter);
app.use("/api/invoices", invoiceRouter);
app.use("/api/settings", settingsRouter);

app.use(notFound);
app.use(errorHandler);
