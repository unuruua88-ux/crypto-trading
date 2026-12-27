// This file is no longer needed with Supabase Auth
// Keeping for reference - delete this folder if using Supabase Auth only

// Supabase Auth handles authentication through:
// 1. /auth/callback route for OAuth callbacks
// 2. Client-side signIn/signOut via @supabase/supabase-js

export async function GET() {
  return new Response('Supabase Auth is now handling authentication. Use /auth/callback for OAuth.', { status: 200 })
}

export async function POST() {
  return new Response('Supabase Auth is now handling authentication.', { status: 200 })
}
