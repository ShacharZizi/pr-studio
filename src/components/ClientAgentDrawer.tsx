"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

type ClientContext = {
  id: string;
  name: string;
  category?: string | null;
  status?: string | null;
  contact_name?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  description?: string | null;
  goals?: string | null;
};

type Msg = { role: "user" | "assistant"; content: string };

type MeetingMini = {
  id: string;
  title: string;
  date: string;
  duration: number | null;
  summary: string | null;
  action_items: string[] | null;
};

type ClientNote = {
  id: string;
  client_id: string;
  title: string;
  content: string;
  source: string;
  created_at: string;
};

interface Props {
  open: boolean;
  onClose: () => void;
  client: ClientContext;
}

function fmtDateShort(iso: string) {
  try {
    return new Date(iso).toLocaleString("he-IL", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  } catch {
    return iso;
  }
}

function quickPrompts(clientName: string) {
  return [
    {
      label: "3 רעיונות מהלכים לשבוע",
      text: `תן/י לי 3 רעיונות מהלכים פרקטיים לשבוע הקרוב עבור ${clientName}, כולל למה זה עובד ואיך מבצעים בפועל.`,
    },
    {
      label: "זוויות לכתבה",
      text: `תן/י לי 5 זוויות לכתבה / סיפור תקשורתי על ${clientName} שמתאימות ללייף סטייל, כולל כותרת מוצעת לכל זווית.`,
    },
    {
      label: "מייל לעיתונאי",
      text: `כתוב/כתבי מייל pitch קצר לעיתונאי/ת על ${clientName}. תן/י גם Subject חזק, ושמור/שמרי על טון מקצועי.`,
    },
    {
      label: "פוסט IG/FB",
      text: `כתוב/כתבי 2 גרסאות לפוסט אינסטגרם/פייסבוק עבור ${clientName}: אחת קלילה ויראלית, אחת יוקרתית. כולל CTA.`,
    },
    {
      label: "מה חסר לי לדעת",
      text: `לפני שמתחילים: מה 6 הדברים הכי חשובים שחסר לך לדעת על ${clientName} כדי לבנות מהלכים מדויקים?`,
    },
  ];
}

export default function ClientAgentDrawer({ open, onClose, client }: Props) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "אני ה-PR Agent שלך. אני משתמש/ת בהקשר של הלקוח + פגישות אחרונות + Notes שמורים כדי לתת רעיונות פרקטיים.",
    },
  ]);

  const [meetings, setMeetings] = useState<MeetingMini[]>([]);
  const [loadingMeetings, setLoadingMeetings] = useState(false);

  const [notes, setNotes] = useState<ClientNote[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(false);

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [lastAssistantText, setLastAssistantText] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [saveInfo, setSaveInfo] = useState<string | null>(null);
  const [copyInfo, setCopyInfo] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);

  const clientTitle = useMemo(() => {
    const bits = [client.name, client.category ? `· ${client.category}` : ""].filter(Boolean);
    return bits.join(" ");
  }, [client]);

  async function loadMeetings() {
    if (!client?.id) return;

    setLoadingMeetings(true);
    const { data } = await supabase
      .from("meetings")
      .select("id,title,date,duration,summary,action_items")
      .eq("client_id", client.id)
      .order("date", { ascending: false })
      .limit(5);

    setMeetings((data ?? []) as MeetingMini[]);
    setLoadingMeetings(false);
  }

  async function loadNotes() {
    if (!client?.id) return;
    setLoadingNotes(true);

    try {
      const res = await fetch(`/api/client-notes?client_id=${encodeURIComponent(client.id)}`);
      const data = await res.json();

      if (!res.ok) {
        setNotes([]);
        setLoadingNotes(false);
        return;
      }

      setNotes((data?.notes ?? []) as ClientNote[]);
      setLoadingNotes(false);
    } catch {
      setNotes([]);
      setLoadingNotes(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    loadMeetings();
    loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, client?.id]);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }, 50);
  }, [open, messages.length]);

  async function send(textOverride?: string) {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;

    setError(null);
    setSaveInfo(null);
    setCopyInfo(null);
    setSending(true);

    const nextMsgs: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(nextMsgs);
    setInput("");

    try {
      const res = await fetch("/api/pr-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client,
          messages: nextMsgs,
          meetings, // הקשר פגישות
          // אפשר להרחיב בעתיד: גם notes ל-agent (בשלב הבא)
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.details || data?.error || "שגיאה בשרת");
        setSending(false);
        return;
      }

      const assistantText = (data.text ?? "—") as string;

      setLastAssistantText(assistantText);
      setMessages((prev) => [...prev, { role: "assistant", content: assistantText }]);
      setSending(false);
    } catch (e: any) {
      setError(e?.message ?? "שגיאת רשת");
      setSending(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") send();
  }

  async function copyLast() {
    if (!lastAssistantText?.trim()) return;
    try {
      await navigator.clipboard.writeText(lastAssistantText);
      setCopyInfo("הועתק ✅");
      setTimeout(() => setCopyInfo(null), 1400);
    } catch {
      setCopyInfo("לא הצלחתי להעתיק");
      setTimeout(() => setCopyInfo(null), 1400);
    }
  }

  async function saveLastToClient() {
    const text = lastAssistantText?.trim();
    if (!text || saving) return;

    const title = `Agent · ${new Date().toLocaleString("he-IL", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })}`;

    setSaving(true);
    setSaveInfo(null);

    try {
      const res = await fetch("/api/client-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: client.id,
          title,
          content: text,
          source: "agent",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setSaveInfo(data?.details || data?.error || "שגיאה בשמירה");
        setSaving(false);
        return;
      }

      setSaveInfo("נשמר ללקוח ✅");
      setSaving(false);
      await loadNotes();
      setTimeout(() => setSaveInfo(null), 1600);
    } catch (e: any) {
      setSaveInfo(e?.message ?? "שגיאת רשת");
      setSaving(false);
    }
  }

  const qps = useMemo(() => quickPrompts(client.name), [client.name]);

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 transition-opacity duration-300"
        style={{
          background: "rgba(0,0,0,0.35)",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
        }}
      />

      {/* Panel */}
      <div
        className="fixed top-0 right-0 h-full z-50 bg-white flex flex-col"
        style={{
          width: "600px",
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s cubic-bezier(0.32,0.72,0,1)",
          boxShadow: "-8px 0 32px rgba(0,0,0,0.10)",
        }}
      >
        {/* Header */}
        <div
          className="px-7 py-5 border-b shrink-0 flex items-center justify-between"
          style={{ borderColor: "#E8E5E2" }}
        >
          <div className="min-w-0">
            <h2 className="text-lg font-semibold" style={{ color: "#111827" }}>
              PR Agent
            </h2>
            <p className="text-sm truncate" style={{ color: "#6B7280" }}>
              {clientTitle}
            </p>
          </div>

          <button className="btn-ghost" onClick={onClose}>
            סגור
          </button>
        </div>

        {/* Context header */}
        <div className="px-7 py-4 border-b" style={{ borderColor: "#F0EFED" }}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {client.status ? <span className="badge">{client.status}</span> : null}
              {client.goals ? <span className="badge">מטרות קיימות</span> : null}
              {client.description ? <span className="badge">יש תיאור</span> : null}
              <span className="badge">
                {loadingMeetings ? "טוען פגישות…" : `פגישות: ${meetings.length}`}
              </span>
              <span className="badge">
                {loadingNotes ? "טוען Notes…" : `Notes: ${notes.length}`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button className="btn-soft" onClick={loadMeetings} disabled={loadingMeetings}>
                רענן פגישות
              </button>
              <button className="btn-soft" onClick={loadNotes} disabled={loadingNotes}>
                רענן Notes
              </button>
            </div>
          </div>

          {/* Quick prompts */}
          <div className="mt-4 flex flex-wrap gap-2">
            {qps.map((p) => (
              <button
                key={p.label}
                className="btn-soft"
                onClick={() => send(p.text)}
                disabled={sending}
                title={p.text}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Actions row */}
          <div className="mt-3 flex items-center gap-2">
            <button className="btn-soft" onClick={copyLast} disabled={!lastAssistantText}>
              העתק תשובה
            </button>
            <button
              className="btn-primary"
              onClick={saveLastToClient}
              disabled={!lastAssistantText || saving}
            >
              {saving ? "שומר…" : "שמור ללקוח"}
            </button>

            {copyInfo ? (
              <span className="text-xs" style={{ color: "#6B7280" }}>
                {copyInfo}
              </span>
            ) : null}

            {saveInfo ? (
              <span className="text-xs" style={{ color: "#6B7280" }}>
                {saveInfo}
              </span>
            ) : null}
          </div>

          <p className="mt-3 text-xs leading-relaxed" style={{ color: "#6B7280" }}>
            טיפ: אחרי שקיבלת תשובה טובה — לחץ/י “שמור ללקוח” כדי שזה ייכנס להיסטוריה.
          </p>
        </div>

        {/* Messages */}
        <div ref={listRef} className="flex-1 overflow-auto px-7 py-5">
          <div className="space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[92%] ${m.role === "user" ? "mr-auto" : "ml-auto"}`}>
                <div
                  className="rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap"
                  style={{
                    background: m.role === "user" ? "#FAF3EE" : "#F7F6F4",
                    color: "#111827",
                    border: "1px solid #F0EFED",
                  }}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {sending ? (
              <div className="ml-auto max-w-[92%]">
                <div
                  className="rounded-2xl px-4 py-3 text-sm"
                  style={{
                    background: "#F7F6F4",
                    color: "#6B7280",
                    border: "1px solid #F0EFED",
                  }}
                >
                  חושב…
                </div>
              </div>
            ) : null}
          </div>

          {/* Notes preview */}
          <div className="mt-8">
            <div className="flex items-end justify-between">
              <h3 className="text-sm font-semibold" style={{ color: "#111827" }}>
                Notes אחרונות של הלקוח
              </h3>
              <span className="text-xs" style={{ color: "#6B7280" }}>
                {loadingNotes ? "טוען…" : ""}
              </span>
            </div>

            {notes.length === 0 ? (
              <div
                className="mt-2 rounded-xl p-4 text-sm"
                style={{ border: "1px solid #F0EFED", background: "#FFFFFF" }}
              >
                <p className="text-sm" style={{ color: "#6B7280" }}>
                  עדיין אין Notes ללקוח הזה. שמור/י תשובה של ה-Agent כדי להתחיל.
                </p>
              </div>
            ) : (
              <div className="mt-2 space-y-2">
                {notes.slice(0, 6).map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl p-4"
                    style={{ border: "1px solid #F0EFED", background: "#FFFFFF" }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold" style={{ color: "#111827" }}>
                          {n.title}
                        </p>
                        <p className="text-xs mt-1" style={{ color: "#6B7280" }}>
                          {fmtDateShort(n.created_at)} · מקור: {n.source}
                        </p>
                      </div>
                    </div>
                    <p
                      className="mt-2 text-sm whitespace-pre-wrap"
                      style={{ color: "#374151", lineHeight: 1.7 }}
                    >
                      {n.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Error */}
        {error ? (
          <div className="px-7 pb-2">
            <div
              className="panel border"
              style={{ borderColor: "#E8E5E2", background: "#FFF5F5", color: "#B5472A" }}
            >
              <p className="text-sm font-semibold">שגיאה: {error}</p>
              <p className="text-xs mt-1" style={{ color: "#6B7280" }}>
                אם זה קשור לפגישות: בדוק שהטבלה meetings קיימת ושה־RLS מאפשר SELECT.
              </p>
            </div>
          </div>
        ) : null}

        {/* Composer */}
        <div className="px-7 py-4 border-t" style={{ borderColor: "#E8E5E2" }}>
          <div className="flex items-center gap-2">
            <input
              className="input flex-1"
              placeholder="שאל/י את ה-PR Agent…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              disabled={!open || sending}
            />
            <button className="btn-primary" onClick={() => send()} disabled={sending || !input.trim()}>
              שלח
            </button>
          </div>
        </div>
      </div>
    </>
  );
}