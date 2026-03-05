"use client";

import { useState } from "react";

type MediaType = "כתבה" | "ראיון" | "אזכור" | "רשתות חברתיות";
type Sentiment = "חיובי" | "ניטרלי";

interface MediaItem {
  id: string;
  outlet: string;
  outletLetter: string;
  headline: string;
  client: string;
  clientLetter: string;
  date: string;
  type: MediaType;
  sentiment: Sentiment;
  reach: string;
}

const mediaItems: MediaItem[] = [
  { id: "1", outlet: "ידיעות אחרונות", outletLetter: "י", headline: "מסעדת ים המלח: החוויה הגסטרונומית שכולם מדברים עליה", client: "מסעדת ים המלח", clientLetter: "מ", date: "3.3.26", type: "כתבה", sentiment: "חיובי", reach: "420K" },
  { id: "2", outlet: "הארץ", outletLetter: "ה", headline: "המכון הטכנולוגי מוביל מחקר פורץ דרך בתחום ה-AI", client: "המכון הטכנולוגי", clientLetter: "ה", date: "2.3.26", type: "כתבה", sentiment: "חיובי", reach: "280K" },
  { id: "3", outlet: "גלי צה\"ל", outletLetter: "ג", headline: "ראיון עם שף אורי כהן על מטבח ים תיכוני עכשווי", client: "מסעדת ים המלח", clientLetter: "מ", date: "1.3.26", type: "ראיון", sentiment: "חיובי", reach: "150K" },
  { id: "4", outlet: "מעריב", outletLetter: "מ", headline: "טרנד חתונות 2026: אולמות בוטיק מציעים חוויה אחרת", client: "אולם האירועים גן עדן", clientLetter: "א", date: "28.2.26", type: "כתבה", sentiment: "חיובי", reach: "195K" },
  { id: "5", outlet: "TheMarker", outletLetter: "T", headline: "נובה: הסטארטאפ הישראלי שמשנה את שוק ה-AI", client: "חברת הייטק נובה", clientLetter: "ח", date: "27.2.26", type: "כתבה", sentiment: "חיובי", reach: "340K" },
  { id: "6", outlet: "כלכליסט", outletLetter: "כ", headline: "המכון הטכנולוגי מגייס 200 סטודנטים מאסיה", client: "המכון הטכנולוגי", clientLetter: "ה", date: "25.2.26", type: "כתבה", sentiment: "ניטרלי", reach: "210K" },
  { id: "7", outlet: "ערוץ 12", outletLetter: "ע", headline: "כתבת מגזין: תרבות האוכל הישראלית 2026", client: "מסעדת ים המלח", clientLetter: "מ", date: "24.2.26", type: "ראיון", sentiment: "חיובי", reach: "890K" },
  { id: "8", outlet: "TimeOut ת\"א", outletLetter: "T", headline: "10 מסעדות שחייבים לנסות לפני שמגיע הקיץ", client: "מסעדת ים המלח", clientLetter: "מ", date: "22.2.26", type: "אזכור", sentiment: "חיובי", reach: "95K" },
  { id: "9", outlet: "Walla!", outletLetter: "W", headline: "חתונת החלומות: המדריך המלא לאולמות 2026", client: "אולם האירועים גן עדן", clientLetter: "א", date: "20.2.26", type: "כתבה", sentiment: "חיובי", reach: "520K" },
  { id: "10", outlet: "אינסטגרם", outletLetter: "א", headline: "@food_israel — פוסט ספא וחוויה: 45K לייקים", client: "ספא ריזורט כרמל", clientLetter: "ס", date: "18.2.26", type: "רשתות חברתיות", sentiment: "חיובי", reach: "85K" },
  { id: "11", outlet: "Ynet", outletLetter: "Y", headline: "נובה מגייסת 20M$ בסיבוב B — מהלך גדול בשוק ה-AI", client: "חברת הייטק נובה", clientLetter: "ח", date: "15.2.26", type: "כתבה", sentiment: "חיובי", reach: "480K" },
  { id: "12", outlet: "מנטה", outletLetter: "מ", headline: "כרמל ריזורט — ספא שמגדיר מחדש את הלוקסוס הישראלי", client: "ספא ריזורט כרמל", clientLetter: "ס", date: "12.2.26", type: "כתבה", sentiment: "חיובי", reach: "62K" },
  { id: "13", outlet: "גלובס", outletLetter: "ג", headline: "אולמות האירועים מתחדשים: מה מציעה הדור החדש", client: "אולם האירועים גן עדן", clientLetter: "א", date: "10.2.26", type: "אזכור", sentiment: "ניטרלי", reach: "175K" },
  { id: "14", outlet: "N12", outletLetter: "N", headline: "בוטיק מלון שרון — מגמת הבוטיק שמשנה את ענף המלונאות", client: "בוטיק מלון שרון", clientLetter: "ב", date: "8.2.26", type: "כתבה", sentiment: "חיובי", reach: "310K" },
];

