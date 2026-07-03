import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Google (and other OAuth) providers send the user back here with a `code`.
// We exchange it for a logged-in session, then send them on.
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') || '/dashboard'

  if (code) {
    const supabase = createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${origin}${next}`)
  }
  return NextResponse.redirect(`${origin}/login?error=oauth`)
}
