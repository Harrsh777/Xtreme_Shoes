import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

interface VisitorRecord {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  source: string;
  created_at: string;
}

// In-memory persistent cache for visitors in dev/fallback
const fallbackVisitors: VisitorRecord[] = [
  {
    id: "lead-1",
    full_name: "Aman Verma",
    email: "aman.verma@gmail.com",
    phone: "+91 98234 56789",
    source: "welcome_modal_10s",
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "lead-2",
    full_name: "Pooja Malhotra",
    email: "pooja.m@outlook.com",
    phone: "+91 99876 54321",
    source: "welcome_modal_10s",
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: "lead-3",
    full_name: "Karan Johar",
    email: "karan.j@gmail.com",
    phone: "+91 91234 56780",
    source: "welcome_modal_10s",
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
];

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || url.includes("your-project-ref")) {
    return null;
  }
  return createClient(url, key);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fullName, email, phone, source } = body;

    const newVisitor: VisitorRecord = {
      id: `vis-${Date.now()}`,
      full_name: fullName || null,
      email: email || null,
      phone: phone || null,
      source: source || "welcome_modal_10s",
      created_at: new Date().toISOString(),
    };

    // Store in fallback memory
    fallbackVisitors.unshift(newVisitor);

    // Try Supabase if configured
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from("visitors").insert([
        {
          full_name: fullName,
          email,
          phone,
          source: source || "welcome_modal_10s",
        },
      ]);
    }

    return NextResponse.json({ success: true, visitor: newVisitor });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to save visitor";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("visitors")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return NextResponse.json({ visitors: data });
      }
    }

    return NextResponse.json({ visitors: fallbackVisitors });
  } catch {
    return NextResponse.json({ visitors: fallbackVisitors });
  }
}
