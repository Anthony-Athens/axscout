import contextlib
import io
import unittest
from datetime import date

from scripts.pipelines.build_team_weekly_statcast_pipeline import (
    fetch_official_weekly_pitching,
)
from scripts.transform.pitching_summary import apply_team_weekly_pitching_rates

WEEK = ("2026-06-01", "2026-06-07")


def _weekly_row(team: str) -> dict:
    return {
        "season": 2026,
        "week_start_date": WEEK[0],
        "week_end_date": WEEK[1],
        "team_abbreviation": team,
        "strikeouts": 50,
        "avg_pitch_speed": 93.1,
        "avg_spin_rate": 2300.0,
    }


def _official(team: str, outs: int, earned_runs: int, walks: int, hits: int) -> dict:
    return {
        "mlb_player_id": hash(team) % 100000,
        "team_abbreviation": team,
        "outs_recorded": outs,
        "earned_runs": earned_runs,
        "walks": walks,
        "hits_allowed": hits,
        "strikeouts": 0,
    }


class TeamWeeklyPitchingRatesTests(unittest.TestCase):
    def test_fills_era_and_whip_from_official_totals(self):
        rows = [_weekly_row("PIT"), _weekly_row("CHC")]
        official = {
            WEEK: [
                _official("PIT", outs=27 * 6, earned_runs=18, walks=20, hits=52),
            ]
        }

        enriched = apply_team_weekly_pitching_rates(rows, official)

        pit, chc = enriched
        self.assertEqual(pit["era"], 3.0)
        self.assertEqual(pit["whip"], 1.333)
        self.assertEqual(pit["avg_pitch_speed"], 93.1)
        # Fetched week with no official line for the team: explicit null.
        self.assertIsNone(chc["era"])
        self.assertIsNone(chc["whip"])
        self.assertEqual(set(pit), set(chc))

    def test_source_failure_leaves_rates_out_of_every_row(self):
        enriched = apply_team_weekly_pitching_rates([_weekly_row("PIT")], None)

        self.assertNotIn("era", enriched[0])
        self.assertNotIn("whip", enriched[0])
        self.assertEqual(enriched[0]["strikeouts"], 50)

    def test_fetch_clamps_current_week_to_window_end(self):
        calls = []

        def fake_fetch(season, start_date, end_date):
            calls.append((season, start_date, end_date))
            return []

        with contextlib.redirect_stdout(io.StringIO()):
            result = fetch_official_weekly_pitching(
                [_weekly_row("PIT"), _weekly_row("CHC")],
                date(2026, 6, 3),
                fetch=fake_fetch,
            )

        self.assertEqual(calls, [(2026, "2026-06-01", "2026-06-03")])
        self.assertEqual(result, {WEEK: []})

    def test_fetch_failure_returns_none(self):
        def failing_fetch(season, start_date, end_date):
            raise RuntimeError("MLB down")

        with contextlib.redirect_stdout(io.StringIO()):
            result = fetch_official_weekly_pitching(
                [_weekly_row("PIT")],
                date(2026, 6, 7),
                fetch=failing_fetch,
            )

        self.assertIsNone(result)


if __name__ == "__main__":
    unittest.main()
