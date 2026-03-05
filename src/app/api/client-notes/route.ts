import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function getAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(req: Request) {
  try {
    const admin = getAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const client_id = body?.client_id as string | undefined;
    const title = body?.title as string | undefined;
    const content = body?.content as string | undefined;
    const source = (body?.source as string | undefined) ?? "agent";

    if (!client_id || !title || !content) {
      return NextResponse.json(
        { error: "Missing client_id/title/content" },
        { status: 400 }
      );
    }

    const { data, error } = await admin
      .from("client_notes")
      .insert([{ client_id, title, content, source }])
      .select("id,client_id,title,content,source,created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Insert failed", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ note: data });
  } catch (e: any) {
    return NextResponse.json(
      { error: "Server error", details: e?.message ?? String(e) },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const admin = getAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY" },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(req.url);
    const client_id = searchParams.get("client_id");

    if (!client_id) {
      return NextResponse.json({ error: "Missing client_id" }, { status: 400 });
    }

    const { data, error } = await admin
      .from("client_notes")
      .select("id,client_id,title,content,source,created_at")
      .eq("client_id", client_id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json(
        { error: "Select failed", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ notes: data ?? [] });
  } catch (e: any) {
    return NextResponse.json(
      { error: "Server error", details: e?.message ?? String(e) },
      { status: 500 }
    );
  }
}