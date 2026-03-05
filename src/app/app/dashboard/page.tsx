"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { supabase } from "@/lib/supabase";

type ClientRow = {
  id: string;
  name: string;
  industry?: string | null;
  status?: string | null;
  created_at?: string;
};

type MeetingRow = {
  id: string;
  client_id: string;
  title: string;
  date: string;
  duration: number | null;
  created_at?: string;
  client?: { id: string; name: string } | null;
};

function fmtDateShort(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit" });
}

function fmtDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("he-IL", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function firstLetter(name?: string) {
  const t = (name ?? "").trim();
  return t ? t[0] : "•";
}

function statusBadge(status?: string | null) {
  const s = (status ?? "").toLowerCase();
  if (s === "active") return <span className="badge-good">Active</span>;
  if (s === "paused") return <span className="badge-warn">Paused</span>;
  if (!s) return <span className="badge">ללא סטטוס</span>;
  return <span className="badge">{status}</span>;
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [clients, setClients] = useState<ClientRow[]>([]);
  const [meetings, setMeetings] = useState<MeetingRow[]>([]);

  async function load() {
    setLoading(true);
    setErr(null);

    try {
      const [{ data: clientsData, error: clientsErr }, { data: meetingsData, error: meetingsErr }] =
        await Promise.all([
          supabase
            .from("clients")
            .select("id,name,industry,status,created_at")
            .order("created_at", { ascending: false })
            .limit(8),

          supabase
            .from("meetings")
            .select("id,client_id,title,date,duration,created_at, client:clients(id,name)")
            .order("date", { ascending: false })
            .limit(6),
        ]);

      if (clientsErr) throw new Error(clientsErr.message);
      if (meetingsErr) throw new Error(meetingsErr.message);

      setClients((clientsData ?? []) as ClientRow[]);
      setMeetings((meetingsData ?? []) as MeetingRow[]);
    } catch (e: any) {
      setErr(e?.message ?? "שגיאה לא צפויה");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const totalClients = clients.length;
    const activeClients = clients.filter((c) => (c.status ?? "").toLowerCase() === "active").length;

    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);

    const meetingsLast7 = meetings.filter((m) => {
      const dt = new Date(m.date);
      return dt >= weekAgo && dt <= now;
    }).length;

    const lastTouch = meetings[0]?.date ?? null;

    return { totalClients, activeClients, meetingsLast7, lastTouch };
  }, [clients, meetings]);

  return (
    <>
      <PageHeader
        title="דשבורד"
        subtitle="תמונה מהירה של מה קורה + קיצורי דרך"
        action={
          <div className="flex items-center gap-2">
            <button className="btn-soft" onClick={load} disabled={loading}>
              רענון
            </button>
            <Link className="btn-primary" href="/app/clients">
              + לקוח חדש
            </Link>
          </div>
        }
      />

      <div className="mt-6">
        {err && (
          <div
            className="panel"
            style={{
              borderColor: "rgba(239,68,68,0.25)",
              background: "rgba(239,68,68,0.06)",
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-extrabold" style={{ color: "#ef4444" }}>
                שגיאה: {err}
              </span>
              <button className="btn-soft" onClick={load}>
                נסה שוב
              </button>
            </div>
          </div>
        )}

        {/* Top summary strip */}
        <div className="card p-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-sm font-black">ברוך הבא 👋</p>
              <p className="helper mt-1">
                ניהול לקוחות + פגישות + תיעוד — ובקרוב גם Agent בתוך כרטיס לקוח.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link className="btn-soft" href="/app/clients">
                לקוחות
              </Link>
              <Link className="btn-soft" href="/app/meetings">
                פגישות
              </Link>
              <Link className="btn-soft" href="/app/week">
                השבוע שלי
              </Link>
              <Link className="btn-soft" href="/app/reports">
                דוחות
              </Link>
            </div>
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="card p-5">
            <p className="label">לקוחות (נטען)</p>
            <div className="mt-2 flex items-end justify-between gap-3">
              <p className="text-3xl font-black">{stats.totalClients}</p>
              <span className="badge">אחרונים</span>
            </div>
            <p className="helper mt-2">הדשבורד מציג את 8 הלקוחות האחרונים.</p>
          </div>

          <div className="card p-5">
            <p className="label">פעילים</p>
            <div className="mt-2 flex items-end justify-between gap-3">
              <p className="text-3xl font-black">{stats.activeClients}</p>
              {stats.activeClients > 0 ? <span className="badge-good">Active</span> : <span className="badge">—</span>}
            </div>
            <p className="helper mt-2">מבוסס על השדה status (אם קיים).</p>
          </div>

          <div className="card p-5">
            <p className="label">פגישות (7 ימים)</p>
            <div className="mt-2 flex items-end justify-between gap-3">
              <p className="text-3xl font-black">{stats.meetingsLast7}</p>
              {stats.meetingsLast7 > 0 ? <span className="badge-warn">שבוע</span> : <span className="badge">שבוע</span>}
            </div>
            <p className="helper mt-2">
              {stats.lastTouch ? `פגישה אחרונה: ${fmtDateShort(stats.lastTouch)}` : "אין פגישות עדיין"}
            </p>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          {/* Quick box */}
          <div className="panel lg:col-span-1">
            <p className="text-sm font-black">פעולות מהירות</p>
            <p className="helper mt-1">מה שעושים הכי הרבה — תמיד זמין.</p>

            <div className="mt-4 grid grid-cols-1 gap-2">
              <Link className="btn-primary w-full" href="/app/clients">
                + לקוח
              </Link>
              <Link className="btn-soft w-full" href="/app/meetings">
                + פגישה
              </Link>
              <Link className="btn-soft w-full" href="/app/reports">
                דוח מצב
              </Link>
            </div>

            <div
              className="mt-5 rounded-2xl border p-4"
              style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
            >
              <p className="text-sm font-extrabold">בקרוב</p>
              <p className="helper mt-1">
                Agent בתוך כרטיס לקוח: “סכם לי מה עשינו”, “מה משימות פתוחות”, “מה הצעד הבא”.
              </p>
            </div>
          </div>

          {/* Right big panel */}
          <div className="panel lg:col-span-2">
            {/* Recent clients */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-black">לקוחות אחרונים</p>
                <p className="helper mt-1">כניסה מהירה לכרטיס לקוח.</p>
              </div>
              <Link className="btn-ghost" href="/app/clients">
                לכל הלקוחות →
              </Link>
            </div>

            <div className="mt-4">
              {loading ? (
                <div className="helper">טוען…</div>
              ) : clients.length === 0 ? (
                <div className="rounded-2xl border p-4" style={{ borderColor: "var(--border)" }}>
                  <p className="text-sm font-extrabold">אין לקוחות עדיין</p>
                  <p className="helper mt-1">הוסף לקוח ראשון כדי להתחיל.</p>
                  <div className="mt-3">
                    <Link href="/app/clients" className="btn-primary">
                      + הוסף לקוח
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border bg-white overflow-hidden" style={{ borderColor: "var(--border)" }}>
                  {clients.map((c, idx) => (
                    <Link
                      key={c.id}
                      href={`/app/clients/${c.id}`}
                      className="block px-4 py-4 transition"
                      style={{
                        borderTop: idx === 0 ? "none" : `1px solid var(--border)`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="h-10 w-10 rounded-2xl flex items-center justify-center font-black"
                            style={{
                              background: "rgba(201,137,106,0.16)",
                              color: "var(--brand-2)",
                              border: "1px solid rgba(201,137,106,0.22)",
                            }}
                          >
                            {firstLetter(c.name)}
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-extrabold truncate">{c.name}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              {c.industry ? <span className="badge">{c.industry}</span> : null}
                              {statusBadge(c.status)}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="helper">{c.created_at ? `נוצר: ${fmtDateShort(c.created_at)}` : ""}</p>
                          <p className="text-xs font-bold text-muted">פתח כרטיס</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent meetings */}
            <div className="mt-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-black">פגישות אחרונות</p>
                  <p className="helper mt-1">גישה מהירה להיסטוריה.</p>
                </div>
                <Link className="btn-ghost" href="/app/meetings">
                  לכל הפגישות →
                </Link>
              </div>

              <div className="mt-4">
                {loading ? (
                  <div className="helper">טוען…</div>
                ) : meetings.length === 0 ? (
                  <div className="rounded-2xl border p-4" style={{ borderColor: "var(--border)" }}>
                    <p className="text-sm font-extrabold">אין פגישות עדיין</p>
                    <p className="helper mt-1">כשתוסיף פגישה, היא תופיע כאן.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {meetings.map((m) => (
                      <Link
                        key={m.id}
                        href={`/app/meetings/${m.id}`}
                        className="rounded-2xl border bg-white p-4 transition"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold truncate">{m.title}</p>
                            <p className="helper mt-1">{fmtDateTime(m.date)}</p>
                            <p className="helper mt-1">
                              {m.client?.name ? `לקוח: ${m.client.name}` : `client_id: ${m.client_id}`}
                              {m.duration ? ` · ${m.duration} דק׳` : ""}
                            </p>
                          </div>

                          <span className="badge">פתח</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="h-10" />
      </div>
    </>
  );
}