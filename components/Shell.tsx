import type { ReactNode } from "react";
import Link from "next/link";
import { ThemeSwitch } from "./ThemeSwitch";

const barStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "12px 20px",
  background: "var(--md-sys-color-surface)",
  borderBottom: "1px solid var(--md-sys-color-outline-variant)",
};

const navStyle = {
  display: "flex",
  gap: 16,
  padding: "8px 20px",
  background: "var(--md-sys-color-surface-variant)",
};

/** Top app bar: product name on the left, theme switch on the right. */
export function TopAppBar({ title = "Claribrick starter" }: { title?: string }) {
  return (
    <header style={barStyle}>
      <strong style={{ fontSize: "var(--md-sys-typescale-title-large-size)" }}>{title}</strong>
      <ThemeSwitch />
    </header>
  );
}

/** A plain horizontal nav bar. On a wider shell this would become a side nav rail; kept simple here. */
export function NavRail({ items }: { items: { href: string; label: string }[] }) {
  return (
    <nav style={navStyle} aria-label="Primary">
      {items.map((item) => (
        <Link key={item.href} href={item.href} style={{ color: "var(--md-sys-color-on-surface-variant)" }}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Page shell wrapping the top app bar, nav, and content area. */
export function Shell({ children, nav }: { children: ReactNode; nav?: { href: string; label: string }[] }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <TopAppBar />
      {nav ? <NavRail items={nav} /> : null}
      <main style={{ flex: 1, padding: 24 }}>{children}</main>
    </div>
  );
}

/** Empty-state component: an icon-free message plus an optional action, for any list or page with nothing to show. */
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "48px 24px",
        borderRadius: "var(--md-sys-shape-corner-large)",
        border: "1px dashed var(--md-sys-color-outline-variant)",
        color: "var(--md-sys-color-on-surface-variant)",
      }}
    >
      <p
        style={{
          fontSize: "var(--md-sys-typescale-title-medium-size)",
          margin: "0 0 8px",
          color: "var(--md-sys-color-on-surface)",
        }}
      >
        {title}
      </p>
      {description ? <p style={{ margin: "0 0 16px" }}>{description}</p> : null}
      {action}
    </div>
  );
}
