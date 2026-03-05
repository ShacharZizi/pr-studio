"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

interface MeetingRow {
  id: string;
  title: string;
  date: string;
  summary: string | null;
  client_id: string;
  clients: { name: string; category: string } | null;
}

const dayNames = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

function getWeekDays(): Date[] {
  const today = new Date();
  const sunday = new Date(today);
  sunday.setDate(today.getDate() - today.getDay());
  sunday.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    return d;
  });
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default function WeekPage() {
  const [meetings, setMeetings] = useState<MeetingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const weekDays = getWeekDays();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  useEffect(() => {
    async function fetch() {
      const start = weekDays[0].toISOString();
      const end = new Date(weekDays[6]);
      end.setHours(23, 59, 59, 999);
      const { data } = await supabase
        .from("meetings")
        .select("id, title, date, summary, client_id, clients(name, category)")
        .gte("date", start)
        .lte("date", end.toISOString())
        .order("date");
      setMeetings((data as unknown as MeetingRow[]) ?? []);
      setLoading(false);
    }
    fetch();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const weekRange = `${weekDays[0].toLocaleDateString("he-IL", { day: "numeric", month: "long" })} — ${weekDays[6].toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" })}`;

  return (
    <div className="min-h-screen" style={{ background: "#F7F6F4" }}>
      {/* Header */}
      <div className="sticky top-0 z-10 border-b px-8 py-4" style={{ background: "rgba(255,255,255,0.92)", backdropFilter: "blur(12px)", borderColor: "#E8E5E2" }}>
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-700" style={{ color: "#111827" }}>השבוע שלי</h1>
            <p className="text-sm" style={{ color: "#9CA3AF" }}>{weekRange}</p>
          </div>
          <Link href="/meetings"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 hover:opacity-90 transition-all"
            style={{ background: "#C9896A", color: "#FFFFFF" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            פגישה חדשה
          </Link>
        </div>
      </div>

      <div className="px-8 py-8 max-w-3xl mx-auto">
        {loading ? (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border p-5 animate-pulse" style={{ borderColor: "#E8E5E2" }}>
                <div className="h-3 rounded mb-3" style={{ background: "#F0EFED", width: "30%" }} />
                <div className="h-3.5 rounded" style={{ background: "#F0EFED", width: "60%" }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {weekDays.map((day) => {
              const isToday = isSameDay(day, today);
              const isPast = day < today;
              const dayMeetings = meetings.filter((m) => isSameDay(new Date(m.date), day));
              const dateLabel = day.toLocaleDateString("he-IL", { day: "numeric", month: "long" });
              const dowLabel = dayNames[day.getDay()];

              return (
                <div key={day.toISOString()}>
                  {/* Day header */}
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`flex items-center gap-2 ${isPast && !isToday ? "opacity-50" : ""}`}>
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-700"
                        style={isToday
                          ? { background: "#C9896A", color: "#FFFFFF" }
                          : { background: "#F0EFED", color: "#6B7280" }}
                      >
                        {day.getDate()}
                      </div>
                      <span className="text-sm font-600" style={{ color: isToday ? "#111827" : "#6B7280" }}>
                        יום {dowLabel}
                        {isToday && <span className="text-xs font-500 me-1.5" style={{ color: "#C9896A" }}> — היום</span>}
                      </span>
                      <span className="text-xs" style={{ color: "#9CA3AF" }}>{dateLabel}</span>
                    </div>
                    <div className="flex-1 h-px" style={{ background: "#E8E5E2" }} />
                  </div>

                  {/* Meetings for this day */}
                  {dayMeetings.length === 0 ? (
                    <div className="me-0 mb-3 py-2.5 px-4 rounded-xl text-sm" style={{ color: "#C2BCB8", background: "transparent" }}>
                      אין פגישות
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 mb-3">
                      {dayMeetings.map((m) => {
                        const time = new Date(m.date).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });
                        return (
                          <Link
                            key={m.id}
                            href={`/clients/${m.client_id}`}
                            className="flex items-center gap-4 px-5 py-4 bg-white rounded-2xl border hover:shadow-sm transition-all"
                            style={{ borderColor: "#E8E5E2" }}
                          >
                            <div
                              className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-700 shrink-0"
                              style={{ background: "#F0D9C8", color: "#C9896A" }}
                            >
                              {m.clients?.name.charAt(0) ?? "?"}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-600" style={{ color: "#111827" }}>{m.title}</p>
                              {m.clients?.name && (
                                <p className="text-xs mt-0.5" style={{ color: "#9CA3AF" }}>{m.clients.name}</p>
                              )}
                            </div>
                            <span className="text-sm font-500 shrink-0" style={{ color: "#6B7280" }} dir="ltr">{time}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Empty week */}
            {meetings.length === 0 && (
              <div className="mt-4 bg-white rounded-2xl border py-12 text-center" style={{ borderColor: "#E8E5E2" }}>
                <p className="text-sm font-500 mb-1" style={{ color: "#111827" }}>שבוע פנוי</p>
                <p className="text-xs mb-5" style={{ color: "#9CA3AF" }}>אין פגישות מתוכננות השבוע</p>
                <Link href="/meetings"
                  className="px-4 py-2 rounded-xl text-sm font-600 hover:opacity-90 transition-all"
                  style={{ background: "#C9896A", color: "#FFFFFF" }}>
                  הוסף פגישה
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
