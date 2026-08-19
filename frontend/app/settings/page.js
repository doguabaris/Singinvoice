"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "../../components/Icon";
import { LoadingState } from "../../components/LoadingState";
import { useSettings } from "../../components/SettingsProvider";
import { Toast } from "../../components/Toast";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { formatCurrency, initials } from "../../lib/format";

const currencies = [
  { value: "EUR", label: "EUR — Euro" },
  { value: "USD", label: "USD — US Dollar" },
  { value: "GBP", label: "GBP — British Pound" },
  { value: "RSD", label: "RSD — Serbian Dinar" },
  { value: "CHF", label: "CHF — Swiss Franc" },
];

export default function SettingsPage() {
  const { settings, loading, saveSettings } = useSettings();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    setForm({
      companyName: settings.companyName || "",
      email: settings.email || "",
      phone: settings.phone || "",
      address: settings.address || "",
      taxNumber: settings.taxNumber || "",
      currency: settings.currency || "EUR",
    });
  }, [settings]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await saveSettings(form);
      setToast({ type: "success", message: "Company settings updated successfully" });
    } catch (error) {
      setToast({ type: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading company settings..." />;

  const currencyLabel = currencies.find((currency) => currency.value === form.currency)?.label || form.currency;

  return (
    <div className="page-wrap settings-page">
      <div className="page-heading">
        <div><p className="eyebrow">Workspace</p><h1>Settings</h1><p>Update the company information and currency used throughout Singinvoice.</p></div>
      </div>

      <div className="settings-grid">
        <section className="panel settings-form-panel">
          <div className="panel-heading"><div><h2>Company information</h2><p>These details identify the business using this workspace.</p></div></div>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <Label className="field field-full"><span>Company name *</span><Input autoFocus required minLength={2} maxLength={160} placeholder="Company name" value={form.companyName} onChange={(event) => setForm({ ...form, companyName: event.target.value })} /></Label>
              <Label className="field"><span>Email address</span><Input type="email" maxLength={190} placeholder="office@singinvoice.rs" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Label>
              <Label className="field"><span>Phone number</span><Input maxLength={40} placeholder="+381 11 123 4567" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Label>
              <Label className="field"><span>Tax number</span><Input maxLength={80} placeholder="PIB 100200300" value={form.taxNumber} onChange={(event) => setForm({ ...form, taxNumber: event.target.value })} /></Label>
              <Label className="field"><span>Currency *</span><Select required value={form.currency} onValueChange={(value) => setForm({ ...form, currency: value })}><SelectTrigger className="field-select"><SelectValue>{currencyLabel}</SelectValue></SelectTrigger><SelectContent>{currencies.map((currency) => <SelectItem key={currency.value} value={currency.value}>{currency.label}</SelectItem>)}</SelectContent></Select></Label>
              <Label className="field field-full"><span>Business address</span><Textarea maxLength={500} rows={4} placeholder="Bulevar kralja Aleksandra 73, Belgrade, Serbia" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></Label>
            </div>
            <div className="settings-actions"><Button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save settings"}</Button></div>
          </form>
        </section>

        <aside className="panel company-preview">
          <p className="eyebrow">Preview</p>
          <div className="company-preview-heading"><span>{initials(form.companyName) || "SI"}</span><div><h2>{form.companyName || "Your company"}</h2><small>{form.taxNumber || "No tax number"}</small></div></div>
          <div className="company-preview-list">
            <div><Icon name="mail" size={16} /><span>{form.email || "No email address"}</span></div>
            <div><Icon name="phone" size={16} /><span>{form.phone || "No phone number"}</span></div>
            <div><Icon name="customers" size={16} /><span>{form.address || "No business address"}</span></div>
          </div>
          <div className="currency-preview"><span>Workspace currency</span><strong>{form.currency}</strong><small>{formatCurrency(1250, form.currency)}</small></div>
        </aside>
      </div>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
