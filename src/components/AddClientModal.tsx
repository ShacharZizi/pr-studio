"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase, type ClientStatus } from "@/lib/supabase";

interface AddClientModalProps {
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

const statusOptions: ClientStatus[] = ["פעיל", "בתכנון", "בהמתנה"];

const initialForm = {
  name: "",
  category: "",
  status: "פעיל" as ClientStatus,
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  description: "",
  goals: "",
};

export default function AddClientModal({ onClose, onSaved }: AddClientModalProps) {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return Boolean(form.name.trim()) && Boolean(form.category) && !saving;
  }, [form.name, form.category, saving]);

  function set<K extends keyof typeof form>(field: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!form.name.trim() || !form.category) {
      setError("שם לקוח וקטגוריה הם שדות חובה");
      return;
    }

    setSaving(true);
    setError(null);

    const { error: insertError } = await supabase.from("clients").insert({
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

    if (insertError) {
      setError(insertError.message);
      return;
    }

    onSaved();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(17,24,39,0.55)", backdropFilter: "blur(4px)" }}
      onMouseDown={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="הוספת לקוח חדש"
    >
      <div className="w-full max-w-2xl card overflow-hidden" onMouseDown={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="px-7 py-5 border-b border-[var(--color-border)] bg-[linear-gradient(135deg,white_0%,var(--color-rose-muted)_100%)] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-[var(--color-text)]">הוספת לקוח חדש</h2>
            <p className="text-sm text-[var(--color-text-muted)] mt-0.5">מלאו את פרטי הלקוח</p>
          </div>

          <button type="button" onClick={onClose} className="btn-ghost w-9 h-9 px-0" aria-label="סגור">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-7 py-6 max-h-[75vh] overflow-y-auto">
          <div className="flex flex-col gap-5">
            {error && (
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-rose-muted)] px-4 py-3 text-sm text-[var(--color-rose)]">
                {error}
              </div>
            )}

            {/* Name + Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label block mb-1.5">
                  שם הלקוח <span className="text-[var(--color-rose)]">*</span>
                </label>
                <input
                  type="text"
                  placeholder="לדוגמה: מסעדת הים הכחול"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className="input"
                />
              </div>

              <div>
                <label className="label block mb-1.5">
                  קטגוריה <span className="text-[var(--color-rose)]">*</span>
                </label>
                <select value={form.category} onChange={(e) => set("category", e.target.value)} className="select">
                  <option value="">בחר קטגוריה</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label block mb-1.5">סטטוס</label>
                <select value={form.status} onChange={(e) => set("status", e.target.value as ClientStatus)} className="select">
                  {statusOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="label block mb-1.5">איש קשר</label>
                <input value={form.contact_name} onChange={(e) => set("contact_name", e.target.value)} className="input" placeholder="שם" />
              </div>
              <div className="sm:col-span-1">
                <label className="label block mb-1.5">אימייל</label>
                <input value={form.contact_email} onChange={(e) => set("contact_email", e.target.value)} className="input" placeholder="name@mail.com" />
              </div>
              <div className="sm:col-span-1">
                <label className="label block mb-1.5">טלפון</label>
                <input value={form.contact_phone} onChange={(e) => set("contact_phone", e.target.value)} className="input" placeholder="05X-XXXXXXX" />
              </div>
            </div>

            {/* Description / Goals */}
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

          {/* Footer actions */}
          <div className="mt-6 pt-5 border-t border-[var(--color-border-light)] flex items-center justify-between gap-3">
            <button type="button" onClick={onClose} className="btn-ghost">
              ביטול
            </button>

            <button type="submit" className="btn-primary min-w-[160px]" disabled={!canSubmit}>
              {saving ? "שומר..." : "שמור לקוח"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}