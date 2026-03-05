"use client";

import { useState } from "react";

type CampaignStatus = "פעיל" | "בתכנון" | "הושלם";
type CampaignType = "PR" | "אירוע" | "מדיה חברתית" | "ראיון";

interface Campaign {
  id: string;
  name: string;
  client: string;
  clientLetter: string;
  type: CampaignType;
  status: CampaignStatus;
  startDate: string;
  endDate: string;
  mediaHits: number;
  target: number;
  description: string;
}

const campaigns: Campaign[] = [
  { id: "1", name: "השקת תפריט קיץ 2026", client: "מסעדת ים המלח", clientLetter: "מ", type: "PR", status: "פעיל", startDate: "מרץ 2026", endDate: "מאי 2026", mediaHits: 18, target: 30, description: "קמפיין PR להשקת תפריט קיץ חדש עם אירוע מדיה ייחודי לעיתונאים ובלוגרים בתחום האוכל." },
  { id: "2", name: "ערב שף אורח — ג'אמי אוליבר", client: "מסעדת ים המלח", clientLetter: "מ", type: "אירוע", status: "בתכנון", startDate: "אפריל 2026", endDate: "אפריל 2026", mediaHits: 0, target: 20, description: "אירוע בלעדי עם שף בינלאומי. הזמנת 30 עיתונאים ומשפיענים." },
  { id: "3", name: "קמפיין עונת חתונות 2026", client: "אולם האירועים גן עדן", clientLetter: "א", type: "PR", status: "בתכנון", startDate: "מרץ 2026", endDate: "יוני 2026", mediaHits: 4, target: 25, description: "מיצוב האולם כיעד פרמיום לחתונות ואירועים עסקיים. כולל כתבות בטוני ובאינסטגרם." },
  { id: "4", name: "כנס מחקר וחדשנות שנתי", client: "המכון הטכנולוגי הישראלי", clientLetter: "ה", type: "אירוע", status: "פעיל", startDate: "אפריל 2026", endDate: "אפריל 2026", mediaHits: 12, target: 40, description: "כנס שנתי ב-600 משתתפים. כיסוי מדיה רחב בתקשורת הכלכלית והטכנולוגית." },
  { id: "5", name: "גיוס סטודנטים בינלאומי", client: "המכון הטכנולוגי הישראלי", clientLetter: "ה", type: "PR", status: "פעיל", startDate: "ינואר 2026", endDate: "יוני 2026", mediaHits: 31, target: 50, description: "קמפיין PR בינלאומי למשיכת סטודנטים ממדינות אסיה ואירופה לתוכניות מחקר." },
  { id: "6", name: "פרמיום בוטיק — השקת עונה", client: "בוטיק מלון שרון", clientLetter: "ב", type: "PR", status: "פעיל", startDate: "פברואר 2026", endDate: "אפריל 2026", mediaHits: 22, target: 30, description: "קמפיין לקידום חבילות אירוח בעונת האביב. שיתוף פעולה עם בלוגרי נסיעות." },
  { id: "7", name: "חגיגת עשור — נובה", client: "חברת הייטק נובה", clientLetter: "ח", type: "אירוע", status: "בתכנון", startDate: "יוני 2026", endDate: "יוני 2026", mediaHits: 0, target: 35, description: "אירוע יח\"צני מרכזי לציון 10 שנות פעילות. כנס, תערוכה ואירוע לעיתונאים." },
  { id: "8", name: "PR מוצר חדש — פלטפורמת AI", client: "חברת הייטק נובה", clientLetter: "ח", type: "PR", status: "פעיל", startDate: "מרץ 2026", endDate: "אפריל 2026", mediaHits: 28, target: 45, description: "השקת פלטפורמת AI חדשנית לשוק הישראלי. ראיונות עם TheMarker, כלכליסט ו-Ynet." },
  { id: "9", name: "מדיה חברתית — ריזורט חורף", client: "ספא ריזורט כרמל", clientLetter: "ס", type: "מדיה חברתית", status: "הושלם", startDate: "ינואר 2026", endDate: "מרץ 2026", mediaHits: 45, target: 40, description: "קמפיין אינסטגרם ופינטרסט לקידום חבילות ספא חורפיות. הגיע לקהל של 85K." },
  { id: "10", name: "כתבות ייחוד ספא — ביקורות", client: "ספא ריזורט כרמל", clientLetter: "ס", type: "ראיון", status: "הושלם", startDate: "ינואר 2026", endDate: "פברואר 2026", mediaHits: 18, target: 15, description: "סדרת ביקורות וכתבות חוויה בכלי תקשורת לייפסטייל מובילים." },
];

const statusConfig: Record<CampaignStatus, { bg: string; text: string; dot: string }> = {
  "פעיל":    { bg: "#EDFDF5", text: "#15803D", dot: "#22C55E" },
  "בתכנון":  { bg: "#FFFBEB", text: "#B45309", dot: "#F59E0B" },
  "הושלם":   { bg: "#EFF6FF", text: "#1D4ED8", dot: "#3B82F6" },
};

