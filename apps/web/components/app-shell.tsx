import Link from "next/link";
import type { ReactNode } from "react";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/operations", label: "Operations" },
  { href: "/settings", label: "Settings" }
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="shell-header">
        <div className="shell-brand">
          <p className="brand-kicker">ExonScale</p>
          <h1>Automation Control Surface</h1>
        </div>
        <nav aria-label="Primary">
          <ul className="shell-nav">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="shell-main">{children}</main>
      <footer className="shell-footer">
        <p>Foundation baseline for ExonScale automation products.</p>
      </footer>
    </div>
  );
}
