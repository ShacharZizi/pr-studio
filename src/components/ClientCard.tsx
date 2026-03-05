import Link from "next/link";
import { Client } from "@/lib/supabase";

interface Props {
  client: Client;
  lastActivity: string | null;
  view?: "grid" | "list";
}

const statusMeta: Record<
  string,
  { dot: string; bg: string; text: string; border: string }
> = {
  פעיל: {
    dot: "#22C55E",
    bg: "rgba(34,197,94,0.10)",
    text: "#166534",
    border: "rgba(34,197,94,0.18)",
  },
  בתכנון: {
    dot: "#F59E0B",
    bg: "rgba(245,158,11,0.10)",
    text: "#92400E",
    border: "rgba(245,158,11,0.18)",
  },
  בהמתנה: {
    dot: "#9CA3AF",
    bg: "rgba(156,163,175,0.10)",
    text: "#374151",
    border: "rgba(156,163,175,0.18)",
  },
};

function relativeDate(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (diff === 0) return "היום";
  if (diff === 1) return "אתמול";
  if (diff < 7) return `לפני ${diff} ימים`;
  if (diff < 30) return `לפני ${Math.floor(diff / 7)} שבועות`;
  if (diff < 365) return `לפני ${Math.floor(diff / 30)} חודשים`;
  return `לפני ${Math.floor(diff / 365)} שנים`;
}

export default function ClientCard({ client, lastActivity, view = "grid" }: Props) {
  const initials = client.name.trim().charAt(0);
  const meta = statusMeta[client.status] ?? statusMeta["בהמתנה"];
  const activity = relativeDate(lastActivity ?? client.created_at);

  const badgeStyle: React.CSSProperties = {
    background: meta.bg,
    color: meta.text,
    border: `1px solid ${meta.border}`,
  };

  const avatarStyle: React.CSSProperties = {
    background:
      "radial-gradient(120px 120px at 30% 20%, rgba(201,137,106,0.25), rgba(255,255,255,0.0) 55%), white",
    border: "1px solid var(--color-border)",
  };

  if (view === "list") {
    return (
      <Link
        href={`/app/clients/${client.id}`}
        className="block"
      >
        <div className="panel px-5 py-4 hover:shadow-[var(--shadow-card)] transition">
          <div className="flex items-start gap-4">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center font-extrabold"
              style={avatarStyle}
            >
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-[var(--color-text)] truncate">
                      {client.name}
                    </h3>
                    <span className="badge" style={badgeStyle}>
                      <span className="w-2 h-2 rounded-full" style={{ background: meta.dot }} />
                      {client.status}
                    </span>
                  </div>

                  <p className="text-sm text-[var(--color-muted)] mt-1 line-clamp-2">
                    {client.category || "—"}{" "}
                    {client.contact_name ? `• ${client.contact_name}` : ""}
                  </p>
                </div>

                <div className="text-xs text-[var(--color-subtle)] shrink-0">
                  פעילות: <span className="font-bold text-[var(--color-muted)]">{activity}</span>
                </div>
              </div>

              {(client.description || client.goals) ? (
                <p className="mt-3 text-sm text-[var(--color-muted)] line-clamp-2 leading-relaxed">
                  {client.goals || client.description}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // grid view
  return (
    <Link href={`/app/clients/${client.id}`} className="block">
      <div className="card p-5 hover:translate-y-[-1px] hover:shadow-[var(--shadow-card)] transition">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold"
              style={avatarStyle}
            >
              {initials}
            </div>

            <div className="min-w-0">
              <h3 className="font-extrabold text-[var(--color-text)] truncate">
                {client.name}
              </h3>
              <p className="text-sm text-[var(--color-muted)] truncate mt-0.5">
                {client.category || "קטגוריה לא הוגדרה"}
              </p>
            </div>
          </div>

          <span className="badge shrink-0" style={badgeStyle}>
            <span className="w-2 h-2 rounded-full" style={{ background: meta.dot }} />
            {client.status}
          </span>
        </div>

        <div className="mt-4 divider" />

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="text-xs text-[var(--color-subtle)]">
            פעילות אחרונה{" "}
            <span className="font-bold text-[var(--color-muted)]">{activity}</span>
          </div>

          <span className="text-xs text-[var(--color-accent-2)] font-bold">
            פתח לקוח →
          </span>
        </div>

        {(client.goals || client.description) ? (
          <p className="mt-4 text-sm text-[var(--color-muted)] line-clamp-3 leading-relaxed">
            {client.goals || client.description}
          </p>
        ) : (
          <p className="mt-4 text-sm text-[var(--color-subtle)]">
            אין עדיין תקציר/מטרות — מומלץ להוסיף כדי שה-Agent יעבוד חכם יותר.
          </p>
        )}
      </div>
    </Link>
  );
}