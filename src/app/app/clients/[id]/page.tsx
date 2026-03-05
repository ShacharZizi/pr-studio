"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import AddMeetingDrawer from "@/components/AddMeetingDrawer";
import { supabase, type Client } from "@/lib/supabase";

type MeetingMini = {
  id: string;
  client_id: string;
  title: string;
  date: string;
  duration: number | null;
  summary: string | null;
};

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("he-IL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ClientProfilePage() {
  const params = useParams<{ id: string }>();
  const clientId = params?.id;

  const [client, setClient] = useState<Client | null>(null);
  const [meetings, setMeetings] = useState<MeetingMini[]>([]);
  const [loading, setLoading] = useState(true);

  const [tab, setTab] = useState<"meetings" | "notes" | "agent">("meetings");
  const [openAddMeeting, setOpenAddMeeting] = useState(false);

  async function loadClient() {
    const { data } = await supabase
      .from("clients")
      .select("*")
      .eq("id", clientId)
      .single();

    setClient(data);
    setLoading(false);
  }

  async function loadMeetings() {
    const { data } = await supabase
      .from("meetings")
      .select("*")
      .eq("client_id", clientId)
      .order("date", { ascending: false });

    setMeetings(data || []);
  }

  useEffect(() => {
    loadClient();
    loadMeetings();
  }, []);

  if (loading || !client) return null;

  return (
    <>
      <PageHeader
        title={client.name}
        subtitle="ניהול פגישות, מידע ו-PR Agent"
        action={
          <button
            className="btn-primary"
            onClick={() => setOpenAddMeeting(true)}
          >
            + פגישה
          </button>
        }
      />

      <div className="grid lg:grid-cols-[320px_1fr] gap-6 mt-6">

        {/* צד שמאל - פרטי לקוח */}
        <div className="panel p-5 space-y-4">

          <div>
            <p className="label">סטטוס</p>
            <p className="mt-1 font-bold">{client.status || "—"}</p>
          </div>

          <div>
            <p className="label">קטגוריה</p>
            <p className="mt-1">{client.category || "—"}</p>
          </div>

          <div>
            <p className="label">איש קשר</p>
            <p className="mt-1">{client.contact_name || "—"}</p>
          </div>

          <div>
            <p className="label">מייל</p>
            <p className="mt-1">{client.contact_email || "—"}</p>
          </div>

          <div>
            <p className="label">טלפון</p>
            <p className="mt-1">{client.contact_phone || "—"}</p>
          </div>

          {client.goals && (
            <div>
              <p className="label">מטרות</p>
              <p className="mt-1 text-sm text-gray-500">
                {client.goals}
              </p>
            </div>
          )}

        </div>

        {/* צד ימין */}
        <div className="space-y-4">

          {/* טאבים */}
          <div className="flex gap-2">
            <button
              onClick={() => setTab("meetings")}
              className={`btn-soft ${tab === "meetings" ? "opacity-100" : "opacity-60"}`}
            >
              פגישות
            </button>

            <button
              onClick={() => setTab("notes")}
              className={`btn-soft ${tab === "notes" ? "opacity-100" : "opacity-60"}`}
            >
              Notes
            </button>

            <button
              onClick={() => setTab("agent")}
              className={`btn-soft ${tab === "agent" ? "opacity-100" : "opacity-60"}`}
            >
              PR Agent
            </button>
          </div>

          {/* תוכן טאבים */}
          <div className="panel p-5">

            {tab === "meetings" && (
              <div className="space-y-4">
                {meetings.map((m) => (
                  <div
                    key={m.id}
                    className="border-b pb-3"
                  >
                    <p className="font-bold">{m.title}</p>

                    <p className="text-sm text-gray-500">
                      {fmtDate(m.date)}
                    </p>

                    {m.summary && (
                      <p className="text-sm mt-1 text-gray-400">
                        {m.summary}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {tab === "notes" && (
              <p className="text-sm text-gray-500">
                Notes יוצגו כאן
              </p>
            )}

            {tab === "agent" && (
              <p className="text-sm text-gray-500">
                PR Agent יוצג כאן
              </p>
            )}

          </div>

        </div>
      </div>

      <AddMeetingDrawer
        open={openAddMeeting}
        onClose={() => setOpenAddMeeting(false)}
        onSaved={loadMeetings}
        defaultClientId={clientId}
      />
    </>
  );
}