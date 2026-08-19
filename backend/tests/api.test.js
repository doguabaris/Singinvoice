import assert from "node:assert/strict";
import { after } from "node:test";
import test from "node:test";
import request from "supertest";

process.env.NODE_ENV = "test";
const { app } = await import("../src/app.js");
const { prisma } = await import("../src/lib/prisma.js");

after(async () => {
  await prisma.$disconnect();
});

test("GET /api/health returns the service status", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: "ok", service: "singinvoice-api" });
});

test("POST /api/customers rejects invalid input before accessing the database", async () => {
  const response = await request(app).post("/api/customers").send({ name: "A", email: "invalid" });
  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Validation failed");
  assert.ok(response.body.errors.length >= 2);
});

test("POST /api/invoices rejects invalid input before accessing the database", async () => {
  const response = await request(app).post("/api/invoices").send({ items: [] });
  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Validation failed");
});

test("POST /api/catalog-items rejects invalid price and type", async () => {
  const response = await request(app).post("/api/catalog-items").send({ name: "X", type: "OTHER", unitPrice: 0 });
  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Validation failed");
  assert.ok(response.body.errors.length >= 3);
});

test("PUT /api/settings rejects unsupported currencies", async () => {
  const response = await request(app).put("/api/settings").send({ companyName: "Example", currency: "BTC" });
  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Validation failed");
});

test("unknown routes return a JSON 404 response", async () => {
  const response = await request(app).get("/api/unknown");
  assert.equal(response.status, 404);
  assert.match(response.body.message, /was not found/);
});
