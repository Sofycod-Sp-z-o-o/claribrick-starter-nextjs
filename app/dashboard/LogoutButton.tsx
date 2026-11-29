"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  async function onClick() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "8px 14px",
        borderRadius: "var(--md-sys-shape-corner-full)",
        border: "1px solid var(--md-sys-color-outline-variant)",
        background: "transparent",
        cursor: "pointer",
      }}
    >
      Sign out
    </button>
  );
}
