"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DeleteDialog } from "../../components/DeleteDialog";
import { Icon } from "../../components/Icon";
import { LoadingState } from "../../components/LoadingState";
import { Modal } from "../../components/Modal";
import { useSettings } from "../../components/SettingsProvider";
import { StatusBadge } from "../../components/StatusBadge";
import { Toast } from "../../components/Toast";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { api } from "../../lib/api";
import { formatCurrency, formatDate, initials, toInputDate } from "../../lib/format";

function createEmptyForm() {
  const issueDate = new Date();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30);
  return {
    invoiceNumber: `INV-${issueDate.getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
    issueDate: toInputDate(issueDate),
    dueDate: toInputDate(dueDate),
    status: "UNPAID",
    customerId: "",
    items: [{ catalogItemId: "", quantity: "1", unitPrice: "" }],
  };
}

export default function InvoicesPage() {
  const { settings } = useSettings();
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [catalogItems, setCatalogItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(createEmptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const loadData = useCallback(async () => {
    try {
      const [invoiceResponse, customerResponse, catalogResponse] = await Promise.all([
        api.invoices.list(),
        api.customers.list(),
        api.catalogItems.list(),
      ]);
      setInvoices(invoiceResponse.data);
      setCustomers(customerResponse.data);
      setCatalogItems(catalogResponse.data);
    } catch (error) {
      setToast({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const filteredInvoices = useMemo(() => {
    const term = search.toLowerCase().trim();
    return invoices.filter((invoice) => {
      const matchesSearch = !term || invoice.invoiceNumber.toLowerCase().includes(term) || invoice.customer.name.toLowerCase().includes(term);
      const matchesStatus = statusFilter === "ALL" || invoice.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, search, statusFilter]);

  const formTotal = useMemo(
    () => form.items.reduce((total, item) => total + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0),
    [form.items],
  );

  function defaultLine() {
    const item = catalogItems[0];
    return { catalogItemId: item ? String(item.id) : "", quantity: "1", unitPrice: item ? String(item.unitPrice) : "" };
  }

  function openCreate() {
    if (!customers.length) {
      setToast({ type: "error", message: "Add a customer before creating an invoice" });
      return;
    }
    if (!catalogItems.length) {
      setToast({ type: "error", message: "Add a product or service before creating an invoice" });
      return;
    }
    setForm({ ...createEmptyForm(), customerId: String(customers[0].id), items: [defaultLine()] });
    setModalOpen(true);
  }

  function updateLine(index, values) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => itemIndex === index ? { ...item, ...values } : item),
    }));
  }

  function selectCatalogItem(index, value) {
    const catalogItem = catalogItems.find((item) => String(item.id) === value);
    updateLine(index, { catalogItemId: value, unitPrice: catalogItem ? String(catalogItem.unitPrice) : "" });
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
    const payload = {
      ...form,
      items: form.items.map((item) => ({
        catalogItemId: item.catalogItemId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    };

    try {
      await api.invoices.create(payload);
      setToast({ type: "success", message: "Invoice created successfully" });
      setModalOpen(false);
      await loadData();
    } catch (error) {
      setToast({ type: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await api.invoices.remove(deleting.id);
      setDeleting(null);
      setToast({ type: "success", message: "Invoice deleted" });
      await loadData();
    } catch (error) {
      setToast({ type: "error", message: error.message });
    } finally {
      setDeleteBusy(false);
    }
  }

  if (loading) return <LoadingState label="Loading invoices..." />;

  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div><p className="eyebrow">Billing</p><h1>Invoices</h1><p>Create, track and manage itemized customer invoices.</p></div>
        <Button className="button button-primary" onClick={openCreate}><Icon name="plus" size={18} /> New invoice</Button>
      </div>

      <section className="panel data-panel">
        <div className="table-toolbar toolbar-wrap">
          <div className="search-field"><Icon name="search" size={18} /><Input aria-label="Search invoices" placeholder="Search invoice or customer..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
          <div className="filter-group" aria-label="Filter invoices by status">
            {["ALL", "UNPAID", "PAID", "CANCELLED"].map((status) => <Button variant="ghost" size="sm" key={status} className={statusFilter === status ? "active" : ""} onClick={() => setStatusFilter(status)}>{status === "ALL" ? "All" : status[0] + status.slice(1).toLowerCase()}</Button>)}
          </div>
          <span className="record-count">{filteredInvoices.length} {filteredInvoices.length === 1 ? "invoice" : "invoices"}</span>
        </div>

        {filteredInvoices.length === 0 ? (
          <div className="empty-state">
            <span><Icon name="invoice" size={26} /></span><h3>{search || statusFilter !== "ALL" ? "No matching invoices" : "No invoices yet"}</h3>
            <p>{search || statusFilter !== "ALL" ? "Adjust your search or status filter." : customers.length && catalogItems.length ? "Create your first invoice and start tracking payments." : "Add a customer and catalog item first."}</p>
            {!search && statusFilter === "ALL" && <Button variant="outline" className="button button-secondary" onClick={openCreate}>Create invoice</Button>}
          </div>
        ) : (
          <div className="table-scroll">
            <Table>
              <TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Customer</TableHead><TableHead>Items</TableHead><TableHead>Issued</TableHead><TableHead>Due</TableHead><TableHead>Status</TableHead><TableHead className="align-right">Amount</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell><Link className="invoice-detail-link" href={`/invoices/${invoice.id}`}><strong className="invoice-number">{invoice.invoiceNumber}</strong><small>View details</small></Link></TableCell>
                    <TableCell><div className="person-cell"><span className="avatar small">{initials(invoice.customer.name)}</span><div><strong>{invoice.customer.name}</strong><small>{invoice.customer.email}</small></div></div></TableCell>
                    <TableCell><span className="count-pill">{invoice.items.length}</span></TableCell>
                    <TableCell>{formatDate(invoice.issueDate)}</TableCell><TableCell>{formatDate(invoice.dueDate)}</TableCell>
                    <TableCell><StatusBadge status={invoice.status} /></TableCell>
                    <TableCell className="align-right amount-cell">{formatCurrency(invoice.totalAmount, settings.currency)}</TableCell>
                    <TableCell><div className="row-actions"><Link className="action-button" href={`/invoices/edit/${invoice.id}`} aria-label={`Edit ${invoice.invoiceNumber}`}><Icon name="edit" size={17} /></Link><Button variant="ghost" size="icon" className="action-button danger" onClick={() => setDeleting(invoice)} aria-label={`Delete ${invoice.invoiceNumber}`}><Icon name="trash" size={17} /></Button></div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <Modal open={modalOpen} title="New invoice" description="Create an itemized invoice for an existing customer." onClose={() => !saving && setModalOpen(false)} size="wide">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Label className="field"><span>Invoice number *</span><Input autoFocus required maxLength={50} placeholder="INV-2026-0001" value={form.invoiceNumber} onChange={(event) => setForm({ ...form, invoiceNumber: event.target.value })} /></Label>
            <Label className="field"><span>Customer *</span><Select required value={form.customerId} onValueChange={(value) => setForm({ ...form, customerId: value })}><SelectTrigger className="field-select"><SelectValue>{customers.find((customer) => String(customer.id) === form.customerId)?.name || "Select a customer"}</SelectValue></SelectTrigger><SelectContent>{customers.map((customer) => <SelectItem key={customer.id} value={String(customer.id)}>{customer.name}</SelectItem>)}</SelectContent></Select></Label>
            <Label className="field"><span>Issue date *</span><Input required type="date" value={form.issueDate} onChange={(event) => setForm({ ...form, issueDate: event.target.value })} /></Label>
            <Label className="field"><span>Due date *</span><Input required type="date" min={form.issueDate} value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></Label>
            <Label className="field field-full"><span>Status *</span><Select required value={form.status} onValueChange={(value) => setForm({ ...form, status: value })}><SelectTrigger className="field-select"><SelectValue>{form.status[0] + form.status.slice(1).toLowerCase()}</SelectValue></SelectTrigger><SelectContent><SelectItem value="UNPAID">Unpaid</SelectItem><SelectItem value="PAID">Paid</SelectItem><SelectItem value="CANCELLED">Cancelled</SelectItem></SelectContent></Select></Label>
          </div>

          <section className="invoice-lines-section">
            <div className="invoice-lines-heading"><div><h3>Invoice items</h3><p>Add the products and services included in this invoice.</p></div><Button variant="outline" size="sm" className="button button-secondary line-add-button" type="button" onClick={addLine}><Icon name="plus" size={15} /> Add line</Button></div>
            <div className="invoice-line-labels" aria-hidden="true"><span>Product or service</span><span>Quantity</span><span>Unit price</span><span>Line total</span><span /></div>
            <div className="invoice-line-list">
              {form.items.map((line, index) => {
                const selectedItem = catalogItems.find((item) => String(item.id) === line.catalogItemId);
                const lineTotal = (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0);
                return (
                  <div className="invoice-line" key={`${index}-${line.catalogItemId}`}>
                    <div className="line-field line-catalog-field"><span className="mobile-line-label">Product or service</span><Select required value={line.catalogItemId} onValueChange={(value) => selectCatalogItem(index, value)}><SelectTrigger className="field-select line-select"><SelectValue>{selectedItem ? selectedItem.name : "Select an item"}</SelectValue></SelectTrigger><SelectContent>{catalogItems.map((item) => <SelectItem key={item.id} value={String(item.id)}>{item.name} · {item.type === "PRODUCT" ? "Product" : "Service"}</SelectItem>)}</SelectContent></Select></div>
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

          <div className="modal-actions"><Button variant="outline" className="button button-secondary" type="button" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</Button><Button className="button button-primary" type="submit" disabled={saving || formTotal <= 0}>{saving ? "Saving..." : "Create invoice"}</Button></div>
        </form>
      </Modal>

      <DeleteDialog open={Boolean(deleting)} title="Delete invoice?" message={`This will permanently delete ${deleting?.invoiceNumber || "this invoice"} and all of its line items. This action cannot be undone.`} busy={deleteBusy} onCancel={() => !deleteBusy && setDeleting(null)} onConfirm={handleDelete} />
      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
