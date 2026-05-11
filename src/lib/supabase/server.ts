import { createServerClient as ssrCreateServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// For API routes — service role, bypasses RLS, no cookie dependency.
export function createAdminClient() {
  return ssrCreateServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );
}

// For server components that need to read the current user's session.
export async function createSessionClient() {
  const cookieStore = await cookies();
  return ssrCreateServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => {},
      },
    }
  );
}
