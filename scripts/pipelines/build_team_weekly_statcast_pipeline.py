from datetime import date

from scripts.config.settings import STATCAST_LOOKBACK_DAYS
from scripts.extract.mlb_pitching_stats import fetch_mlb_pitching_stats
from scripts.extract.statcast import fetch_statcast
from scripts.load.team_weekly_statcast import (
    load_team_season_statcast,
    load_team_weekly_statcast,
)
from scripts.transform.team_weekly_statcast import (
    build_team_season_statcast_rows,
    build_team_weekly_statcast_rows,
)
from scripts.transform.pitching_summary import apply_team_weekly_pitching_rates
from scripts.utils.date_windows import resolve_statcast_window
from scripts.utils.refresh_log import (
    mark_refresh_failed,
    mark_refresh_success,
    start_refresh,
)

PIPELINE_NAME = "build_team_weekly_statcast_pipeline"


def fetch_official_weekly_pitching(
    pitching_rows: list[dict],
    window_end: date,
    fetch=fetch_mlb_pitching_stats,
) -> dict[tuple[str, str], list[dict]] | None:
    """Fetch official MLB pitching lines for every week being loaded.

    Returns None if any request fails, so the load keeps the ERA and WHIP
    already stored instead of mixing fresh and missing weeks.
    """
    weeks = sorted(
        {
            (row["week_start_date"], row["week_end_date"])
            for row in pitching_rows
            if row.get("week_start_date") and row.get("week_end_date")
        }
    )
    official: dict[tuple[str, str], list[dict]] = {}
    try:
        for start_date, end_date in weeks:
            # The current week can end in the future; ask only for days played.
            request_end = min(date.fromisoformat(end_date), window_end)
            request_end = max(request_end, date.fromisoformat(start_date))
            official[(start_date, end_date)] = fetch(
                date.fromisoformat(start_date).year,
                start_date=start_date,
                end_date=request_end.isoformat(),
            )
    except Exception as error:
        print(
            "Official weekly pitching summaries were unavailable; keeping "
            f"stored weekly ERA and WHIP: {error}"
        )
        return None
    print(f"Official weekly pitching summaries fetched for {len(official)} weeks.")
    return official


def main(lookback_days: int | None = None) -> None:
    days = STATCAST_LOOKBACK_DAYS if lookback_days is None else lookback_days
    window = resolve_statcast_window(days)
    print(
        "Team Statcast refresh window: "
        f"start={window.start_date}, end={window.end_date} "
        f"({window.source})."
    )
    run_id = start_refresh(
        pipeline_name=PIPELINE_NAME,
        source_date=str(window.end_date),
    )

    try:
        statcast_data = fetch_statcast(
            start_date=str(window.start_date),
            end_date=str(window.end_date),
        )
        print(f"Team Statcast rows extracted: {len(statcast_data)}.")
        offense_rows, pitching_rows = build_team_weekly_statcast_rows(
            statcast_data
        )
        pitching_rows = apply_team_weekly_pitching_rates(
            pitching_rows,
            fetch_official_weekly_pitching(pitching_rows, window.end_date),
        )
        offense_loaded, pitching_loaded = load_team_weekly_statcast(
            offense_rows,
            pitching_rows,
        )
        season_offense_loaded = 0
        season_pitching_loaded = 0
        if window.covers_season_to_date:
            season_offense_rows, season_pitching_rows = (
                build_team_season_statcast_rows(statcast_data)
            )
            season_offense_loaded, season_pitching_loaded = (
                load_team_season_statcast(
                    season_offense_rows,
                    season_pitching_rows,
                )
            )
        else:
            print(
                "Skipping team season Statcast aggregates because the "
                "extraction window does not cover the season start."
            )

        records_loaded = (
            offense_loaded
            + pitching_loaded
            + season_offense_loaded
            + season_pitching_loaded
        )
        print(f"Team Statcast aggregate rows loaded: {records_loaded}.")

        mark_refresh_success(
            run_id=run_id,
            records_loaded=records_loaded,
        )

        print(
            "Team weekly Statcast refresh complete: "
            f"{offense_loaded} offense rows, "
            f"{pitching_loaded} pitching rows, "
            f"{season_offense_loaded} season offense rows, "
            f"{season_pitching_loaded} season pitching rows."
        )

    except Exception as error:
        mark_refresh_failed(
            run_id=run_id,
            error_message=str(error),
        )
        print(f"Team weekly Statcast refresh failed: {error}")
        raise


if __name__ == "__main__":
    main()
