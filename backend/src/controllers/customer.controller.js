import { prisma } from "../lib/prisma.js";

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function listCustomers(request, response) {
  const search = request.query.search?.trim();
  const customers = await prisma.customer.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search } },
            { email: { contains: search } },
            { phone: { contains: search } },
          ],
        }
      : undefined,
    include: { _count: { select: { invoices: true } } },
    orderBy: { createdAt: "desc" },
  });

  response.json({ data: customers });
}

export async function getCustomer(request, response) {
  const id = parseId(request.params.id);
  if (!id) return response.status(400).json({ message: "Invalid customer id" });

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: { invoices: { orderBy: { issueDate: "desc" } } },
  });

  if (!customer) return response.status(404).json({ message: "Customer not found" });
  response.json({ data: customer });
}

export async function createCustomer(request, response) {
  const customer = await prisma.customer.create({ data: request.body });
  response.status(201).json({ data: customer, message: "Customer created successfully" });
}

export async function updateCustomer(request, response) {
  const id = parseId(request.params.id);
  if (!id) return response.status(400).json({ message: "Invalid customer id" });

  const customer = await prisma.customer.update({ where: { id }, data: request.body });
  response.json({ data: customer, message: "Customer updated successfully" });
}

export async function deleteCustomer(request, response) {
  const id = parseId(request.params.id);
  if (!id) return response.status(400).json({ message: "Invalid customer id" });

  const invoiceCount = await prisma.invoice.count({ where: { customerId: id } });
  if (invoiceCount > 0) {
    return response.status(409).json({
      message: "This customer has invoices. Delete the invoices before deleting the customer.",
    });
  }

  await prisma.customer.delete({ where: { id } });
  response.status(204).send();
}

