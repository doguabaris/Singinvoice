"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "./Icon";
import { useSettings } from "./SettingsProvider";

const navigation = [
  { href: "/", label: "Overview", icon: "dashboard" },
  { href: "/customers", label: "Customers", icon: "customers" },
  { href: "/catalog", label: "Products & services", icon: "catalog" },
  { href: "/invoices", label: "Invoices", icon: "invoice" },
];

export function AppShell({ children }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { settings } = useSettings();

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark"><Icon name="invoice" size={22} /></span>
          <span>Singinvoice</span>
        </div>

        <nav className="main-nav" aria-label="Main navigation">
          <p className="nav-label">Workspace</p>
          {navigation.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${active ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <Link href="/settings" className={`sidebar-note settings-shortcut ${pathname.startsWith("/settings") ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
          <span className="note-icon"><Icon name="settings" size={17} /></span>
          <div>
            <strong>Settings</strong>
            <small>{settings.companyName} · {settings.currency}</small>
          </div>
          <Icon name="arrow" size={15} />
        </Link>
      </aside>

      {menuOpen && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}

      <div className="content-shell">
        <header className="mobile-header">
          <button className="icon-button" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <div className="brand compact">
            <span className="brand-mark"><Icon name="invoice" size={19} /></span>
            <span>Singinvoice</span>
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
