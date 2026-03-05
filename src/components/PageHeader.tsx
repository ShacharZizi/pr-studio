import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  action?: ReactNode;
}

export default function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-20 -mx-4 md:-mx-8 px-4 md:px-8 py-4">
      <div
        className="surface px-5 md:px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
        style={{
          backdropFilter: "blur(12px)",
          background: "rgba(255,255,255,0.78)",
        }}
      >
        <div className="min-w-0">
          <h1 className="text-xl md:text-2xl font-extrabold text-[var(--color-text)] truncate">
            {title}
          </h1>
          <p className="text-sm text-[var(--color-muted)] mt-1 line-clamp-2">
            {subtitle}
          </p>
        </div>

        {action ? <div className="flex items-center gap-2">{action}</div> : null}
      </div>
    </header>
  );
}