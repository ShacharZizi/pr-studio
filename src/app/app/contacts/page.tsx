"use client";

import { useState } from "react";

type Beat = "גסטרונומיה" | "טכנולוגיה" | "תרבות" | "כלכלה" | "לייפסטייל" | "חינוך" | "כללי";

interface Contact {
  id: string;
  name: string;
  initials: string;
  role: string;
  outlet: string;
  beat: Beat[];
  email: string;
  phone: string;
  lastContact: string;
  notes: string;
}

const contacts: Contact[] = [
  { id: "1", name: "דנה כהן", initials: "דכ", role: "כתבת גסטרונומיה", outlet: "ידיעות אחרונות", beat: ["גסטרונומיה"], email: "dana@ynet.co.il", phone: "050-1234567", lastContact: "לפני שבוע", notes: "מומחית לכתבות שף ואירועי אוכל" },
  { id: "2", name: "אורי לוי", initials: "אל", role: "עורך תרבות", outlet: "הארץ", beat: ["תרבות"], email: "uri@haaretz.co.il", phone: "052-2345678", lastContact: "לפני 3 ימים", notes: "עורך מגזין סוף שבוע, פתוח לבלעדיות" },
  { id: "3", name: "מיכל ברק", initials: "מב", role: "כתבת כלכלה וטכנולוגיה", outlet: "TheMarker", beat: ["כלכלה", "טכנולוגיה"], email: "michal@themarker.com", phone: "054-3456789", lastContact: "אתמול", notes: "מתמחה בסטארטאפים וגיוסי הון" },
  { id: "4", name: "יוסי שמיר", initials: "יש", role: "מגיש ועיתונאי", outlet: "גלי צה\"ל", beat: ["לייפסטייל", "גסטרונומיה"], email: "yossi@galgalatz.co.il", phone: "053-4567890", lastContact: "לפני שבוע", notes: "מגיש בוקר, פתוח לראיונות 7-9 בבוקר" },
  { id: "5", name: "ליאור עמית", initials: "לע", role: "כתב טכנולוגיה בכיר", outlet: "כלכליסט", beat: ["טכנולוגיה", "כלכלה"], email: "lior@calcalist.co.il", phone: "050-5678901", lastContact: "לפני יומיים", notes: "כותב על AI ופינטק, נמצא בוואטסאפ" },
  { id: "6", name: "נועה גרין", initials: "נג", role: "עורכת לייפסטייל", outlet: "מנטה", beat: ["לייפסטייל"], email: "noa@menta.co.il", phone: "052-6789012", lastContact: "לפני 5 ימים", notes: "מתמחה בנסיעות, ספא ואורח חיים" },
  { id: "7", name: "שמואל פלד", initials: "שפ", role: "כתב בכיר", outlet: "מעריב", beat: ["כללי"], email: "shmuel@maariv.co.il", phone: "054-7890123", lastContact: "לפני 10 ימים", notes: "כתבות חברה ותרבות, מעדיף מייל" },
  { id: "8", name: "יעל דוד", initials: "ידד", role: "כתבת אוכל ותרבות", outlet: "TimeOut ת\"א", beat: ["גסטרונומיה", "תרבות"], email: "yael@timeout.co.il", phone: "053-8901234", lastContact: "לפני 4 ימים", notes: "כותבת ביקורות מסעדות ואירועים" },
  { id: "9", name: "אלון ברוך", initials: "אב", role: "מפיק טלוויזיה", outlet: "ערוץ 12", beat: ["כללי", "תרבות"], email: "alon@ch12.co.il", phone: "050-9012345", lastContact: "לפני שבועיים", notes: "מפיק תוכניות תרבות, זמן מכין ארוך" },
  { id: "10", name: "רותם כץ", initials: "רכ", role: "כתבת אופנה ולייפסטייל", outlet: "גלובס", beat: ["לייפסטייל"], email: "rotem@globes.co.il", phone: "052-0123456", lastContact: "לפני 3 ימים", notes: "מתמחה בתעשיית האופנה ומותגים" },
  { id: "11", name: "גיל זהבי", initials: "גז", role: "עורך כלכלה", outlet: "Ynet", beat: ["כלכלה"], email: "gil@ynet.co.il", phone: "054-1234560", lastContact: "אתמול", notes: "עורך כתבות כלכלה ונדל\"ן, פעיל בלינקדאין" },
  { id: "12", name: "תמר שפיר", initials: "תש", role: "כתבת חינוך ואקדמיה", outlet: "הארץ", beat: ["חינוך", "כללי"], email: "tamar@haaretz.co.il", phone: "053-2345601", lastContact: "לפני 6 ימים", notes: "מכסה מוסדות אקדמיים ומדיניות חינוך" },
];