const typeConfig: Record<CampaignType, { bg: string; text: string }> = {
  "PR":              { bg: "#F0D9C8", text: "#8B5E3C" },
  "אירוע":          { bg: "#FCE7F3", text: "#9D174D" },
  "מדיה חברתית":   { bg: "#EDE9FE", text: "#5B21B6" },
  "ראיון":          { bg: "#DBEAFE", text: "#1E40AF" },
};

const statusFilters: (CampaignStatus | "הכל")[] = ["הכל", "פעיל", "בתכנון", "הושלם"];

const stats = [
  { label: "קמפיינים פעילים", value: "6" },
  { label: "בתכנון", value: "3" },
  { label: "הושלמו השנה", value: "18" },
  { label: "ממוצע אזכורים", value: "24" },
];

export default function CampaignsPage() {
  const [statusFilter, setStatusFilter] = useState<CampaignStatus | "הכל">("הכל");
  const [clientFilter, setClientFilter] = useState("הכל");

  const clients = ["הכל", ...Array.from(new Set(campaigns.map((c) => c.client)))];

  const filtered = campaigns.filter((c) => {
    const matchStatus = statusFilter === "הכל" || c.status === statusFilter;
    const matchClient = clientFilter === "הכל" || c.client === clientFilter;
    return matchStatus && matchClient;
  });

  return (
    <div className="min-h-screen" style={{ background: "#F5F0E8" }}>
      <header
        className="sticky top-0 z-10 border-b px-8 py-4 flex items-center justify-between"
        style={{ background: "rgba(245,240,232,0.92)", backdropFilter: "blur(12px)", borderColor: "#EDE6D6" }}
      >
        <div>
          <h1 className="text-xl font-700" style={{ color: "#1A1410" }}>קמפיינים</h1>
          <p className="text-sm" style={{ color: "#8B7355" }}>ניהול קמפיינים ויחסי ציבור פעילים</p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 hover:opacity-90 shadow-sm"
          style={{ background: "#C9896A", color: "#1A1410" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          קמפיין חדש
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

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6 items-center">
          <div className="flex gap-2">
            {statusFilters.map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className="px-3 py-1.5 rounded-lg text-xs font-500 transition-all"
                style={
                  statusFilter === f
                    ? { background: "#C9896A", color: "#1A1410" }
                    : { background: "#FFFFFF", color: "#8B7355", border: "1px solid #EDE6D6" }
                }
              >
                {f}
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

        {/* Campaign List */}
        <div className="flex flex-col gap-4">
          {filtered.map((campaign) => {
            const sc = statusConfig[campaign.status];
            const tc = typeConfig[campaign.type];
            const progress = Math.min(100, Math.round((campaign.mediaHits / campaign.target) * 100));
            return (
              <div
                key={campaign.id}
                className="rounded-2xl border p-6 hover:shadow-md transition-all"
                style={{ background: "#FFFFFF", borderColor: "#EDE6D6", boxShadow: "0 1px 4px rgba(26,20,16,0.07)" }}
              >
                <div className="flex items-start gap-4">
                  {/* Client Avatar */}
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-base font-700 shrink-0 mt-0.5" style={{ background: "#F0D9C8", color: "#C9896A" }}>
                    {campaign.clientLetter}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h3 className="text-base font-700" style={{ color: "#1A1410" }}>{campaign.name}</h3>
                        <p className="text-sm mt-0.5" style={{ color: "#8B7355" }}>{campaign.client}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs px-2.5 py-1 rounded-full font-500" style={{ background: tc.bg, color: tc.text }}>{campaign.type}</span>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: sc.bg }}>
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: sc.dot }} />
                          <span className="text-xs font-600" style={{ color: sc.text }}>{campaign.status}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm mb-4 leading-relaxed" style={{ color: "#5C4A38" }}>{campaign.description}</p>

                    <div className="flex items-center gap-6">
                      {/* Dates */}
                      <div className="flex items-center gap-1.5">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#8B7355" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        <span className="text-xs" style={{ color: "#8B7355" }}>{campaign.startDate} — {campaign.endDate}</span>
                      </div>

                      {/* Progress */}
                      <div className="flex-1 max-w-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs" style={{ color: "#8B7355" }}>
                            {campaign.mediaHits} / {campaign.target} אזכורים
                          </span>
                          <span className="text-xs font-600" style={{ color: "#C9896A" }}>{progress}%</span>
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "#F0D9C8" }}>
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${progress}%`, background: "#C9896A" }}
                          />
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 mr-auto">
                        <button className="text-xs px-3 py-1.5 rounded-lg font-500 border hover:bg-[#F5F0E8] transition-colors" style={{ borderColor: "#EDE6D6", color: "#8B7355" }}>
                          פרטים
                        </button>
                        <button className="text-xs px-3 py-1.5 rounded-lg font-500 hover:opacity-90" style={{ background: "#C9896A", color: "#1A1410" }}>
                          עדכן
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs mt-4" style={{ color: "#8B7355" }}>
          מציג {filtered.length} מתוך {campaigns.length} קמפיינים
        </p>
      </div>
    </div>
  );
}
