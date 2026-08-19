"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "../../../components/Icon";
import { LoadingState } from "../../../components/LoadingState";
import { useSettings } from "../../../components/SettingsProvider";
import { StatusBadge } from "../../../components/StatusBadge";
import { Button, buttonVariants } from "../../../components/ui/button";
import { api } from "../../../lib/api";
import { formatCurrency, formatDate, initials } from "../../../lib/format";
import { cn } from "../../../lib/utils";

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const { settings } = useSettings();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api.invoices
      .get(id)
      .then((response) => {
        if (active) setInvoice(response.data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function downloadPdf() {
    const { jsPDF } = await import("jspdf");
    const document = new jsPDF({ unit: "mm", format: "a4" });
    const margin = 18;
    const pageWidth = document.internal.pageSize.getWidth();
    const money = (value) => `${settings.currency} ${Number(value).toFixed(2)}`;
    let y = 20;

    document.setTextColor(51, 51, 51);
    document.setFont("helvetica", "bold");
    document.setFontSize(18);
    document.text(settings.companyName || "Singinvoice", margin, y);
    document.setFont("helvetica", "normal");
    document.setFontSize(9);
    document.setTextColor(102, 116, 125);
    y += 6;
    [settings.address, settings.email, settings.phone, settings.taxNumber].filter(Boolean).forEach((line) => {
      document.text(String(line), margin, y);
      y += 4.5;
    });

    y = Math.max(y + 8, 48);
    document.setTextColor(61, 157, 107);
    document.setFont("helvetica", "bold");
    document.setFontSize(10);
    document.text("INVOICE", margin, y);
    document.setTextColor(51, 51, 51);
    document.setFontSize(22);
    document.text(invoice.invoiceNumber, margin, y + 9);
    document.setFontSize(10);
    document.text(money(invoice.totalAmount), pageWidth - margin, y + 9, { align: "right" });

    y += 23;
    document.setFontSize(9);
    document.setFont("helvetica", "bold");
    document.text("BILLED TO", margin, y);
    document.text("INVOICE DETAILS", 112, y);
    document.setFont("helvetica", "normal");
    document.setTextColor(80, 92, 102);
    document.text(invoice.customer.name, margin, y + 6);
    document.text(invoice.customer.email, margin, y + 11);
    if (invoice.customer.phone) document.text(invoice.customer.phone, margin, y + 16);
    if (invoice.customer.address) document.text(document.splitTextToSize(invoice.customer.address, 75), margin, y + 21);
    document.text(`Issued: ${formatDate(invoice.issueDate)}`, 112, y + 6);
    document.text(`Due: ${formatDate(invoice.dueDate)}`, 112, y + 11);
    document.text(`Status: ${invoice.status}`, 112, y + 16);

    y += 37;
    const drawHeader = () => {
      document.setFillColor(228, 241, 255);
      document.roundedRect(margin, y - 5, pageWidth - margin * 2, 9, 2, 2, "F");
      document.setTextColor(79, 90, 108);
      document.setFont("helvetica", "bold");
      document.setFontSize(8);
      document.text("ITEM", margin + 3, y);
      document.text("TYPE", 105, y);
      document.text("QTY", 135, y, { align: "right" });
      document.text("UNIT PRICE", 165, y, { align: "right" });
      document.text("TOTAL", pageWidth - margin - 3, y, { align: "right" });
      y += 9;
    };

    drawHeader();
    invoice.items.forEach((item) => {
      if (y > 272) {
        document.addPage();
        y = 20;
        drawHeader();
      }
      document.setTextColor(51, 51, 51);
      document.setFont("helvetica", "bold");
      document.setFontSize(9);
      document.text(document.splitTextToSize(item.itemName, 75), margin + 3, y);
      document.setFont("helvetica", "normal");
      document.setTextColor(80, 92, 102);
      document.text(item.itemType === "PRODUCT" ? "Product" : "Service", 105, y);
      document.text(Number(item.quantity).toFixed(2), 135, y, { align: "right" });
      document.text(money(item.unitPrice), 165, y, { align: "right" });
      document.setFont("helvetica", "bold");
      document.text(money(item.lineTotal), pageWidth - margin - 3, y, { align: "right" });
      y += 9;
    });

    y += 5;
    document.setFillColor(237, 255, 247);
    document.roundedRect(112, y - 6, pageWidth - margin - 112, 14, 3, 3, "F");
    document.setTextColor(51, 51, 51);
    document.setFont("helvetica", "bold");
    document.setFontSize(11);
    document.text("TOTAL", 117, y + 2);
    document.text(money(invoice.totalAmount), pageWidth - margin - 3, y + 2, { align: "right" });
    document.save(`${invoice.invoiceNumber.replace(/[^a-z0-9-_]/gi, "-")}.pdf`);
  }

  if (loading) return <LoadingState label="Loading invoice details..." />;

  if (error || !invoice) {
    return (
      <div className="page-wrap detail-state-page">
        <div className="empty-state detail-empty-state">
          <span><Icon name="alert" size={26} /></span>
          <h1>Invoice not found</h1>
          <p>{error || "This invoice is no longer available."}</p>
          <Link className={cn(buttonVariants({ variant: "outline" }), "button button-secondary")} href="/invoices">Back to invoices</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap invoice-detail-page">
      <Link className="back-link" href="/invoices"><Icon className="back-icon" name="arrow" size={16} /> Back to invoices</Link>

      <div className="page-heading detail-heading">
        <div>
          <p className="eyebrow">Invoice details</p>
          <div className="detail-title-row">
            <h1>{invoice.invoiceNumber}</h1>
            <StatusBadge status={invoice.status} />
          </div>
          <p>Complete billing and customer information for this invoice.</p>
        </div>
        <div className="detail-page-actions">
          <Link className={cn(buttonVariants(), "button button-primary")} href={`/invoices/edit/${invoice.id}`}><Icon name="edit" size={16} /> Edit invoice</Link>
          <Button variant="outline" className="button button-secondary" type="button" onClick={downloadPdf}><Icon name="download" size={16} /> Download PDF</Button>
          <Button variant="outline" className="button button-secondary" type="button" onClick={() => window.print()}><Icon name="print" size={16} /> Print</Button>
        </div>
      </div>

      <div className="invoice-detail-grid">
        <section className="panel invoice-document">
          <div className="invoice-document-heading">
            <div>
              <span className="detail-label">Total amount</span>
              <strong>{formatCurrency(invoice.totalAmount, settings.currency)}</strong>
            </div>
            <span className="invoice-detail-mark"><Icon name="invoice" size={25} /></span>
          </div>

          <div className="detail-data-grid">
            <div className="detail-data-item">
              <span className="detail-label">Invoice number</span>
              <strong>{invoice.invoiceNumber}</strong>
            </div>
            <div className="detail-data-item">
              <span className="detail-label">Status</span>
              <StatusBadge status={invoice.status} />
            </div>
            <div className="detail-data-item">
              <span className="detail-label">Issue date</span>
              <strong>{formatDate(invoice.issueDate)}</strong>
            </div>
            <div className="detail-data-item">
              <span className="detail-label">Due date</span>
              <strong>{formatDate(invoice.dueDate)}</strong>
            </div>
          </div>

          <div className="record-timestamps">
            <span>Issued by {settings.companyName}</span>
            <span>Created {formatDate(invoice.createdAt)}</span>
            <span>Last updated {formatDate(invoice.updatedAt)}</span>
          </div>
        </section>

        <aside className="panel invoice-customer-card">
          <p className="eyebrow">Billed to</p>
          <div className="detail-customer-heading">
            <span className="avatar detail-avatar">{initials(invoice.customer.name)}</span>
            <div>
              <h2>{invoice.customer.name}</h2>
              <small>Customer #{String(invoice.customer.id).padStart(3, "0")}</small>
            </div>
          </div>

          <div className="customer-detail-list">
            <div><span className="detail-contact-icon"><Icon name="mail" size={16} /></span><div><span className="detail-label">Email</span><a href={`mailto:${invoice.customer.email}`}>{invoice.customer.email}</a></div></div>
            <div><span className="detail-contact-icon"><Icon name="phone" size={16} /></span><div><span className="detail-label">Phone</span><strong>{invoice.customer.phone || "Not provided"}</strong></div></div>
            <div><span className="detail-contact-icon"><Icon name="customers" size={16} /></span><div><span className="detail-label">Address</span><strong>{invoice.customer.address || "Not provided"}</strong></div></div>
          </div>
        </aside>
      </div>

      <section className="panel invoice-items-detail">
        <div className="panel-heading"><div><h2>Invoice items</h2><p>Products and services included in this invoice</p></div><span className="count-pill">{invoice.items.length}</span></div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Item</th><th>Type</th><th className="align-right">Quantity</th><th className="align-right">Unit price</th><th className="align-right">Line total</th></tr></thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.itemName}</strong>{!item.catalogItemId && <small>Archived catalog item</small>}</td>
                  <td><span className={`catalog-type type-${item.itemType.toLowerCase()}`}>{item.itemType === "PRODUCT" ? "Product" : "Service"}</span></td>
                  <td className="align-right">{Number(item.quantity).toLocaleString("en-US", { maximumFractionDigits: 2 })}</td>
                  <td className="align-right">{formatCurrency(item.unitPrice, settings.currency)}</td>
                  <td className="align-right amount-cell">{formatCurrency(item.lineTotal, settings.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="invoice-detail-total"><span>Total</span><strong>{formatCurrency(invoice.totalAmount, settings.currency)}</strong></div>
      </section>
    </div>
  );
}
