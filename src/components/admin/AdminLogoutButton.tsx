"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.replace("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="btn-press inline-flex cursor-pointer items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-85 disabled:opacity-50"
      style={{
        backgroundColor: "var(--surface-glass)",
        border: "1px solid var(--surface-border)",
        color: "var(--text-primary)",
      }}
    >
      {loading ? "Keluar..." : "Keluar Admin"}
    </button>
  );
}
