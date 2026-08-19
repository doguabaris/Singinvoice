import { prisma } from "../lib/prisma.js";

const defaultSettings = {
  companyName: "Singinvoice Studio",
  email: "office@singinvoice.rs",
  phone: "+381 11 123 4567",
  address: "Bulevar kralja Aleksandra 73, Belgrade, Serbia",
  taxNumber: "PIB 100200300",
  currency: "EUR",
};

export async function getSettings(request, response) {
  const settings = await prisma.companySettings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, ...defaultSettings },
  });

  response.json({ data: settings });
}

export async function updateSettings(request, response) {
  const settings = await prisma.companySettings.upsert({
    where: { id: 1 },
    update: request.body,
    create: { id: 1, ...request.body },
  });

  response.json({ data: settings, message: "Company settings updated successfully" });
}
