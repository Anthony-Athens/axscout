# Team Weekly Statcast Metrics

The weekly Statcast pipeline groups pitch-level data into Monday-through-Sunday
team offense and pitching rows.

The local extraction window defaults to 30 days via
`STATCAST_LOOKBACK_DAYS`. Set `SEASON_START_DATE=YYYY-MM-DD` to refresh from
the season start through today. `STATCAST_START_DATE` takes precedence when a
custom start is needed, and `STATCAST_END_DATE` can pin the end date. All
weekly rows are upserted by season, week start, and team; existing rows outside
the selected window are not deleted.

## Offense

Batting average and OPS are derived directly from the terminal plate-appearance
`events` value in Statcast data. Hits include `single`, `double`, `triple`, and
`home_run`. Total bases use weights of 1, 2, 3, and 4 for those events.

Official at-bats include those hit events plus safely identified outs and
reached-on-error events: `field_error`, `field_out`, `fielders_choice`,
`fielders_choice_out`, `force_out`, `grounded_into_double_play`, `strikeout`,
`strikeout_double_play`, `double_play`, `triple_play`, and `other_out`.

Walks include `walk`, `intent_walk`, and `intentional_walk`. Hit by pitch uses
`hit_by_pitch`, and sacrifice flies use `sac_fly`.

The formulas are:

```text
BA  = H / AB
OBP = (H + BB + HBP) / (AB + BB + HBP + SF)
SLG = TB / AB
OPS = OBP + SLG
```

BA and OPS remain null when their required denominator is zero. Exit velocity,
home runs, and runs continue to use the existing Statcast calculations.

## Pitching

Strikeouts, average pitch speed, and average spin rate remain Statcast-derived.

ERA and WHIP come from the official MLB Stats API `byDateRange` pitching
summaries. For every week being loaded, the pipeline requests that week's
pitcher lines (the current week is capped at the refresh end date), totals
earned runs, walks, hits, and recorded outs per team, and applies:

```text
ERA  = earned_runs * 27 / outs
WHIP = (walks + hits_allowed) * 3 / outs
```

A team with no official outs in a fetched week gets null ERA and WHIP. If any
official request fails, the weekly rows are loaded without `era` and `whip`,
so the values already stored are kept rather than wiped. The separate
`build_pitching_summary_pipeline` still re-checks every stored week each day.

No FanGraphs or Baseball-Reference summary endpoints are used.
