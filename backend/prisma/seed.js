import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const customers = [
  { name: "Northstar Design", email: "hello@northstar.example", phone: "+381 60 123 4001", address: "Knez Mihailova 12, Belgrade" },
  { name: "Bright Labs", email: "finance@brightlabs.example", phone: "+381 60 123 4002", address: "Bulevar Oslobodjenja 45, Novi Sad" },
  { name: "Mira Consulting", email: "office@mira.example", phone: "+381 60 123 4003", address: "Cara Dusana 18, Nis" },
  { name: "Oak & Co.", email: "accounts@oakco.example", phone: null, address: "Zmaj Jovina 8, Subotica" },
];

const catalogItems = [
  { name: "Discovery workshop", description: "Requirements and project discovery session", type: "SERVICE", unitPrice: 480 },
  { name: "Interface design", description: "UI/UX design billed per screen", type: "SERVICE", unitPrice: 125 },
  { name: "Development sprint", description: "One development sprint", type: "SERVICE", unitPrice: 780 },
  { name: "Hosting setup", description: "Production hosting configuration", type: "SERVICE", unitPrice: 210 },
  { name: "Design system package", description: "Reusable design system files", type: "PRODUCT", unitPrice: 420 },
  { name: "Brand asset package", description: "Complete export of brand assets", type: "PRODUCT", unitPrice: 390 },
  { name: "Analytics dashboard", description: "Ready-to-use analytics dashboard", type: "PRODUCT", unitPrice: 725.5 },
];

const invoiceDefinitions = [
  { invoiceNumber: "INV-2026-1001", issueDate: "2026-07-02", dueDate: "2026-08-01", status: "PAID", customerIndex: 0, items: [{ name: "Discovery workshop", quantity: 1 }, { name: "Interface design", quantity: 8 }] },
  { invoiceNumber: "INV-2026-1002", issueDate: "2026-07-18", dueDate: "2026-08-17", status: "PAID", customerIndex: 1, items: [{ name: "Analytics dashboard", quantity: 1 }] },
  { invoiceNumber: "INV-2026-1003", issueDate: "2026-08-01", dueDate: "2026-08-31", status: "UNPAID", customerIndex: 2, items: [{ name: "Development sprint", quantity: 3 }] },
  { invoiceNumber: "INV-2026-1004", issueDate: "2026-08-10", dueDate: "2026-09-09", status: "UNPAID", customerIndex: 0, items: [{ name: "Interface design", quantity: 4 }, { name: "Brand asset package", quantity: 1 }] },
  { invoiceNumber: "INV-2026-1005", issueDate: "2026-08-12", dueDate: "2026-09-11", status: "CANCELLED", customerIndex: 3, items: [{ name: "Design system package", quantity: 1 }] },
];

async function main() {
  await prisma.companySettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      companyName: "Singinvoice Studio",
      email: "office@singinvoice.rs",
      phone: "+381 11 123 4567",
      address: "Bulevar kralja Aleksandra 73, Belgrade, Serbia",
      taxNumber: "PIB 100200300",
      currency: "EUR",
    },
  });

  const savedCustomers = [];
  for (const customer of customers) {
    savedCustomers.push(
      await prisma.customer.upsert({
        where: { email: customer.email },
        update: customer,
        create: customer,
      }),
    );
  }

  const catalogByName = new Map();
  for (const catalogItem of catalogItems) {
    const savedItem = await prisma.catalogItem.upsert({
      where: { name: catalogItem.name },
      update: catalogItem,
      create: catalogItem,
    });
    catalogByName.set(savedItem.name, savedItem);
  }

  for (const definition of invoiceDefinitions) {
    const preparedItems = definition.items.map((line) => {
      const catalogItem = catalogByName.get(line.name);
      const quantity = new Prisma.Decimal(line.quantity);
      const unitPrice = new Prisma.Decimal(catalogItem.unitPrice);
      return {
        catalogItemId: catalogItem.id,
        itemName: catalogItem.name,
        itemType: catalogItem.type,
        quantity,
        unitPrice,
        lineTotal: quantity.mul(unitPrice).toDecimalPlaces(2),
      };
    });
    const totalAmount = preparedItems.reduce((total, item) => total.add(item.lineTotal), new Prisma.Decimal(0));
    const invoiceData = {
      issueDate: new Date(definition.issueDate),
      dueDate: new Date(definition.dueDate),
      totalAmount,
      status: definition.status,
      customerId: savedCustomers[definition.customerIndex].id,
    };

    const invoice = await prisma.invoice.upsert({
      where: { invoiceNumber: definition.invoiceNumber },
      update: invoiceData,
      create: { invoiceNumber: definition.invoiceNumber, ...invoiceData },
    });

    await prisma.invoiceItem.deleteMany({ where: { invoiceId: invoice.id } });
    await prisma.invoiceItem.createMany({
      data: preparedItems.map((item) => ({ ...item, invoiceId: invoice.id })),
    });
  }

  console.log(`Seeded ${customers.length} customers, ${catalogItems.length} products/services, and ${invoiceDefinitions.length} invoices.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
