def _rate_from_totals(
    *,
    numerator: int,
    outs_recorded: int,
    innings_multiplier: int,
    digits: int,
) -> float | None:
    if outs_recorded <= 0:
        return None
    return round(numerator * innings_multiplier / outs_recorded, digits)


def build_player_pitching_updates(rows: list[dict]) -> list[dict]:
    grouped: dict[int, list[dict]] = {}
    for row in rows:
        player_id = row.get("mlb_player_id")
        if player_id is not None:
            grouped.setdefault(int(player_id), []).append(row)

    updates = []
    for player_id, player_rows in grouped.items():
        if len(player_rows) == 1:
            era = player_rows[0].get("era")
            whip = player_rows[0].get("whip")
        else:
            outs = sum(row.get("outs_recorded") or 0 for row in player_rows)
            earned_runs = sum(row.get("earned_runs") or 0 for row in player_rows)
            walks_and_hits = sum(
                (row.get("walks") or 0) + (row.get("hits_allowed") or 0)
                for row in player_rows
            )
            era = _rate_from_totals(
                numerator=earned_runs,
                outs_recorded=outs,
                innings_multiplier=27,
                digits=2,
            )
            whip = _rate_from_totals(
                numerator=walks_and_hits,
                outs_recorded=outs,
                innings_multiplier=3,
                digits=3,
            )

        if era is not None or whip is not None:
            updates.append(
                {
                    "mlb_player_id": player_id,
                    "era": era,
                    "whip": whip,
                }
            )

    return updates


def build_team_pitching_updates(rows: list[dict]) -> list[dict]:
    totals: dict[str, dict[str, int]] = {}
    for row in rows:
        abbreviation = row.get("team_abbreviation")
        if not abbreviation:
            continue
        team = totals.setdefault(
            abbreviation,
            {
                "outs": 0,
                "earned_runs": 0,
                "walks": 0,
                "hits_allowed": 0,
                "strikeouts": 0,
            },
        )
        team["outs"] += row.get("outs_recorded") or 0
        team["earned_runs"] += row.get("earned_runs") or 0
        team["walks"] += row.get("walks") or 0
        team["hits_allowed"] += row.get("hits_allowed") or 0
        team["strikeouts"] += row.get("strikeouts") or 0

    updates = []
    for abbreviation, team in totals.items():
        era = _rate_from_totals(
            numerator=team["earned_runs"],
            outs_recorded=team["outs"],
            innings_multiplier=27,
            digits=2,
        )
        whip = _rate_from_totals(
            numerator=team["walks"] + team["hits_allowed"],
            outs_recorded=team["outs"],
            innings_multiplier=3,
            digits=3,
        )
        if era is not None or whip is not None:
            updates.append(
                {
                    "team_abbreviation": abbreviation,
                    "innings_pitched": round(team["outs"] / 3, 3),
                    "earned_runs": team["earned_runs"],
                    "hits_allowed": team["hits_allowed"],
                    "walks": team["walks"],
                    "strikeouts": team["strikeouts"],
                    "era": era,
                    "whip": whip,
                }
            )

    return updates


def apply_team_weekly_pitching_rates(
    weekly_rows: list[dict],
    official_by_week: dict[tuple[str, str], list[dict]] | None,
) -> list[dict]:
    """Fill ERA and WHIP on weekly team pitching rows.

    ``official_by_week`` maps ``(week_start_date, week_end_date)`` to the
    official MLB byDateRange pitching rows for that week. When it is ``None``
    (the official source failed), ``era`` and ``whip`` are left off every row
    so an upsert keeps the values already stored. Keys stay uniform across
    rows because bulk upserts null out columns missing from some rows.
    """
    if official_by_week is None:
        return [
            {key: value for key, value in row.items() if key not in {"era", "whip"}}
            for row in weekly_rows
        ]

    rates: dict[tuple[str, str, str], dict] = {}
    for week, source_rows in official_by_week.items():
        for update in build_team_pitching_updates(source_rows):
            rates[(*week, update["team_abbreviation"])] = update

    enriched = []
    for row in weekly_rows:
        update = rates.get(
            (
                row.get("week_start_date"),
                row.get("week_end_date"),
                row.get("team_abbreviation"),
            ),
            {},
        )
        enriched.append(
            {**row, "era": update.get("era"), "whip": update.get("whip")}
        )
    return enriched
