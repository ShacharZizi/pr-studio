"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  {
    href: "/dashboard",
    label: "הלקוחות שלי",
    matchPaths: ["/dashboard", "/clients"],
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    href: "/week",
    label: "השבוע שלי",
    matchPaths: ["/week"],
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4" />
        <path d="M8 2v4" />
        <path d="M3 10h21" />
      </svg>
    ),
  },
  {
    href: "/meetings",
    label: "פגישות",
    matchPaths: ["/meetings"],
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
        <path d="M7 8h10" />
        <path d="M7 12h6" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  function isActive(matchPaths: string[]) {
    return matchPaths.some((p) => pathname === p || pathname.startsWith(p + "/"));
  }

  return (
    <aside className="hidden md:flex w-[280px] min-h-screen sticky top-0 p-4">
      <div className="surface w-full flex flex-col overflow-hidden">
        <div className="px-5 py-5 border-b" style={{ borderColor: "var(--color-border)" }}>
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <div className="text-lg font-extrabold text-[var(--color-text)] leading-tight">
                PR Studio
              </div>
              <div className="text-xs text-[var(--color-muted)] mt-1">
                לקוחות • פגישות • Agent
              </div>
            </div>

            <span
              className="badge"
              style={{ borderColor: "rgba(201,137,106,0.35)", background: "rgba(250,243,238,0.7)" }}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: "var(--color-accent)" }} />
              בטא
            </span>
          </div>
        </div>

        <nav className="p-3 flex flex-col gap-2">
          {nav.map((item) => {
            const active = isActive(item.matchPaths);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "flex items-center gap-3 px-4 py-3 rounded-2xl transition",
                  active
                    ? "text-[var(--color-accent-2)]"
                    : "text-[var(--color-text)] hover:bg-black/5",
                ].join(" ")}
                style={
                  active
                    ? {
                        background: "rgba(201,137,106,0.14)",
                        border: "1px solid rgba(201,137,106,0.20)",
                      }
                    : undefined
                }
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="font-bold text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-4 border-t" style={{ borderColor: "var(--color-border)" }}>
          <div className="text-xs text-[var(--color-muted)] leading-relaxed">
            טיפ: בתוך כל לקוח יש לך Agent שמבין פגישות ו-Notes.
          </div>
        </div>
      </div>
    </aside>
  );
}