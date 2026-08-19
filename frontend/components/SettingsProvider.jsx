"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const defaultSettings = {
  companyName: "Singinvoice Studio",
  email: "office@singinvoice.rs",
  phone: "+381 11 123 4567",
  address: "Bulevar kralja Aleksandra 73, Belgrade, Serbia",
  taxNumber: "PIB 100200300",
  currency: "EUR",
};

const SettingsContext = createContext({
  settings: defaultSettings,
  loading: true,
  saveSettings: async () => {},
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.settings
      .get()
      .then((response) => setSettings(response.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function saveSettings(values) {
    const response = await api.settings.update(values);
    setSettings(response.data);
    return response.data;
  }

  const value = useMemo(() => ({ settings, loading, saveSettings }), [settings, loading]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
