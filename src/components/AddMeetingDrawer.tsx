"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  /** אם מגיעים מפרופיל לקוח – מעבירים את הלקוח מראש */
  defaultClientId?: string | null;
};

function toLocalDatetimeValue(d: Date) {
  // YYYY-MM-DDTHH:mm
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function AddMeetingDrawer({
  open,
  onClose,
  onSaved,
  defaultClientId = null,
}: Props) {
  const [clientId, setClientId] = useState(defaultClientId ?? "");
  const [title, setTitle] = useState("");
  const [dateLocal, setDateLocal] = useState(toLocalDatetimeValue(new Date()));
  const [duration, setDuration] = useState<string>("");
  const [summary, setSummary] = useState("");
  const [actionItemsText, setActionItemsText] = useState("");
  const [recordingUrl, setRecordingUrl] = useState("");

  const [clients, setClients] = useState<{ id: string; name: string }[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setClientId(defaultClientId ?? "");
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function loadClients() {
    setLoadingClients(true);
    const { data, error } = await supabase
      .from("clients")
      .select("id,name")
      .order("created_at", { ascending: false });

    setLoadingClients(false);

    if (error) return;
    setClients((data ?? []) as { id: string; name: string }[]);
  }

  useEffect(() => {
    if (!open) return;
    loadClients();
  }, [open]);

  const actionItems = useMemo(() => {
    return actionItemsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [actionItemsText]);

  async function save() {
    setError(null);

    if (!clientId) {
      setError("חובה לבחור לקוח");
      return;
    }
    if (!title.trim()) {
      setError("חובה להזין כותרת פגישה");
      return;
    }
    if (!dateLocal) {
      setError("חובה לבחור תאריך ושעה");
      return;
    }

    const date = new Date(dateLocal).toISOString();
    const durationInt =
      duration.trim() === "" ? null : Math.max(0, parseInt(duration, 10) || 0);

    setSaving(true);

    const { error } = await supabase.from("meetings").insert({
      client_id: clientId,
      title: title.trim(),
      date,
      duration: durationInt,
      summary: summary.trim() || null,
      action_items: actionItems.length ? actionItems : null,
      recording_url: recordingUrl.trim() || null,
    });

    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }

    // reset
    setTitle("");
    setDuration("");
    setSummary("");
    setActionItemsText("");
    setRecordingUrl("");
    onClose();
    onSaved?.();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <button
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
        aria-label="סגור"
      />

      {/* Drawer */}
      <div className="absolute left-0 top-0 h-full w-full sm:w-[520px] bg-white shadow-2xl border-r border-[var(--color-border)]">
        <div className="px-6 py-5 border-b border-[var(--color-border)] bg-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p
                className="text-[11px] tracking-[0.35em] uppercase text-[var(--color-rose)] font-semibold"
                style={{ letterSpacing: "0.32em" }}
              >
                פגישה חדשה
              </p>
              <h2
                className="mt-2 text-[22px] leading-tight font-bold text-[var(--color-text)]"
                style={{ fontFamily: "var(--font-playfair), serif" }}
              >
                יצירת פגישה
              </h2>
              <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                שמור סיכום ומשימות ישירות תחת הלקוח.
              </p>
            </div>

            <button className="btn-ghost" onClick={onClose}>
              סגור
            </button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4 overflow-auto h-[calc(100%-140px)]">
          {error && (
            <div className="panel border border-[var(--color-border)] bg-[var(--color-rose-muted)] text-[var(--color-rose)]">
              <p className="text-sm font-semibold">שגיאה: {error}</p>
            </div>
          )}

          <div>
            <p className="label">לקוח</p>
            <select
              className="input mt-2"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              disabled={loadingClients}
            >
              <option value="">
                {loadingClients ? "טוען לקוחות…" : "בחר לקוח"}
              </option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="label">כותרת פגישה</p>
            <input
              className="input mt-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="למשל: Kickoff / סיכום חודש / תכנון קמפיין"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <p className="label">תאריך ושעה</p>
              <input
                className="input mt-2"
                type="datetime-local"
                value={dateLocal}
                onChange={(e) => setDateLocal(e.target.value)}
              />
            </div>

            <div>
              <p className="label">משך (דקות)</p>
              <input
                className="input mt-2"
                inputMode="numeric"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="למשל: 45"
              />
            </div>
          </div>

          <div>
            <p className="label">סיכום</p>
            <textarea
              className="input mt-2 min-h-[110px]"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="מה הוחלט, מה היעדים, מה חשוב לזכור..."
            />
          </div>

          <div>
            <p className="label">Action Items (שורה לכל משימה)</p>
            <textarea
              className="input mt-2 min-h-[110px]"
              value={actionItemsText}
              onChange={(e) => setActionItemsText(e.target.value)}
              placeholder={"שלוח הצעת מחיר עד יום חמישי\nלהכין בריף לכתבה\nלתאם צילום"}
            />
          </div>

          <div>
            <p className="label">Recording URL (אופציונלי)</p>
            <input
              className="input mt-2"
              value={recordingUrl}
              onChange={(e) => setRecordingUrl(e.target.value)}
              placeholder="קישור להקלטה / Drive / storage"
            />
          </div>
        </div>

        <div className="px-6 py-5 border-t border-[var(--color-border)] bg-white flex items-center justify-between">
          <button className="btn-ghost" onClick={onClose} disabled={saving}>
            ביטול
          </button>
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? "שומר…" : "שמור פגישה"}
          </button>
        </div>
      </div>
    </div>
  );
}