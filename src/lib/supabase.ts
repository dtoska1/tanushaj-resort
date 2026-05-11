import { createBrowserClient as ssrCreateBrowserClient, createServerClient as ssrCreateServerClient } from '@supabase/ssr';

// Browser client — @supabase/ssr syncs session to cookies (required for proxy auth)
export function createBrowserClient() {
  return ssrCreateBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// Server client (API routes) — uses service role key; async because cookies() is async in Next.js 16.
// next/headers is dynamically imported so this file stays safe to import in client components.
export async function createServerClient() {
  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();
  return ssrCreateServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // ignore — called from a Server Component
          }
        },
      },
    }
  );
}
