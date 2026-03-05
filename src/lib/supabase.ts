import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type ClientStatus = "פעיל" | "בתכנון" | "בהמתנה";

export interface Client {
  id: string;
  name: string;
  category: string;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  description: string | null;
  goals: string | null;
  status: ClientStatus;
  created_at: string;
}

export interface Campaign {
  id: string;
  client_id: string;
  name: string;
  type: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  media_hits: number;
  target: number;
}

export interface Contact {
  id: string;
  name: string;
  role: string;
  outlet: string;
  beat: string[];
  email: string | null;
  phone: string | null;
  notes: string | null;
}

export interface Meeting {
  id: string;
  client_id: string;
  title: string;
  date: string;
  duration: number | null;
  summary: string | null;
  action_items: string[] | null;
  recording_url: string | null;
}
