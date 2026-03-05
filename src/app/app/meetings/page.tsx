"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import AddMeetingDrawer from "@/components/AddMeetingDrawer";
import { supabase } from "@/lib/supabase";

type MeetingRow = {
  id: string;
  client_id: string;
  title: string;
  date: string;
  duration: number | null;
  summary: string | null;
  recording_url: string | null;
  action_items: string[] | null;
  created_at?: string;
  client?: { id: string; name: string } | null;
};

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("he-IL", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MeetingsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [meetings, setMeetings] = useState<MeetingRow[]>([]);
  const [clients, setClients] = useState<{ id: string; name: string }[]>([]);

  const [query, setQuery] = useState("");
  const [clientFilter, setClientFilter] = useState<string>("");
  const [openAdd, setOpenAdd] = useState(false);

  async function loadClients() {
    const { data } = await supabase
      .from("clients")
      .select("id,name")
      .order("created_at", { ascending: false });

    setClients((data ?? []) as { id: string; name: string }[]);
  }

  async function loadMeetings() {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("meetings")
      .select(
        "id,client_id,title,date,duration,summary,recording_url,action_items,created_at, client:clients(id,name)"
      )
      .order("date", { ascending: false });

    if (error) {
      setError(error.message);
      setMeetings([]);
      setLoading(false);
      return;
    }

    setMeetings((data ?? []) as MeetingRow[]);
    setLoading(false);
  }

  useEffect(() => {
    loadClients();
    loadMeetings();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return meetings.filter((m) => {
      if (clientFilter && m.client_id !== clientFilter) return false;

      if (!q) return true;

      const clientName = m.client?.name ?? "";

      return (
        (m.title ?? "").toLowerCase().includes(q) ||
        (m.summary ?? "").toLowerCase().includes(q) ||
        clientName.toLowerCase().includes(q)
      );
    });
  }, [meetings, query, clientFilter]);

  return (
    <>
      <PageHeader
        title="פגישות"
        subtitle="תיעוד פגישות, סיכומים ומשימות — הכל מקושר ללקוחות"
        action={
          <div className="flex items-center gap-2">
            <button className="btn-soft" onClick={loadMeetings} disabled={loading}>
              רענון
            </button>
            <button className="btn-primary" onClick={() => setOpenAdd(true)}>
              + פגישה חדשה
            </button>
          </div>
        }
      />

      <div className="mt-6">
        {/* filters */}
        <div className="panel flex flex-col lg:flex-row lg:items-end gap-3 lg:justify-between">
          <div className="flex-1">
            <p className="label">חיפוש</p>
            <input
              className="input mt-2"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="כותרת / שם לקוח / סיכום..."
            />
            <p className="helper mt-2">
              {loading ? "טוען..." : `${filtered.length} פגישות`}
            </p>
          </div>

          <div className="w-full lg:w-[320px]">
            <p className="label">פילטר לקוח</p>
            <select
              className="input mt-2"
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
            >
              <option value="">כל הלקוחות</option>

              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6">
          {error && (
            <div className="panel border border-[var(--color-border)] bg-[var(--color-rose-muted)] text-[var(--color-rose)]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">שגיאה: {error}</span>

                <button className="btn-soft" onClick={loadMeetings}>
                  נסה שוב
                </button>
              </div>
            </div>
          )}

          {!error && loading && (
            <div className="panel">
              <p className="text-sm text-[var(--color-text-muted)]">טוען פגישות…</p>
            </div>
          )}

          {!error && !loading && filtered.length === 0 && (
            <div className="panel">
              <h3 className="text-base font-extrabold text-[var(--color-text)]">
                אין פגישות עדיין
              </h3>

              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                הוסף פגישה ראשונה כדי להתחיל לצבור היסטוריה.
              </p>

              <div className="mt-4">
                <button className="btn-primary" onClick={() => setOpenAdd(true)}>
                  + פגישה חדשה
                </button>
              </div>
            </div>
          )}

          {!error && !loading && filtered.length > 0 && (
            <div className="card overflow-hidden">
              {filtered.map((m) => (
                <Link
                  key={m.id}
                  href={`/app/meetings/${m.id}`}
                  className="block px-5 py-4 bg-white border-b hover:bg-[#FAFAF9] transition-colors"
                  style={{ borderColor: "#F0EFED" }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[var(--color-text)]">
                        {m.title}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-text-muted)]">
                        <span>{fmtDate(m.date)}</span>

                        {m.duration ? <span>· {m.duration} דק׳</span> : null}

                        <span className="inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C9896A]" />

                          {m.client?.name ? (
                            <span>{m.client.name}</span>
                          ) : (
                            <span>לקוח: {m.client_id}</span>
                          )}
                        </span>
                      </div>

                      {m.summary ? (
                        <p className="mt-2 text-sm text-[var(--color-text-muted)] line-clamp-2 leading-relaxed">
                          {m.summary}
                        </p>
                      ) : null}

                      {m.action_items?.length ? (
                        <div className="mt-3">
                          <p className="text-xs font-bold text-[var(--color-text)]">
                            Action Items
                          </p>

                          <ul className="mt-1 space-y-1 text-sm text-[var(--color-text-muted)]">
                            {m.action_items.slice(0, 3).map((it, idx) => (
                              <li key={idx}>• {it}</li>
                            ))}

                            {m.action_items.length > 3 ? (
                              <li className="text-xs">
                                + עוד {m.action_items.length - 3}
                              </li>
                            ) : null}
                          </ul>
                        </div>
                      ) : null}
                    </div>

                    <div className="shrink-0 flex flex-col items-end gap-2">
                      {m.recording_url ? (
                        <a
                          className="btn-soft"
                          href={m.recording_url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          הקלטה
                        </a>
                      ) : (
                        <span className="text-xs text-[var(--color-text-muted)]">
                          ללא הקלטה
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <AddMeetingDrawer
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onSaved={loadMeetings}
        defaultClientId={clientFilter || null}
      />
    </>
  );
}