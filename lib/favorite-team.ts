import "server-only";

import { createClient } from "@/lib/supabase/server";

/**
 * Abbreviations of the signed-in user's favorite teams, oldest favorite first.
 * Empty when signed out or on any error, so callers can fall back to their
 * normal defaults.
 */
export async function getFavoriteTeamAbbreviations(): Promise<string[]> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from("user_favorite_teams")
      .select("created_at, teams(abbreviation)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(30);
    if (error || !data) return [];

    return data
      .map((row) => {
        const team = row.teams as { abbreviation?: string } | { abbreviation?: string }[] | null;
        const abbreviation = Array.isArray(team) ? team[0]?.abbreviation : team?.abbreviation;
        return abbreviation?.trim().toUpperCase();
      })
      .filter((abbreviation): abbreviation is string => Boolean(abbreviation));
  } catch {
    return [];
  }
}
