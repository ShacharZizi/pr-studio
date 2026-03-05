"use client";

import { useState } from "react";

interface Report {
  id: string;
  month: string;
  monthKey: string;
  client: string;
  clientLetter: string;
  mentions: number;
  articles: number;
  reach: string;
  sentiment: number;
  status: "נשלח" | "טיוטה";
  highlights: string[];
}

const reports: Report[] = [
  {
    id: "1", month: "מרץ 2026", monthKey: "2026-03",
    client: "מסעדת ים המלח", clientLetter: "מ",
    mentions: 47, articles: 12, reach: "18K", sentiment: 94,
    status: "טיוטה",
    highlights: ["כתבה בידיעות אחרונות", "ראיון בגלי צה\"ל", "אזכור ב-TimeOut"],
  },
  {
    id: "2", month: "מרץ 2026", monthKey: "2026-03",
    client: "המכון הטכנולוגי", clientLetter: "ה",
    mentions: 89, articles: 31, reach: "52K", sentiment: 88,
    status: "טיוטה",
    highlights: ["כתבה בהארץ", "ראיון בכלכליסט", "3 כתבות בגלובס"],
  },
  {
    id: "3", month: "מרץ 2026", monthKey: "2026-03",
    client: "אולם האירועים גן עדן", clientLetter: "א",
    mentions: 23, articles: 6, reach: "9.4K", sentiment: 91,
    status: "טיוטה",
    highlights: ["כתבה במעריב", "אזכור ב-Walla!", "פוסט ויראלי"],
  },
  {
    id: "4", month: "פברואר 2026", monthKey: "2026-02",
    client: "מסעדת ים המלח", clientLetter: "מ",
    mentions: 38, articles: 9, reach: "14K", sentiment: 96,
    status: "נשלח",
    highlights: ["ראיון שף בערוץ 12", "2 כתבות אוכל", "אזכור ב-Ynet"],
  },
  {
    id: "5", month: "פברואר 2026", monthKey: "2026-02",
    client: "המכון הטכנולוגי", clientLetter: "ה",
    mentions: 71, articles: 25, reach: "44K", sentiment: 85,
    status: "נשלח",
    highlights: ["כנס בינלאומי", "4 כתבות כלכלה", "ראיון בכלכליסט"],
  },
  {
    id: "6", month: "פברואר 2026", monthKey: "2026-02",
    client: "חברת הייטק נובה", clientLetter: "ח",
    mentions: 56, articles: 14, reach: "38K", sentiment: 92,
    status: "נשלח",
    highlights: ["כתבה ב-TheMarker", "הכרזת גיוס כספים", "ראיון CEO ב-N12"],
  },
  {
    id: "7", month: "ינואר 2026", monthKey: "2026-01",
    client: "ספא ריזורט כרמל", clientLetter: "ס",
    mentions: 33, articles: 8, reach: "22K", sentiment: 97,
    status: "נשלח",
    highlights: ["כתבת לייפסטייל במנטה", "ביקורת חיובית בגלובס", "שיתוף פעולה עם @travel_il"],
  },
  {
    id: "8", month: "ינואר 2026", monthKey: "2026-01",
    client: "בוטיק מלון שרון", clientLetter: "ב",
    mentions: 28, articles: 7, reach: "19K", sentiment: 90,
    status: "נשלח",
    highlights: ["כתבת בוטיק מלונות ב-N12", "אזכור ב-Ynet נסיעות", "פוסט אינסטגרם ויראלי"],
  },
];

const months = ["הכל", "מרץ 2026", "פברואר 2026", "ינואר 2026"];
const clients = ["הכל", ...Array.from(new Set(reports.map((r) => r.client)))];

const stats = [
  { label: "דוחות שנשלחו", value: "24", change: "השנה" },
  { label: "טיוטות פתוחות", value: "3", change: "ממתינות לאישור" },
  { label: "ממוצע אזכורים", value: "48", change: "לדוח" },
  { label: "שביעות רצון", value: "96%", change: "מלקוחות" },
];

