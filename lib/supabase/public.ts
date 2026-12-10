import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * Anonymous, cookie-free Supabase client for public data on pages that are
 * prerendered and refreshed on a timer (ISR). Reading cookies would make the
 * page render on every request, so only use this for data every visitor sees
 * the same way; anything per-user still needs `@/lib/supabase/server`.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );
}
