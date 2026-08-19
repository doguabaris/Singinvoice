import { prisma } from "../lib/prisma.js";

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function listCatalogItems(request, response) {
  const search = request.query.search?.trim();
  const type = ["PRODUCT", "SERVICE"].includes(request.query.type) ? request.query.type : undefined;
  const catalogItems = await prisma.catalogItem.findMany({
    where: {
      ...(type ? { type } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
    },
    include: { _count: { select: { invoiceItems: true } } },
    orderBy: [{ type: "asc" }, { name: "asc" }],
  });

  response.json({ data: catalogItems });
}

export async function getCatalogItem(request, response) {
  const id = parseId(request.params.id);
  if (!id) return response.status(400).json({ message: "Invalid catalog item id" });

  const catalogItem = await prisma.catalogItem.findUnique({
    where: { id },
    include: { _count: { select: { invoiceItems: true } } },
  });

  if (!catalogItem) return response.status(404).json({ message: "Product or service not found" });
  response.json({ data: catalogItem });
}

export async function createCatalogItem(request, response) {
  const catalogItem = await prisma.catalogItem.create({ data: request.body });
  response.status(201).json({ data: catalogItem, message: "Product or service created successfully" });
}

export async function updateCatalogItem(request, response) {
  const id = parseId(request.params.id);
  if (!id) return response.status(400).json({ message: "Invalid catalog item id" });

  const catalogItem = await prisma.catalogItem.update({ where: { id }, data: request.body });
  response.json({ data: catalogItem, message: "Product or service updated successfully" });
}

export async function deleteCatalogItem(request, response) {
  const id = parseId(request.params.id);
  if (!id) return response.status(400).json({ message: "Invalid catalog item id" });

  await prisma.catalogItem.delete({ where: { id } });
  response.status(204).send();
}