const beatFilters: (Beat | "הכל")[] = ["הכל", "גסטרונומיה", "טכנולוגיה", "תרבות", "כלכלה", "לייפסטייל", "חינוך", "כללי"];

const beatColors: Record<Beat, { bg: string; text: string }> = {
  "גסטרונומיה": { bg: "#F0D9C8", text: "#8B5E3C" },
  "טכנולוגיה":  { bg: "#DBEAFE", text: "#1E40AF" },
  "תרבות":      { bg: "#FCE7F3", text: "#9D174D" },
  "כלכלה":      { bg: "#EDFDF5", text: "#15803D" },
  "לייפסטייל":  { bg: "#EDE9FE", text: "#5B21B6" },
  "חינוך":      { bg: "#FEF9C3", text: "#854D0E" },
  "כללי":       { bg: "#F5F5F5", text: "#6B7280" },
};

const stats = [
  { label: "סה\"כ אנשי קשר", value: "47" },
  { label: "כתבים ועיתונאים", value: "28" },
  { label: "עורכים", value: "11" },
  { label: "מפיקים ומגישים", value: "8" },
];

export default function ContactsPage() {
  const [search, setSearch] = useState("");
  const [beatFilter, setBeatFilter] = useState<Beat | "הכל">("הכל");

  const filtered = contacts.filter((c) => {
    const matchSearch =
      c.name.includes(search) ||
      c.outlet.includes(search) ||
      c.role.includes(search);
    const matchBeat = beatFilter === "הכל" || c.beat.includes(beatFilter as Beat);
    return matchSearch && matchBeat;
  });

  return (
    <div className="min-h-screen" style={{ background: "#F5F0E8" }}>
      <header
        className="sticky top-0 z-10 border-b px-8 py-4 flex items-center justify-between"
        style={{ background: "rgba(245,240,232,0.92)", backdropFilter: "blur(12px)", borderColor: "#EDE6D6" }}
      >
        <div>
          <h1 className="text-xl font-700" style={{ color: "#1A1410" }}>אנשי קשר</h1>
          <p className="text-sm" style={{ color: "#8B7355" }}>עיתונאים, עורכים ואנשי מדיה</p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 hover:opacity-90 shadow-sm"
          style={{ background: "#C9896A", color: "#1A1410" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          הוסף איש קשר
        </button>
      </header>

      <div className="px-8 py-8 max-w-7xl mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {stats.map((s, i) => (
            <div key={i} className="rounded-2xl p-5 border" style={{ background: "#FFFFFF", borderColor: "#EDE6D6", boxShadow: "0 1px 3px rgba(26,20,16,0.06)" }}>
              <p className="text-xs font-500 mb-2" style={{ color: "#8B7355" }}>{s.label}</p>
              <p className="text-3xl font-700" style={{ color: "#1A1410" }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Search + Filters */}
        <div className="flex flex-col gap-3 mb-6">
          <div className="relative">
            <svg className="absolute top-1/2 -translate-y-1/2 end-3.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8B7355" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              type="text"
              placeholder="חיפוש לפי שם, כלי תקשורת או תפקיד..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pe-10 ps-4 py-2.5 rounded-xl border text-sm outline-none focus:border-[#C9896A] transition-colors"
              style={{ background: "#FFFFFF", borderColor: "#EDE6D6", color: "#1A1410" }}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {beatFilters.map((f) => (
              <button
                key={f}
                onClick={() => setBeatFilter(f)}
                className="px-3 py-1.5 rounded-lg text-xs font-500 transition-all"
                style={
                  beatFilter === f
                    ? { background: "#C9896A", color: "#1A1410" }
                    : { background: "#FFFFFF", color: "#8B7355", border: "1px solid #EDE6D6" }
                }
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Contacts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((contact) => (
            <div
              key={contact.id}
              className="rounded-2xl border p-5 hover:shadow-md transition-all hover:-translate-y-0.5"
              style={{ background: "#FFFFFF", borderColor: "#EDE6D6", boxShadow: "0 1px 4px rgba(26,20,16,0.07)" }}
            >
              {/* Top Row */}
              <div className="flex items-start gap-3 mb-3">
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-sm font-700 shrink-0" style={{ background: "#F0D9C8", color: "#C9896A" }}>
                  {contact.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-700" style={{ color: "#1A1410" }}>{contact.name}</p>
                  <p className="text-xs" style={{ color: "#8B7355" }}>{contact.role}</p>
                  <p className="text-xs font-500 mt-0.5" style={{ color: "#C9896A" }}>{contact.outlet}</p>
                </div>
                <span className="text-xs shrink-0" style={{ color: "#8B7355" }}>{contact.lastContact}</span>
              </div>

              {/* Beat Tags */}
              <div className="flex gap-1.5 flex-wrap mb-3">
                {contact.beat.map((b) => {
                  const bc = beatColors[b];
                  return (
                    <span key={b} className="text-xs px-2 py-0.5 rounded-full font-500" style={{ background: bc.bg, color: bc.text }}>
                      {b}
                    </span>
                  );
                })}
              </div>

              {/* Contact Info */}
              <div className="flex flex-col gap-1.5 mb-3">
                <div className="flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#8B7355" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  <span className="text-xs" style={{ color: "#5C4A38" }}>{contact.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#8B7355" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.89 12 19.79 19.79 0 0 1 1.85 3.35 2 2 0 0 1 3.83 1h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  <span className="text-xs" style={{ color: "#5C4A38" }}>{contact.phone}</span>
                </div>
              </div>

              {/* Notes */}
              <p className="text-xs px-3 py-2 rounded-lg mb-3" style={{ background: "#F5F0E8", color: "#5C4A38" }}>
                {contact.notes}
              </p>

              {/* Actions */}
              <div className="flex gap-2">
                <button className="flex-1 py-2 rounded-xl text-xs font-600 hover:opacity-90 flex items-center justify-center gap-1.5" style={{ background: "#C9896A", color: "#1A1410" }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  שלח מייל
                </button>
                <button className="flex-1 py-2 rounded-xl text-xs font-500 border hover:bg-[#F5F0E8] flex items-center justify-center gap-1.5" style={{ borderColor: "#EDE6D6", color: "#8B7355" }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 6s+0-2 2-2h2.16c.95 0 1.77.63 2 1.54l.83 3.47A2 2 0 0 1 6.07 11l-.6.6A11.04 11.04 0 0 0 12 18l.6-.6a2 2 0 0 1 2-.91l3.46.83A2 2 0 0 1 20 19.84V22s0 2-2 2c-9.94 0-18-8.06-18-18z"/></svg>
                  התקשר
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center rounded-2xl border" style={{ background: "#FFFFFF", borderColor: "#EDE6D6", color: "#8B7355" }}>
            <p className="text-sm">לא נמצאו אנשי קשר התואמים לחיפוש</p>
          </div>
        )}

        <p className="text-xs mt-4" style={{ color: "#8B7355" }}>
          מציג {filtered.length} מתוך {contacts.length} אנשי קשר
        </p>
      </div>
    </div>
  );
}
