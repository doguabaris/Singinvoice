const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const validationMessage = payload.errors?.map((error) => error.message).join(" · ");
    throw new Error(validationMessage || payload.message || "The request could not be completed");
  }

  return payload;
}

export const api = {
  customers: {
    list: () => request("/customers"),
    get: (id) => request(`/customers/${id}`),
    create: (data) => request("/customers", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => request(`/customers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    remove: (id) => request(`/customers/${id}`, { method: "DELETE" }),
  },
  catalogItems: {
    list: () => request("/catalog-items"),
    get: (id) => request(`/catalog-items/${id}`),
    create: (data) => request("/catalog-items", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => request(`/catalog-items/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    remove: (id) => request(`/catalog-items/${id}`, { method: "DELETE" }),
  },
  invoices: {
    list: () => request("/invoices"),
    get: (id) => request(`/invoices/${id}`),
    create: (data) => request("/invoices", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => request(`/invoices/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    remove: (id) => request(`/invoices/${id}`, { method: "DELETE" }),
  },
  settings: {
    get: () => request("/settings"),
    update: (data) => request("/settings", { method: "PUT", body: JSON.stringify(data) }),
  },
};
