"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DeleteDialog } from "../../components/DeleteDialog";
import { Icon } from "../../components/Icon";
import { LoadingState } from "../../components/LoadingState";
import { Modal } from "../../components/Modal";
import { Toast } from "../../components/Toast";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Textarea } from "../../components/ui/textarea";
import { api } from "../../lib/api";
import { initials } from "../../lib/format";

const emptyForm = { name: "", email: "", phone: "", address: "" };

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const loadCustomers = useCallback(async () => {
    try {
      const response = await api.customers.list();
      setCustomers(response.data);
    } catch (error) {
      setToast({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCustomers(); }, [loadCustomers]);

  const filteredCustomers = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return customers;
    return customers.filter((customer) =>
      [customer.name, customer.email, customer.phone, customer.address].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [customers, search]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(customer) {
    setEditing(customer);
    setForm({ name: customer.name, email: customer.email, phone: customer.phone || "", address: customer.address || "" });
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.customers.update(editing.id, form);
        setToast({ type: "success", message: "Customer updated successfully" });
      } else {
        await api.customers.create(form);
        setToast({ type: "success", message: "Customer created successfully" });
      }
      setModalOpen(false);
      await loadCustomers();
    } catch (error) {
      setToast({ type: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const customer = deleting;
    if (!customer) return;
    try {
      await api.customers.remove(customer.id);
      setDeleting(null);
      setToast({ type: "success", message: "Customer deleted" });
      await loadCustomers();
    } catch (error) {
      setDeleting(null);
      setToast({ type: "error", message: error.message });
    }
  }

  if (loading) return <LoadingState label="Loading customers..." />;

  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div><p className="eyebrow">Relationships</p><h1>Customers</h1><p>Keep contact details and invoice activity in one place.</p></div>
        <Button className="button button-primary" onClick={openCreate}><Icon name="plus" size={18} /> Add customer</Button>
      </div>

      <section className="panel data-panel">
        <div className="table-toolbar">
          <div className="search-field"><Icon name="search" size={18} /><Input aria-label="Search customers" placeholder="Search name, email or phone..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
          <span className="record-count">{filteredCustomers.length} {filteredCustomers.length === 1 ? "customer" : "customers"}</span>
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="empty-state">
            <span><Icon name="customers" size={26} /></span><h3>{search ? "No matching customers" : "No customers yet"}</h3>
            <p>{search ? "Try a different search term." : "Add your first customer to begin creating invoices."}</p>
            {!search && <Button variant="outline" className="button button-secondary" onClick={openCreate}>Add customer</Button>}
          </div>
        ) : (
          <div className="table-scroll">
            <Table>
              <TableHeader><TableRow><TableHead>Customer</TableHead><TableHead>Contact</TableHead><TableHead>Address</TableHead><TableHead>Invoices</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell><div className="person-cell"><span className="avatar">{initials(customer.name)}</span><div><strong>{customer.name}</strong><small>Customer #{String(customer.id).padStart(3, "0")}</small></div></div></TableCell>
                    <TableCell><div className="contact-cell"><span><Icon name="mail" size={14} />{customer.email}</span><span><Icon name="phone" size={14} />{customer.phone || "No phone"}</span></div></TableCell>
                    <TableCell className="muted-cell">{customer.address || "—"}</TableCell>
                    <TableCell><span className="count-pill">{customer._count?.invoices || 0}</span></TableCell>
                    <TableCell><div className="row-actions"><Button variant="ghost" size="icon" className="action-button" onClick={() => openEdit(customer)} aria-label={`Edit ${customer.name}`}><Icon name="edit" size={17} /></Button><Button variant="ghost" size="icon" className="action-button danger" onClick={() => setDeleting(customer)} aria-label={`Delete ${customer.name}`}><Icon name="trash" size={17} /></Button></div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <Modal open={modalOpen} title={editing ? "Edit customer" : "Add customer"} description={editing ? "Update the customer information below." : "Enter the details for your new customer."} onClose={() => !saving && setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Label className="field field-full"><span>Full name *</span><Input autoFocus required minLength={2} maxLength={120} placeholder="e.g. Acme Studio" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Label>
            <Label className="field field-full"><span>Email address *</span><Input required type="email" maxLength={190} placeholder="hello@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Label>
            <Label className="field field-full"><span>Phone number</span><Input maxLength={40} placeholder="+381 60 123 4567" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Label>
            <Label className="field field-full"><span>Address</span><Textarea maxLength={500} rows={3} placeholder="Street, city, country" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></Label>
          </div>
          <div className="modal-actions"><Button variant="outline" className="button button-secondary" type="button" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</Button><Button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create customer"}</Button></div>
        </form>
      </Modal>

      <DeleteDialog open={Boolean(deleting)} title="Delete customer?" message={deleting?._count?.invoices ? "This customer still has invoices and cannot be deleted until those invoices are removed." : `This will permanently delete ${deleting?.name || "this customer"}. This action cannot be undone.`} busy={false} onCancel={() => setDeleting(null)} onConfirm={handleDelete} />
      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