const typeConfig: Record<MediaType, { bg: string; text: string }> = {
  "כתבה":            { bg: "#F0D9C8", text: "#8B5E3C" },
  "ראיון":           { bg: "#FCE7F3", text: "#9D174D" },
  "אזכור":           { bg: "#EDE9FE", text: "#5B21B6" },
  "רשתות חברתיות":  { bg: "#DBEAFE", text: "#1E40AF" },
};

const sentimentConfig: Record<Sentiment, { bg: string; text: string; dot: string }> = {
  "חיובי":  { bg: "#EDFDF5", text: "#15803D", dot: "#22C55E" },
  "ניטרלי": { bg: "#F5F5F5", text: "#6B7280", dot: "#9CA3AF" },
};

const typeFilters: (MediaType | "הכל")[] = ["הכל", "כתבה", "ראיון", "אזכור", "רשתות חברתיות"];

const stats = [
  { label: "סה\"כ אזכורים", value: "348", change: "+24% מהחודש שעבר" },
  { label: "כתבות מקיפות", value: "64", change: "14 החודש" },
  { label: "ראיונות", value: "23", change: "5 החודש" },
  { label: "הגעה כוללת", value: "4.8M", change: "קוראים ייחודיים" },
];

export default function MediaPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<MediaType | "הכל">("הכל");
  const [clientFilter, setClientFilter] = useState("הכל");

  const clients = ["הכל", ...Array.from(new Set(mediaItems.map((m) => m.client)))];

  const filtered = mediaItems.filter((m) => {
    const matchSearch = m.headline.includes(search) || m.outlet.includes(search) || m.client.includes(search);
    const matchType = typeFilter === "הכל" || m.type === typeFilter;
    const matchClient = clientFilter === "הכל" || m.client === clientFilter;
    return matchSearch && matchType && matchClient;
  });

  return (
    <div className="min-h-screen" style={{ background: "#F5F0E8" }}>
      <header
        className="sticky top-0 z-10 border-b px-8 py-4 flex items-center justify-between"
        style={{ background: "rgba(245,240,232,0.92)", backdropFilter: "blur(12px)", borderColor: "#EDE6D6" }}
      >
        <div>
          <h1 className="text-xl font-700" style={{ color: "#1A1410" }}>כיסוי מדיה</h1>
          <p className="text-sm" style={{ color: "#8B7355" }}>אזכורים, כתבות ופרסומים בתקשורת</p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 hover:opacity-90 shadow-sm"
          style={{ background: "#C9896A", color: "#1A1410" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          הוסף אזכור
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
        <div className="flex flex-col gap-3 mb-6">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <svg className="absolute top-1/2 -translate-y-1/2 end-3.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8B7355" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input
                type="text"
                placeholder="חיפוש לפי כותרת, כלי תקשורת או לקוח..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pe-10 ps-4 py-2.5 rounded-xl border text-sm outline-none focus:border-[#C9896A] transition-colors"
                style={{ background: "#FFFFFF", borderColor: "#EDE6D6", color: "#1A1410" }}
              />
            </div>
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl text-sm border outline-none cursor-pointer"
              style={{ background: "#FFFFFF", borderColor: "#EDE6D6", color: "#5C4A38" }}
            >
              {clients.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex gap-2 flex-wrap">
            {typeFilters.map((f) => (
              <button
                key={f}
                onClick={() => setTypeFilter(f)}
                className="px-3 py-1.5 rounded-lg text-xs font-500 transition-all"
                style={
                  typeFilter === f
                    ? { background: "#C9896A", color: "#1A1410" }
                    : { background: "#FFFFFF", color: "#8B7355", border: "1px solid #EDE6D6" }
                }
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Media List */}
        <div className="rounded-2xl border overflow-hidden" style={{ background: "#FFFFFF", borderColor: "#EDE6D6", boxShadow: "0 1px 4px rgba(26,20,16,0.07)" }}>
          {/* Header Row */}
          <div className="grid px-6 py-3 border-b text-xs font-600 uppercase tracking-wide" style={{ gridTemplateColumns: "40px 1.5fr 1fr 90px 80px 80px 80px", borderColor: "#F5F0E8", color: "#8B7355", background: "#FAF7F3" }}>
            <span></span>
            <span>כותרת</span>
            <span>לקוח</span>
            <span>כלי תקשורת</span>
            <span>סוג</span>
            <span>תחושה</span>
            <span>הגעה</span>
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center" style={{ color: "#8B7355" }}>
              <p className="text-sm">לא נמצאו פרסומים התואמים לחיפוש</p>
            </div>
          ) : (
            filtered.map((item) => {
              const tc = typeConfig[item.type];
              const sc = sentimentConfig[item.sentiment];
              return (
                <div
                  key={item.id}
                  className="grid items-center px-6 py-4 border-b last:border-b-0 hover:bg-[#FAF7F3] transition-colors"
                  style={{ gridTemplateColumns: "40px 1.5fr 1fr 90px 80px 80px 80px", borderColor: "#F5F0E8" }}
                >
                  {/* Outlet Avatar */}
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-700" style={{ background: "#F0D9C8", color: "#C9896A" }}>
                    {item.outletLetter}
                  </div>
                  {/* Headline + date */}
                  <div>
                    <p className="text-sm font-500 leading-snug" style={{ color: "#1A1410" }}>{item.headline}</p>
                    <p className="text-xs mt-0.5" style={{ color: "#8B7355" }}>{item.date}</p>
                  </div>
                  {/* Client */}
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-700 shrink-0" style={{ background: "#F0D9C8", color: "#C9896A" }}>
                      {item.clientLetter}
                    </div>
                    <span className="text-xs" style={{ color: "#5C4A38" }}>{item.client}</span>
                  </div>
                  {/* Outlet */}
                  <span className="text-xs font-500" style={{ color: "#5C4A38" }}>{item.outlet}</span>
                  {/* Type */}
                  <span className="text-xs px-2 py-1 rounded-full font-500 w-fit" style={{ background: tc.bg, color: tc.text }}>{item.type}</span>
                  {/* Sentiment */}
                  <div className="flex items-center gap-1.5 w-fit">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: sc.dot }} />
                    <span className="text-xs font-500" style={{ color: sc.text }}>{item.sentiment}</span>
                  </div>
                  {/* Reach */}
                  <span className="text-sm font-600" style={{ color: "#1A1410" }}>{item.reach}</span>
                </div>
              );
            })
          )}
        </div>

        <p className="text-xs mt-3" style={{ color: "#8B7355" }}>
          מציג {filtered.length} מתוך {mediaItems.length} פרסומים
        </p>
      </div>
    </div>
  );
}
