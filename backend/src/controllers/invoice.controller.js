import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

const invoiceInclude = {
  customer: true,
  items: { orderBy: { id: "asc" } },
};

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function hasInvalidDateRange(data) {
  return data.issueDate && data.dueDate && data.dueDate < data.issueDate;
}

function inputError(message) {
  return Object.assign(new Error(message), { statusCode: 400 });
}

async function prepareInvoiceItems(client, items) {
  const catalogIds = [...new Set(items.map((item) => item.catalogItemId))];
  const catalogItems = await client.catalogItem.findMany({ where: { id: { in: catalogIds } } });
  const catalogById = new Map(catalogItems.map((item) => [item.id, item]));

  if (catalogItems.length !== catalogIds.length) {
    throw inputError("One or more selected products or services do not exist");
  }

  const preparedItems = items.map((item) => {
    const catalogItem = catalogById.get(item.catalogItemId);
    const quantity = new Prisma.Decimal(item.quantity);
    const unitPrice = new Prisma.Decimal(item.unitPrice ?? catalogItem.unitPrice);
    const lineTotal = quantity.mul(unitPrice).toDecimalPlaces(2);

    return {
      catalogItemId: catalogItem.id,
      itemName: catalogItem.name,
      itemType: catalogItem.type,
      quantity,
      unitPrice,
      lineTotal,
    };
  });

  const totalAmount = preparedItems
    .reduce((total, item) => total.add(item.lineTotal), new Prisma.Decimal(0))
    .toDecimalPlaces(2);

  return { preparedItems, totalAmount };
}

export async function listInvoices(request, response) {
  const status = ["PAID", "UNPAID", "CANCELLED"].includes(request.query.status)
    ? request.query.status
    : undefined;
  const customerId = parseId(request.query.customerId);
  const search = request.query.search?.trim();

  const invoices = await prisma.invoice.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(customerId ? { customerId } : {}),
      ...(search
        ? {
            OR: [
              { invoiceNumber: { contains: search } },
              { customer: { name: { contains: search } } },
            ],
          }
        : {}),
    },
    include: invoiceInclude,
    orderBy: { issueDate: "desc" },
  });

  response.json({ data: invoices });
}

export async function getInvoice(request, response) {
  const id = parseId(request.params.id);
  if (!id) return response.status(400).json({ message: "Invalid invoice id" });

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: invoiceInclude,
  });

  if (!invoice) return response.status(404).json({ message: "Invoice not found" });
  response.json({ data: invoice });
}

export async function createInvoice(request, response) {
  if (hasInvalidDateRange(request.body)) {
    return response.status(400).json({ message: "Due date cannot be before the issue date" });
  }

  const customer = await prisma.customer.findUnique({ where: { id: request.body.customerId } });
  if (!customer) return response.status(400).json({ message: "Selected customer does not exist" });

  const invoice = await prisma.$transaction(async (transaction) => {
    const { items, ...invoiceData } = request.body;
    const { preparedItems, totalAmount } = await prepareInvoiceItems(transaction, items);

    return transaction.invoice.create({
      data: {
        ...invoiceData,
        totalAmount,
        items: { create: preparedItems },
      },
      include: invoiceInclude,
    });
  });

  response.status(201).json({ data: invoice, message: "Invoice created successfully" });
}

export async function updateInvoice(request, response) {
  const id = parseId(request.params.id);
  if (!id) return response.status(400).json({ message: "Invalid invoice id" });

  const existing = await prisma.invoice.findUnique({ where: { id } });
  if (!existing) return response.status(404).json({ message: "Invoice not found" });

  const issueDate = request.body.issueDate ?? existing.issueDate;
  const dueDate = request.body.dueDate ?? existing.dueDate;
  if (dueDate < issueDate) {
    return response.status(400).json({ message: "Due date cannot be before the issue date" });
  }

  if (request.body.customerId) {
    const customer = await prisma.customer.findUnique({ where: { id: request.body.customerId } });
    if (!customer) return response.status(400).json({ message: "Selected customer does not exist" });
  }

  const invoice = await prisma.$transaction(async (transaction) => {
    const { items, ...invoiceData } = request.body;
    const itemUpdate = {};

    if (items) {
      const { preparedItems, totalAmount } = await prepareInvoiceItems(transaction, items);
      itemUpdate.totalAmount = totalAmount;
      itemUpdate.items = { deleteMany: {}, create: preparedItems };
    }

    return transaction.invoice.update({
      where: { id },
      data: { ...invoiceData, ...itemUpdate },
      include: invoiceInclude,
    });
  });

  response.json({ data: invoice, message: "Invoice updated successfully" });
}

export async function deleteInvoice(request, response) {
  const id = parseId(request.params.id);
  if (!id) return response.status(400).json({ message: "Invalid invoice id" });

  await prisma.invoice.delete({ where: { id } });
  response.status(204).send();
}
