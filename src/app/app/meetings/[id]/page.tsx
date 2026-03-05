"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { supabase } from "@/lib/supabase";

type Meeting = {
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

export default function MeetingDetailsPage() {
  const params = useParams<{ id: string }>();
  const meetingId = params?.id;

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadMeeting() {
    if (!meetingId) return;

    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("meetings")
      .select(
        "id,client_id,title,date,duration,summary,recording_url,action_items,created_at, client:clients(id,name)"
      )
      .eq("id", meetingId)
      .single();

    if (error) {
      setError(error.message);
      setMeeting(null);
      setLoading(false);
      return;
    }

    setMeeting((data ?? null) as Meeting | null);
    setLoading(false);
  }

  useEffect(() => {
    loadMeeting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingId]);

  return (
    <>
      <PageHeader
        title={meeting?.title ?? "פגישה"}
        subtitle={meeting ? "סיכום, משימות וקישורים – במקום אחד" : undefined}
        action={
          <div className="flex items-center gap-2">
            <Link className="btn-ghost" href="/app/meetings">
              חזרה לפגישות
            </Link>

            {meeting?.client_id ? (
              <Link className="btn-soft" href={`/app/clients/${meeting.client_id}`}>
                לפרופיל לקוח
              </Link>
            ) : null}

            <button className="btn-soft" onClick={loadMeeting} disabled={loading}>
              רענון
            </button>
          </div>
        }
      />

      <div className="mt-6">
        {error && (
          <div className="panel border border-[var(--color-border)] bg-[var(--color-rose-muted)] text-[var(--color-rose)]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold">שגיאה: {error}</span>
              <button className="btn-soft" onClick={loadMeeting}>
                נסה שוב
              </button>
            </div>
          </div>
        )}

        {!error && loading && (
          <div className="panel">
            <p className="text-sm text-[var(--color-text-muted)]">טוען פגישה…</p>
          </div>
        )}

        {!error && !loading && !meeting && (
          <div className="panel">
            <h3 className="text-base font-extrabold text-[var(--color-text)]">
              הפגישה לא נמצאה
            </h3>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">
              ייתכן שהיא נמחקה או שאין לך הרשאה.
            </p>
            <div className="mt-4">
              <Link className="btn-primary" href="/app/meetings">
                חזרה לפגישות
              </Link>
            </div>
          </div>
        )}

        {!error && !loading && meeting && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            {/* Main */}
            <div className="xl:col-span-2 space-y-4">
              <div className="panel">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[var(--color-text-muted)]">
                  <span>{fmtDate(meeting.date)}</span>
                  {meeting.duration ? <span>· {meeting.duration} דק׳</span> : null}
                  <span className="inline-flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C9896A]" />
                    {meeting.client?.name ? (
                      <Link className="hover:underline" href={`/app/clients/${meeting.client_id}`}>
                        {meeting.client.name}
                      </Link>
                    ) : (
                      <span>לקוח: {meeting.client_id}</span>
                    )}
                  </span>
                </div>

                <div className="divider my-5" />

                <div>
                  <p className="label">סיכום</p>
                  {meeting.summary ? (
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)] whitespace-pre-wrap">
                      {meeting.summary}
                    </p>
                  ) : (
                    <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                      אין סיכום עדיין.
                    </p>
                  )}
                </div>
              </div>

              <div className="panel">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-extrabold text-[var(--color-text)]">
                      Action Items
                    </p>
                    <p className="text-sm text-[var(--color-text-muted)] mt-1">
                      משימות שנגזרו מהפגישה
                    </p>
                  </div>

                  {/* placeholder לפיצ'ר הבא */}
                  <span className="badge">בקרוב: סגירה/סטטוס</span>
                </div>

                <div className="mt-4">
                  {meeting.action_items?.length ? (
                    <ul className="space-y-2">
                      {meeting.action_items.map((it, idx) => (
                        <li key={idx} className="card p-4">
                          <div className="flex items-start gap-3">
                            <span
                              className="mt-1 w-2 h-2 rounded-full shrink-0"
                              style={{ background: "#C9896A" }}
                            />
                            <span className="text-sm text-[var(--color-text)]">
                              {it}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="card p-5">
                      <p className="text-sm text-[var(--color-text-muted)]">
                        אין משימות עדיין.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Side */}
            <div className="xl:col-span-1">
              <div className="panel">
                <p className="text-base font-extrabold text-[var(--color-text)]">
                  פעולות
                </p>
                <p className="text-sm text-[var(--color-text-muted)] mt-1">
                  קישורים מהירים לפגישה
                </p>

                <div className="mt-4 flex flex-col gap-2">
                  {meeting.recording_url ? (
                    <a
                      className="btn-primary text-center"
                      href={meeting.recording_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      פתח הקלטה
                    </a>
                  ) : (
                    <button
                      className="btn-primary"
                      type="button"
                      onClick={() => alert("בשלב הבא נוסיף העלאת הקלטה ישירות לפגישה")}
                    >
                      + הוסף הקלטה
                    </button>
                  )}

                  <button
                    className="btn-soft"
                    type="button"
                    onClick={() => alert("בשלב הבא נוסיף עריכת פגישה (summary/action items)")}
                  >
                    עריכת פגישה
                  </button>

                  <button
                    className="btn-ghost"
                    type="button"
                    onClick={() => alert("בשלב הבא: AI Summary עם Whisper/LLM")}
                  >
                    🤖 סכם עם AI (בקרוב)
                  </button>
                </div>

                <div className="divider my-5" />

                <div className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                  השלב הבא הכי חזק: העלאת אודיו → תמלול → סיכום אוטומטי + חילוץ
                  Action Items ושמירה כאן.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}