export default function ReportsPage() {
  const [monthFilter, setMonthFilter] = useState("הכל");
  const [clientFilter, setClientFilter] = useState("הכל");

  const filtered = reports.filter((r) => {
    const matchMonth = monthFilter === "הכל" || r.month === monthFilter;
    const matchClient = clientFilter === "הכל" || r.client === clientFilter;
    return matchMonth && matchClient;
  });

  return (
    <div className="min-h-screen" style={{ background: "#F5F0E8" }}>
      <header
        className="sticky top-0 z-10 border-b px-8 py-4 flex items-center justify-between"
        style={{ background: "rgba(245,240,232,0.92)", backdropFilter: "blur(12px)", borderColor: "#EDE6D6" }}
      >
        <div>
          <h1 className="text-xl font-700" style={{ color: "#1A1410" }}>דוחות</h1>
          <p className="text-sm" style={{ color: "#8B7355" }}>סיכומים חודשיים ודוחות ביצועים ללקוחות</p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 hover:opacity-90 shadow-sm"
          style={{ background: "#C9896A", color: "#1A1410" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          דוח חדש
        </button>
      </header>

      <div className="px-8 py-8 max-w-7xl mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {stats.map((s, i) => (
            <div key={i} className="rounded-2xl p-5 border" style={{ background: "#FFFFFF", borderColor: "#EDE6D6", boxShadow: "0 1px 3px rgba(26,20,16,0.06)" }}>
              <p className="text-xs font-500 mb-2" style={{ color: "#8B7355" }}>{s.label}</p>
              <p className="text-3xl font-700 mb-1" style={{ color: "#1A1410" }}>{s.value}</p>
              <p className="text-xs" style={{ color: "#C9896A" }}>{s.change}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6 flex-wrap items-center">
          <div className="flex gap-2">
            {months.map((m) => (
              <button
                key={m}
                onClick={() => setMonthFilter(m)}
                className="px-3 py-1.5 rounded-lg text-xs font-500 transition-all"
                style={
                  monthFilter === m
                    ? { background: "#C9896A", color: "#1A1410" }
                    : { background: "#FFFFFF", color: "#8B7355", border: "1px solid #EDE6D6" }
                }
              >
                {m}
              </button>
            ))}
          </div>
          <div className="h-5 w-px" style={{ background: "#EDE6D6" }} />
          <select
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs font-500 border outline-none cursor-pointer"
            style={{ background: "#FFFFFF", borderColor: "#EDE6D6", color: "#5C4A38" }}
          >
            {clients.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        {/* Report Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((report) => (
            <div
              key={report.id}
              className="rounded-2xl border overflow-hidden hover:shadow-md transition-all hover:-translate-y-0.5"
              style={{ background: "#FFFFFF", borderColor: "#EDE6D6", boxShadow: "0 1px 4px rgba(26,20,16,0.07)" }}
            >
              {/* Card Header */}
              <div className="px-6 pt-5 pb-4" style={{ background: "linear-gradient(135deg,#FFFFFF 0%,#FAF7F3 100%)" }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-700" style={{ background: "#F0D9C8", color: "#C9896A" }}>
                      {report.clientLetter}
                    </div>
                    <div>
                      <p className="text-sm font-700" style={{ color: "#1A1410" }}>{report.client}</p>
                      <p className="text-xs" style={{ color: "#8B7355" }}>{report.month}</p>
                    </div>
                  </div>
                  <span
                    className="text-xs font-600 px-2.5 py-1 rounded-full"
                    style={
                      report.status === "נשלח"
                        ? { background: "#EDFDF5", color: "#15803D" }
                        : { background: "#FFFBEB", color: "#B45309" }
                    }
                  >
                    {report.status}
                  </span>
                </div>
              </div>

              <div style={{ height: "1px", background: "#F5F0E8" }} />

              {/* Metrics */}
              <div className="grid grid-cols-4 divide-x divide-x-reverse" style={{ borderColor: "#F5F0E8" }}>
                {[
                  { label: "אזכורים", value: report.mentions },
                  { label: "כתבות", value: report.articles },
                  { label: "הגעה", value: report.reach },
                  { label: "חיובי", value: `${report.sentiment}%` },
                ].map((m, i) => (
                  <div key={i} className="flex flex-col items-center py-3 px-2">
                    <span className="text-lg font-700" style={{ color: "#1A1410" }}>{m.value}</span>
                    <span className="text-xs mt-0.5" style={{ color: "#8B7355" }}>{m.label}</span>
                  </div>
                ))}
              </div>

              <div style={{ height: "1px", background: "#F5F0E8" }} />

              {/* Highlights */}
              <div className="px-6 py-4">
                <p className="text-xs font-600 mb-2" style={{ color: "#8B7355" }}>הישגים בולטים</p>
                <ul className="flex flex-col gap-1.5">
                  {report.highlights.map((h, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs" style={{ color: "#5C4A38" }}>
                      <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "#C9896A" }} />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ height: "1px", background: "#F5F0E8" }} />

              {/* Actions */}
              <div className="px-6 py-4 flex gap-2">
                <button className="flex-1 py-2 rounded-xl text-xs font-600 hover:opacity-90 flex items-center justify-center gap-1.5" style={{ background: "#C9896A", color: "#1A1410" }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  הורד PDF
                </button>
                <button className="flex-1 py-2 rounded-xl text-xs font-500 border hover:bg-[#F5F0E8] flex items-center justify-center gap-1.5" style={{ borderColor: "#EDE6D6", color: "#8B7355" }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  שלח ללקוח
                </button>
                <button className="w-9 h-9 rounded-xl flex items-center justify-center border hover:bg-[#F5F0E8] shrink-0" style={{ borderColor: "#EDE6D6", color: "#8B7355" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center rounded-2xl border" style={{ background: "#FFFFFF", borderColor: "#EDE6D6", color: "#8B7355" }}>
            <p className="text-sm">לא נמצאו דוחות התואמים לסינון</p>
          </div>
        )}
      </div>
    </div>
  );
}
