"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "../../../../components/Icon";
import { LoadingState } from "../../../../components/LoadingState";
import { useSettings } from "../../../../components/SettingsProvider";
import { Toast } from "../../../../components/Toast";
import { Button, buttonVariants } from "../../../../components/ui/button";
import { Input } from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../../components/ui/select";
import { api } from "../../../../lib/api";
import { formatCurrency, toInputDate } from "../../../../lib/format";
import { cn } from "../../../../lib/utils";

export default function EditInvoicePage() {
  const { id } = useParams();
  const router = useRouter();
  const { settings } = useSettings();
  const [customers, setCustomers] = useState([]);
  const [catalogItems, setCatalogItems] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let active = true;
    Promise.all([api.invoices.get(id), api.customers.list(), api.catalogItems.list()])
      .then(([invoiceResponse, customerResponse, catalogResponse]) => {
        if (!active) return;
        const invoice = invoiceResponse.data;
        setCustomers(customerResponse.data);
        setCatalogItems(catalogResponse.data);
        setForm({
          invoiceNumber: invoice.invoiceNumber,
          issueDate: toInputDate(invoice.issueDate),
          dueDate: toInputDate(invoice.dueDate),
          status: invoice.status,
          customerId: String(invoice.customerId),
          items: invoice.items.map((item) => ({
            catalogItemId: item.catalogItemId ? String(item.catalogItemId) : "",
            archivedName: item.catalogItemId ? "" : item.itemName,
            quantity: String(item.quantity),
            unitPrice: String(item.unitPrice),
          })),
        });
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  const formTotal = useMemo(
    () => form?.items.reduce((total, item) => total + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0) || 0,
    [form],
  );

  function defaultLine() {
    const item = catalogItems[0];
    return { catalogItemId: item ? String(item.id) : "", archivedName: "", quantity: "1", unitPrice: item ? String(item.unitPrice) : "" };
  }

  function updateLine(index, values) {
    setForm((current) => ({ ...current, items: current.items.map((item, itemIndex) => itemIndex === index ? { ...item, ...values } : item) }));
  }

  function selectCatalogItem(index, value) {
    const catalogItem = catalogItems.find((item) => String(item.id) === value);
    updateLine(index, { catalogItemId: value, archivedName: "", unitPrice: catalogItem ? String(catalogItem.unitPrice) : "" });
  }

  function addLine() {
    setForm((current) => ({ ...current, items: [...current.items, defaultLine()] }));
  }

  function removeLine(index) {
    setForm((current) => ({ ...current, items: current.items.filter((item, itemIndex) => itemIndex !== index) }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.invoices.update(id, {
        ...form,
        items: form.items.map((item) => ({ catalogItemId: item.catalogItemId, quantity: item.quantity, unitPrice: item.unitPrice })),
      });
      router.push(`/invoices/${id}`);
      router.refresh();
    } catch (requestError) {
      setToast({ type: "error", message: requestError.message });
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading invoice editor..." />;

  if (error || !form) {
    return (
      <div className="page-wrap detail-state-page"><div className="empty-state detail-empty-state"><span><Icon name="alert" size={26} /></span><h1>Invoice not found</h1><p>{error || "This invoice is no longer available."}</p><Link className={cn(buttonVariants({ variant: "outline" }), "button button-secondary")} href="/invoices">Back to invoices</Link></div></div>
    );
  }

  return (
    <div className="page-wrap invoice-edit-page">
      <Link className="back-link" href={`/invoices/${id}`}><Icon className="back-icon" name="arrow" size={16} /> Back to invoice</Link>
      <div className="page-heading detail-heading"><div><p className="eyebrow">Invoice editor</p><h1>Edit {form.invoiceNumber}</h1><p>Update the invoice, customer, dates, status, and line items.</p></div></div>

      <section className="panel invoice-edit-panel">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Label className="field"><span>Invoice number *</span><Input autoFocus required maxLength={50} value={form.invoiceNumber} onChange={(event) => setForm({ ...form, invoiceNumber: event.target.value })} /></Label>
            <Label className="field"><span>Customer *</span><Select required value={form.customerId} onValueChange={(value) => setForm({ ...form, customerId: value })}><SelectTrigger className="field-select"><SelectValue>{customers.find((customer) => String(customer.id) === form.customerId)?.name || "Select a customer"}</SelectValue></SelectTrigger><SelectContent>{customers.map((customer) => <SelectItem key={customer.id} value={String(customer.id)}>{customer.name}</SelectItem>)}</SelectContent></Select></Label>
            <Label className="field"><span>Issue date *</span><Input required type="date" value={form.issueDate} onChange={(event) => setForm({ ...form, issueDate: event.target.value })} /></Label>
            <Label className="field"><span>Due date *</span><Input required type="date" min={form.issueDate} value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></Label>
            <Label className="field field-full"><span>Status *</span><Select required value={form.status} onValueChange={(value) => setForm({ ...form, status: value })}><SelectTrigger className="field-select"><SelectValue>{form.status[0] + form.status.slice(1).toLowerCase()}</SelectValue></SelectTrigger><SelectContent><SelectItem value="UNPAID">Unpaid</SelectItem><SelectItem value="PAID">Paid</SelectItem><SelectItem value="CANCELLED">Cancelled</SelectItem></SelectContent></Select></Label>
          </div>

          <section className="invoice-lines-section">
            <div className="invoice-lines-heading"><div><h3>Invoice items</h3><p>Update the products and services included in this invoice.</p></div><Button variant="outline" size="sm" className="button button-secondary line-add-button" type="button" onClick={addLine}><Icon name="plus" size={15} /> Add line</Button></div>
            <div className="invoice-line-labels" aria-hidden="true"><span>Product or service</span><span>Quantity</span><span>Unit price</span><span>Line total</span><span /></div>
            <div className="invoice-line-list">
              {form.items.map((line, index) => {
                const selectedItem = catalogItems.find((item) => String(item.id) === line.catalogItemId);
                const lineTotal = (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0);
                return (
                  <div className="invoice-line" key={`${index}-${line.catalogItemId}`}>
                    <div className="line-field line-catalog-field"><span className="mobile-line-label">Product or service</span><Select required value={line.catalogItemId} onValueChange={(value) => selectCatalogItem(index, value)}><SelectTrigger className="field-select line-select"><SelectValue>{selectedItem?.name || line.archivedName || "Select an item"}</SelectValue></SelectTrigger><SelectContent>{catalogItems.map((item) => <SelectItem key={item.id} value={String(item.id)}>{item.name} · {item.type === "PRODUCT" ? "Product" : "Service"}</SelectItem>)}</SelectContent></Select>{line.archivedName && <small className="archived-line-note">Select a current catalog item before saving.</small>}</div>
                    <Label className="line-field"><span className="mobile-line-label">Quantity</span><Input required type="number" min="0.01" max="99999999" step="0.01" value={line.quantity} onChange={(event) => updateLine(index, { quantity: event.target.value })} /></Label>
                    <Label className="line-field"><span className="mobile-line-label">Unit price</span><Input required type="number" min="0.01" max="9999999999.99" step="0.01" value={line.unitPrice} onChange={(event) => updateLine(index, { unitPrice: event.target.value })} /></Label>
                    <div className="line-total"><span className="mobile-line-label">Line total</span><strong>{formatCurrency(lineTotal, settings.currency)}</strong></div>
                    <Button variant="ghost" size="icon" className="action-button danger line-remove" type="button" disabled={form.items.length === 1} onClick={() => removeLine(index)} aria-label={`Remove invoice line ${index + 1}`}><Icon name="trash" size={16} /></Button>
                  </div>
                );
              })}
            </div>
            <div className="invoice-form-total"><span>Invoice total</span><strong>{formatCurrency(formTotal, settings.currency)}</strong><small>Calculated from {form.items.length} {form.items.length === 1 ? "line" : "lines"}</small></div>
          </section>

          <div className="invoice-editor-actions"><Link className={cn(buttonVariants({ variant: "outline" }), "button button-secondary")} href={`/invoices/${id}`}>Cancel</Link><Button className="button button-primary" type="submit" disabled={saving || formTotal <= 0}>{saving ? "Saving..." : "Save changes"}</Button></div>
        </form>
      </section>
      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
