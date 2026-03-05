"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase, type ClientStatus } from "@/lib/supabase";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const categories = [
  "מסעדה",
  "אולם אירועים",
  "מוסד אקדמי",
  "מלון",
  "טכנולוגיה",
  "תרבות",
  "בריאות",
  "עיצוב",
  "אופנה",
  "חינוך",
  "אחר",
];

const statuses: ClientStatus[] = ["פעיל", "בתכנון", "בהמתנה"];

const blank = {
  name: "",
  category: "",
  status: "פעיל" as ClientStatus,
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  description: "",
  goals: "",
};

export default function AddClientDrawer({ open, onClose, onSaved }: Props) {
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return Boolean(form.name.trim()) && Boolean(form.category) && !saving;
  }, [form.name, form.category, saving]);

  // Reset form when drawer opens
  useEffect(() => {
    if (open) {
      setForm(blank);
      setError(null);
      setSaving(false);
    }
  }, [open]);

  // ESC closes
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  function set<K extends keyof typeof blank>(k: K, v: (typeof blank)[K]) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("שם הלקוח הוא שדה חובה");
      return;
    }
    if (!form.category) {
      setError("יש לבחור קטגוריה");
      return;
    }

    setSaving(true);
    setError(null);

    const { error: err } = await supabase.from("clients").insert({
      name: form.name.trim(),
      category: form.category,
      status: form.status,
      contact_name: form.contact_name.trim() || null,
      contact_email: form.contact_email.trim() || null,
      contact_phone: form.contact_phone.trim() || null,
      description: form.description.trim() || null,
      goals: form.goals.trim() || null,
    });

    setSaving(false);

    if (err) {
      setError(err.message);
      return;
    }

    onSaved();
    onClose();
  }

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 transition-opacity duration-300"
        style={{
          background: "rgba(17,24,39,0.45)",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
        }}
      />

      {/* Panel — slides from the right */}
      <div
        className="fixed top-0 right-0 h-full z-50 flex flex-col bg-[var(--color-surface)] border-s border-[var(--color-border)] shadow-[0_10px_30px_rgba(0,0,0,0.12)] transition-transform duration-300"
        style={{
          width: "520px",
          transform: open ? "translateX(0)" : "translateX(105%)",
        }}
        role="dialog"
        aria-modal="true"
        aria-label="הוספת לקוח חדש"
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[var(--color-border)] bg-[linear-gradient(135deg,white_0%,var(--color-rose-muted)_100%)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold text-[var(--color-text)]">הוספת לקוח חדש</h2>
              <p className="text-sm text-[var(--color-text-muted)] mt-0.5">
                מלאו פרטים בסיסיים כדי להתחיל לעבוד מהר
              </p>
            </div>

            <button type="button" onClick={onClose} className="btn-ghost w-9 h-9 px-0" aria-label="סגור">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <form id="add-client" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5">
          {error && (
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-rose-muted)] px-4 py-3 text-sm text-[var(--color-rose)] mb-5">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="label block mb-1.5">
                שם הלקוח <span className="text-[var(--color-rose)]">*</span>
              </label>
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                className="input"
                placeholder="לדוגמה: מסעדת הים הכחול"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label block mb-1.5">
                  קטגוריה <span className="text-[var(--color-rose)]">*</span>
                </label>
                <select
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                  className="select"
                >
                  <option value="">בחר קטגוריה</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label block mb-1.5">סטטוס</label>
                <select
                  value={form.status}
                  onChange={(e) => set("status", e.target.value as ClientStatus)}
                  className="select"
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="divider my-1" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label block mb-1.5">איש קשר</label>
                <input value={form.contact_name} onChange={(e) => set("contact_name", e.target.value)} className="input" placeholder="שם" />
              </div>
              <div>
                <label className="label block mb-1.5">אימייל</label>
                <input value={form.contact_email} onChange={(e) => set("contact_email", e.target.value)} className="input" placeholder="name@mail.com" />
              </div>
              <div>
                <label className="label block mb-1.5">טלפון</label>
                <input value={form.contact_phone} onChange={(e) => set("contact_phone", e.target.value)} className="input" placeholder="05X-XXXXXXX" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label block mb-1.5">תיאור קצר</label>
                <textarea value={form.description} onChange={(e) => set("description", e.target.value)} className="textarea" placeholder="על העסק, קהל יעד, מה חשוב לדעת..." />
              </div>
              <div>
                <label className="label block mb-1.5">יעדים</label>
                <textarea value={form.goals} onChange={(e) => set("goals", e.target.value)} className="textarea" placeholder="מטרות לקמפיין/תקופה הקרובה..." />
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-between gap-3">
          <button type="button" onClick={onClose} className="btn-ghost">
            ביטול
          </button>

          <button form="add-client" type="submit" className="btn-primary min-w-[170px]" disabled={!canSubmit}>
            {saving ? "שומר..." : "שמור לקוח"}
          </button>
        </div>
      </div>
    </>
  );
}