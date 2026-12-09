"use client";

import type { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";

export type NavUser = { initial: string; label: string };

/** `undefined` while loading, `null` when signed out. */
export type NavUserState = NavUser | null | undefined;

function toNavUser(user: User | null | undefined): NavUser | null {
  if (!user) return null;
  const fullName = typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name.trim() : "";
  const label = fullName || user.email || "Your account";
  return { initial: label.charAt(0).toUpperCase() || "A", label };
}

/**
 * Signed-in user for the navbar, read from the Supabase session cookie in the
 * browser. This is display-only: pages that need auth still verify the user
 * on the server. Re-read on every route change, because login and logout run
 * as server actions that change the cookie without notifying this client.
 */
export function useNavUser(pathname: string): NavUserState {
  const [user, setUser] = useState<NavUserState>(undefined);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setUser(toNavUser(data.session?.user));
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(toNavUser(session?.user));
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [pathname]);

  return user;
}
