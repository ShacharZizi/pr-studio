"use client";

import { useEffect, useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ClientCard from "@/components/ClientCard";
import AddClientDrawer from "@/components/AddClientDrawer";
import { supabase, type Client } from "@/lib/supabase";

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [openAdd, setOpenAdd] = useState(false);

  async function loadClients() {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setClients([]);
      setLoading(false);
      return;
    }

    setClients((data ?? []) as Client[]);
    setLoading(false);
  }

  useEffect(() => {
    loadClients();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;

    return clients.filter((c) => {
      return (
        c.name.toLowerCase().includes(q) ||
        (c.category ?? "").toLowerCase().includes(q) ||
        (c.status ?? "").toLowerCase().includes(q) ||
        (c.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [clients, query]);

  return (
    <>
      <PageHeader
        title="הלקוחות שלי"
        subtitle="ניהול לקוחות, מעקב פעילות ויצירת לקוחות חדשים"
        action={
          <div className="flex items-center gap-2">
            <button
              className="btn-ghost"
              type="button"
              onClick={() => setView((v) => (v === "grid" ? "list" : "grid"))}
              title={view === "grid" ? "תצוגת רשימה" : "תצוגת גריד"}
            >
              {view === "grid" ? "רשימה" : "גריד"}
            </button>

            <button
              className="btn-primary"
              type="button"
              onClick={() => setOpenAdd(true)}
            >
              + לקוח חדש
            </button>
          </div>
        }
      />

      <div className="mt-6">
        {/* Controls */}
        <div className="panel flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
          <div className="flex-1">
            <input
              className="input"
              placeholder="חיפוש לפי שם / קטגוריה / סטטוס / תיאור..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <p className="helper mt-2">
              {loading ? "טוען..." : `${filtered.length} לקוחות`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="btn-soft"
              type="button"
              onClick={loadClients}
              disabled={loading}
            >
              רענון
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="mt-6">
          {error && (
            <div className="panel border border-[var(--color-border)] bg-[var(--color-rose-muted)] text-[var(--color-rose)]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">שגיאה: {error}</span>
                <button className="btn-soft" onClick={loadClients}>
                  נסה שוב
                </button>
              </div>
            </div>
          )}

          {!error && loading && (
            <div className="panel">
              <p className="text-sm text-[var(--color-text-muted)]">טוען לקוחות…</p>
            </div>
          )}

          {!error && !loading && filtered.length === 0 && (
            <div className="panel">
              <h3 className="text-base font-extrabold text-[var(--color-text)]">
                אין עדיין לקוחות
              </h3>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                לחץ על “לקוח חדש” כדי להוסיף את הלקוח הראשון.
              </p>

              <div className="mt-4">
                <button className="btn-primary" onClick={() => setOpenAdd(true)}>
                  + לקוח חדש
                </button>
              </div>
            </div>
          )}

          {!error && !loading && filtered.length > 0 && view === "grid" && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((client) => (
                <ClientCard
                  key={client.id}
                  client={client}
                  lastActivity={null}
                  view="grid"
                />
              ))}
            </div>
          )}

          {!error && !loading && filtered.length > 0 && view === "list" && (
            <div className="card overflow-hidden">
              {filtered.map((client) => (
                <ClientCard
                  key={client.id}
                  client={client}
                  lastActivity={null}
                  view="list"
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <AddClientDrawer
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onSaved={loadClients}
      />
    </>
  );
}