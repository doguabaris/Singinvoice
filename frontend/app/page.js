"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { LoadingState } from "../components/LoadingState";
import { useSettings } from "../components/SettingsProvider";
import { StatusBadge } from "../components/StatusBadge";
import { Button, buttonVariants } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { api } from "../lib/api";
import { formatCurrency, formatDate, initials } from "../lib/format";
import { cn } from "../lib/utils";

export default function DashboardPage() {
  const { settings } = useSettings();
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.customers.list(), api.invoices.list()])
      .then(([customerResponse, invoiceResponse]) => {
        setCustomers(customerResponse.data);
        setInvoices(invoiceResponse.data);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const summary = useMemo(() => {
    const paid = invoices
      .filter((invoice) => invoice.status === "PAID")
      .reduce((total, invoice) => total + Number(invoice.totalAmount), 0);
    const outstanding = invoices
      .filter((invoice) => invoice.status === "UNPAID")
      .reduce((total, invoice) => total + Number(invoice.totalAmount), 0);
    return { paid, outstanding };
  }, [invoices]);

  if (loading) return <LoadingState label="Preparing your overview..." />;

  return (
    <div className="page-wrap">
      <div className="page-heading dashboard-heading">
        <div>
          <p className="eyebrow">Workspace overview</p>
          <h1>Good to see you.</h1>
          <p>Here is a clear snapshot of your customer and invoice activity.</p>
        </div>
        <Link className={cn(buttonVariants(), "button button-primary")} href="/invoices"><Icon name="plus" size={18} /> New invoice</Link>
      </div>

      {error && (
        <div className="alert-box">
          <Icon name="alert" />
          <div><strong>Could not load the dashboard</strong><p>{error}. Make sure the API and database are running.</p></div>
        </div>
      )}

      <section className="metric-grid" aria-label="Account summary">
        <Card className="metric-card">
          <div className="metric-top"><span className="metric-icon teal"><Icon name="customers" /></span><span className="metric-note">Total</span></div>
          <p>Customers</p><strong>{customers.length}</strong><small>Active customer records</small>
        </Card>
        <Card className="metric-card">
          <div className="metric-top"><span className="metric-icon violet"><Icon name="invoice" /></span><span className="metric-note">All time</span></div>
          <p>Invoices</p><strong>{invoices.length}</strong><small>Invoices in your workspace</small>
        </Card>
        <Card className="metric-card">
          <div className="metric-top"><span className="metric-icon green"><Icon name="trend" /></span><span className="metric-note positive">Collected</span></div>
          <p>Paid revenue</p><strong>{formatCurrency(summary.paid, settings.currency)}</strong><small>From paid invoices</small>
        </Card>
        <Card className="metric-card">
          <div className="metric-top"><span className="metric-icon amber"><Icon name="clock" /></span><span className="metric-note warning">Pending</span></div>
          <p>Outstanding</p><strong>{formatCurrency(summary.outstanding, settings.currency)}</strong><small>Awaiting payment</small>
        </Card>
      </section>

      <div className="dashboard-grid">
        <section className="panel recent-panel">
          <div className="panel-heading">
            <div><h2>Recent invoices</h2><p>Your latest billing activity</p></div>
            <Link href="/invoices" className="text-link">View all <Icon name="arrow" size={16} /></Link>
          </div>
          {invoices.length === 0 ? (
            <div className="empty-state compact-empty">
              <span><Icon name="invoice" /></span><h3>No invoices yet</h3><p>Create your first invoice to see it here.</p>
              <Link href="/invoices" className={cn(buttonVariants({ variant: "outline" }), "button button-secondary")}>Create invoice</Link>
            </div>
          ) : (
            <div className="table-scroll">
              <Table>
                <TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Customer</TableHead><TableHead>Due date</TableHead><TableHead>Status</TableHead><TableHead className="align-right">Amount</TableHead></TableRow></TableHeader>
                <TableBody>
                  {invoices.slice(0, 5).map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell><Link className="invoice-detail-link" href={`/invoices/${invoice.id}`}><strong className="invoice-number">{invoice.invoiceNumber}</strong><small>{formatDate(invoice.issueDate)} · View details</small></Link></TableCell>
                      <TableCell><div className="person-cell"><span className="avatar small">{initials(invoice.customer.name)}</span>{invoice.customer.name}</div></TableCell>
                      <TableCell>{formatDate(invoice.dueDate)}</TableCell>
                      <TableCell><StatusBadge status={invoice.status} /></TableCell>
                      <TableCell className="align-right amount-cell">{formatCurrency(invoice.totalAmount, settings.currency)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>

        <aside className="panel quick-panel">
          <div className="panel-heading"><div><h2>Quick actions</h2><p>Keep your records moving</p></div></div>
          <div className="quick-list">
            <Link href="/customers" className="quick-action">
              <span className="quick-icon teal"><Icon name="customers" /></span>
              <div><strong>Add a customer</strong><small>Create a new customer record</small></div><Icon name="arrow" size={17} />
            </Link>
            <Link href="/invoices" className="quick-action">
              <span className="quick-icon violet"><Icon name="invoice" /></span>
              <div><strong>Create an invoice</strong><small>Bill an existing customer</small></div><Icon name="arrow" size={17} />
            </Link>
            <Link href="/catalog" className="quick-action">
              <span className="quick-icon teal"><Icon name="catalog" /></span>
              <div><strong>Manage catalog</strong><small>Add products and services</small></div><Icon name="arrow" size={17} />
            </Link>
          </div>
          <div className="workspace-summary">
            <div className="summary-ring"><span>{invoices.filter((item) => item.status === "PAID").length}</span><small>paid</small></div>
            <div><strong>Payment overview</strong><p>{invoices.length ? `${invoices.filter((item) => item.status === "PAID").length} of ${invoices.length} invoices are paid.` : "Payment activity will appear here."}</p></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
