import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signOut()

  if (error) {
    return NextResponse.redirect(new URL("/auth/login?error=Could not sign out", request.url))
  }

  return NextResponse.redirect(new URL("/auth/login", request.url))
}
