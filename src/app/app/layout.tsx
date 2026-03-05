import "../globals.css";
import Sidebar from "@/components/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell flex min-h-screen bg-[var(--bg)]">
      <Sidebar />

      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-6">
          {children}
        </div>
      </main>
    </div>
  );
}