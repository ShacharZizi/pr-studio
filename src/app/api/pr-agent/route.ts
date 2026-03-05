import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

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

function getAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function fmtDateShort(iso: string) {
  try {
    return new Date(iso).toLocaleString("he-IL", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function extractClaudeText(payload: any): string {
  const blocks = payload?.content;
  if (Array.isArray(blocks)) {
    const text = blocks
      .filter((b: any) => b?.type === "text" && typeof b?.text === "string")
      .map((b: any) => b.text)
      .join("\n");
    if (text.trim()) return text;
  }
  return "";
}

async function callAnthropic(args: { apiKey: string; model: string; prompt: string }) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": args.apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: args.model,
      max_tokens: 1200,
      temperature: 0.35,
      messages: [{ role: "user", content: args.prompt }],
    }),
  });

  const text = await r.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    // ignore
  }
  return { ok: r.ok, status: r.status, json, raw: text };
}

function buildPrompt(args: {
  client: ClientContext;
  messages: Msg[];
  meetings: MeetingMini[];
  notes: ClientNote[];
}) {
  const { client, messages, meetings, notes } = args;

  const ctx = [
    `לקוח: ${client.name} (ID: ${client.id})`,
    client.category ? `קטגוריה: ${client.category}` : "",
    client.status ? `סטטוס: ${client.status}` : "",
    client.contact_name ? `איש קשר: ${client.contact_name}` : "",
    client.contact_email ? `מייל: ${client.contact_email}` : "",
    client.contact_phone ? `טלפון: ${client.contact_phone}` : "",
    client.description ? `תיאור: ${client.description}` : "",
    client.goals ? `מטרות: ${client.goals}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const meetingsBlock =
    meetings.length === 0
      ? "אין פגישות/סיכומים זמינים."
      : meetings
          .map((m, i) => {
            const summary = m.summary ? `סיכום: ${m.summary}` : "סיכום: —";
            const actions = m.action_items?.length
              ? `Action Items: ${m.action_items.slice(0, 8).join(" | ")}`
              : "Action Items: —";
            return [
              `(${i + 1}) ${m.title} · ${fmtDateShort(m.date)}${
                m.duration ? ` · ${m.duration} דק׳` : ""
              }`,
              summary,
              actions,
            ].join("\n");
          })
          .join("\n\n");

  const notesBlock =
    notes.length === 0
      ? "אין Notes שמורים ללקוח."
      : notes
          .slice(0, 10)
          .map((n, i) => {
            return `(${i + 1}) ${n.title} · ${fmtDateShort(n.created_at)} · מקור: ${n.source}\n${n.content}`;
          })
          .join("\n\n");

  const convo = messages
    .slice(-14)
    .map((m) => `${m.role === "user" ? "USER" : "ASSISTANT"}: ${m.content}`)
    .join("\n");

  return `
את/ה PR Agent ליועצת תקשורת. המטרה: לתת הצעות פרקטיות, יצירתיות ומדויקות.
ענה בעברית, בטון מקצועי ונעים.

מבנה תשובה:
1) תשובה ישירה לשאלה
2) 3 רעיונות פרקטיים (עם למה זה עובד)
3) 3 צעדים הבאים (Actionable)

כללים:
- אל תמציא עובדות על הלקוח. אם חסר מידע — שאל/י עד 3 שאלות קצרות.
- תתבסס על "פגישות אחרונות" ו-"Notes" כשאפשר.
- תציע ניסוחים/כותרות כשזה מתאים.

=== הקשר לקוח ===
${ctx}

=== Notes שמורים (Memory) ===
${notesBlock}

=== פגישות אחרונות ===
${meetingsBlock}

=== שיחה ===
${convo}

ענה עכשיו:
`.trim();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const client: ClientContext = body?.client;
    const messages: Msg[] = Array.isArray(body?.messages) ? body.messages : [];
    const meetings: MeetingMini[] = Array.isArray(body?.meetings) ? body.meetings : [];

    if (!client?.id || !client?.name) {
      return NextResponse.json({ error: "Missing client context" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing ANTHROPIC_API_KEY" }, { status: 500 });
    }

    const model = (process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6").trim();

    // טען Notes מהשרת (service role)
    const admin = getAdmin();
    let notes: ClientNote[] = [];
    if (admin) {
      const { data } = await admin
        .from("client_notes")
        .select("id,client_id,title,content,source,created_at")
        .eq("client_id", client.id)
        .order("created_at", { ascending: false })
        .limit(12);

      notes = (data ?? []) as ClientNote[];
    }

    const prompt = buildPrompt({ client, messages, meetings, notes });

    const res = await callAnthropic({ apiKey, model, prompt });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Anthropic request failed", details: res.json ?? res.raw },
        { status: 500 }
      );
    }

    const text = extractClaudeText(res.json);
    return NextResponse.json({ text: text || "לא התקבלה תשובה." });
  } catch (e: any) {
    return NextResponse.json(
      { error: "Server error", details: e?.message ?? String(e) },
      { status: 500 }
    );
  }
}