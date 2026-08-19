"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DeleteDialog } from "../../components/DeleteDialog";
import { Icon } from "../../components/Icon";
import { LoadingState } from "../../components/LoadingState";
import { Modal } from "../../components/Modal";
import { useSettings } from "../../components/SettingsProvider";
import { Toast } from "../../components/Toast";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Textarea } from "../../components/ui/textarea";
import { api } from "../../lib/api";
import { formatCurrency } from "../../lib/format";

const emptyForm = { name: "", description: "", type: "SERVICE", unitPrice: "" };

export default function CatalogPage() {
  const { settings } = useSettings();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const loadItems = useCallback(async () => {
    try {
      const response = await api.catalogItems.list();
      setItems(response.data);
    } catch (error) {
      setToast({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadItems(); }, [loadItems]);

  const filteredItems = useMemo(() => {
    const term = search.toLowerCase().trim();
    return items.filter((item) => {
      const matchesSearch = !term || item.name.toLowerCase().includes(term) || item.description?.toLowerCase().includes(term);
      return matchesSearch && (typeFilter === "ALL" || item.type === typeFilter);
    });
  }, [items, search, typeFilter]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setForm({ name: item.name, description: item.description || "", type: item.type, unitPrice: String(item.unitPrice) });
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.catalogItems.update(editing.id, form);
        setToast({ type: "success", message: "Product or service updated" });
      } else {
        await api.catalogItems.create(form);
        setToast({ type: "success", message: "Product or service created" });
      }
      setModalOpen(false);
      await loadItems();
    } catch (error) {
      setToast({ type: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await api.catalogItems.remove(deleting.id);
      setDeleting(null);
      setToast({ type: "success", message: "Catalog item deleted; historical invoices were preserved" });
      await loadItems();
    } catch (error) {
      setDeleting(null);
      setToast({ type: "error", message: error.message });
    }
  }

  if (loading) return <LoadingState label="Loading products and services..." />;

  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div><p className="eyebrow">Catalog</p><h1>Products & services</h1><p>Manage the items that can be added to customer invoices.</p></div>
        <Button className="button button-primary" onClick={openCreate}><Icon name="plus" size={18} /> Add item</Button>
      </div>

      <section className="panel data-panel">
        <div className="table-toolbar toolbar-wrap">
          <div className="search-field"><Icon name="search" size={18} /><Input aria-label="Search products and services" placeholder="Search the catalog..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
          <div className="filter-group" aria-label="Filter catalog by type">
            {["ALL", "PRODUCT", "SERVICE"].map((type) => <Button variant="ghost" size="sm" key={type} className={typeFilter === type ? "active" : ""} onClick={() => setTypeFilter(type)}>{type === "ALL" ? "All" : type === "PRODUCT" ? "Products" : "Services"}</Button>)}
          </div>
          <span className="record-count">{filteredItems.length} {filteredItems.length === 1 ? "item" : "items"}</span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="empty-state">
            <span><Icon name="catalog" size={26} /></span><h3>{search || typeFilter !== "ALL" ? "No matching items" : "Your catalog is empty"}</h3>
            <p>{search || typeFilter !== "ALL" ? "Adjust your search or type filter." : "Add a product or service before creating an invoice."}</p>
            {!search && typeFilter === "ALL" && <Button variant="outline" className="button button-secondary" onClick={openCreate}>Add item</Button>}
          </div>
        ) : (
          <div className="table-scroll">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Description</TableHead><TableHead>Used</TableHead><TableHead className="align-right">Unit price</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
              <TableBody>
                {filteredItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell><div className="catalog-name-cell"><span className={`catalog-item-icon ${item.type.toLowerCase()}`}><Icon name="catalog" size={16} /></span><strong>{item.name}</strong></div></TableCell>
                    <TableCell><span className={`catalog-type type-${item.type.toLowerCase()}`}>{item.type === "PRODUCT" ? "Product" : "Service"}</span></TableCell>
                    <TableCell className="muted-cell">{item.description || "—"}</TableCell>
                    <TableCell><span className="count-pill">{item._count?.invoiceItems || 0}</span></TableCell>
                    <TableCell className="align-right amount-cell">{formatCurrency(item.unitPrice, settings.currency)}</TableCell>
                    <TableCell><div className="row-actions"><Button variant="ghost" size="icon" className="action-button" onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`}><Icon name="edit" size={17} /></Button><Button variant="ghost" size="icon" className="action-button danger" onClick={() => setDeleting(item)} aria-label={`Delete ${item.name}`}><Icon name="trash" size={17} /></Button></div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <Modal open={modalOpen} title={editing ? "Edit catalog item" : "Add product or service"} description="Set the default information used when this item is added to an invoice." onClose={() => !saving && setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Label className="field"><span>Name *</span><Input autoFocus required minLength={2} maxLength={120} placeholder="e.g. Design consultation" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Label>
            <Label className="field"><span>Type *</span><Select required value={form.type} onValueChange={(value) => setForm({ ...form, type: value })}><SelectTrigger className="field-select"><SelectValue>{form.type === "PRODUCT" ? "Product" : "Service"}</SelectValue></SelectTrigger><SelectContent><SelectItem value="PRODUCT">Product</SelectItem><SelectItem value="SERVICE">Service</SelectItem></SelectContent></Select></Label>
            <Label className="field field-full"><span>Unit price ({settings.currency}) *</span><Input required type="number" min="0.01" max="9999999999.99" step="0.01" placeholder="0.00" value={form.unitPrice} onChange={(event) => setForm({ ...form, unitPrice: event.target.value })} /></Label>
            <Label className="field field-full"><span>Description</span><Textarea maxLength={500} rows={3} placeholder="Describe the product or service" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></Label>
          </div>
          <div className="modal-actions"><Button variant="outline" className="button button-secondary" type="button" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</Button><Button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create item"}</Button></div>
        </form>
      </Modal>

      <DeleteDialog open={Boolean(deleting)} title="Delete catalog item?" message={`This removes ${deleting?.name || "this item"} from the catalog. Existing invoice line items keep their saved name, type, and price.`} busy={false} onCancel={() => setDeleting(null)} onConfirm={handleDelete} />
      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
