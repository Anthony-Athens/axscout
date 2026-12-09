import DataTable, { type DataTableColumn } from "@/components/ui/DataTable";
import PitchTypeChip from "@/components/ui/PitchTypeChip";
import { mph, num, pct, rate, rpm } from "@/lib/format";

type Detail = "full" | "compact";

/** Fits both the profile arsenal rows and the (narrower) matchup arsenal rows. */
type PitchArsenalRow = {
  pitchType: string;
  pitchName: string | null;
  usageRate: number | null;
  avgVelocity: number | null;
  avgSpinRate: number | null;
  whiffRate: number | null;
  cswRate: number | null;
  pitchCount?: number;
  avgIvb?: number | null;
  avgHorizontalBreak?: number | null;
  xwobaAllowed?: number | null;
};

/**
 * Per-pitch arsenal table with pitch-type chips. "full" is the profile view
 * (movement + xwOBA); "compact" is the matchup view. Phones get stacked cards.
 */
export default function ArsenalTable({ arsenal, detail = "full" }: { arsenal: PitchArsenalRow[]; detail?: Detail }) {
  const full = detail === "full";
  const columns: DataTableColumn<PitchArsenalRow>[] = [
    {
      key: "pitch",
      header: "Pitch",
      cell: (pitch) => <PitchTypeChip code={pitch.pitchType} name={pitch.pitchName} showName bare />,
    },
    { key: "usage", header: "Usage", numeric: true, cell: (pitch) => pct(pitch.usageRate) },
    ...(full ? [{ key: "count", header: "Count", numeric: true, cell: (pitch: PitchArsenalRow) => pitch.pitchCount?.toLocaleString() ?? "—" }] : []),
    { key: "velo", header: "Velo", numeric: true, cell: (pitch) => mph(pitch.avgVelocity) },
    { key: "spin", header: "Spin", numeric: true, cell: (pitch) => rpm(pitch.avgSpinRate) },
    ...(full
      ? [
          { key: "ivb", header: "Vert", numeric: true, cell: (pitch: PitchArsenalRow) => num(pitch.avgIvb) },
          { key: "hb", header: "Horz", numeric: true, cell: (pitch: PitchArsenalRow) => num(pitch.avgHorizontalBreak) },
        ]
      : []),
    { key: "whiff", header: "Whiff", numeric: true, cell: (pitch) => pct(pitch.whiffRate) },
    { key: "csw", header: "CSW", numeric: true, cell: (pitch) => pct(pitch.cswRate) },
    ...(full ? [{ key: "xwoba", header: "xwOBA", numeric: true, cell: (pitch: PitchArsenalRow) => rate(pitch.xwobaAllowed) }] : []),
  ];

  return (
    <DataTable
      bare
      caption="Arsenal by pitch type"
      columns={columns}
      rows={arsenal}
      rowKey={(pitch) => pitch.pitchType}
      minWidth={full ? "820px" : "560px"}
      mobileBreakpoint="sm"
      mobileCard={(pitch) => (
        <article className="rounded-lg border border-border bg-surface-raised/40 p-3">
          <div className="flex items-center justify-between gap-3">
            <PitchTypeChip code={pitch.pitchType} name={pitch.pitchName} showName />
            <span className="font-mono text-sm font-semibold tabular-nums text-fg">{pct(pitch.usageRate)}</span>
          </div>
          <dl className="mt-3 grid grid-cols-4 gap-2 text-sm">
            {[
              ["Velo", num(pitch.avgVelocity)],
              ["Spin", num(pitch.avgSpinRate, 0)],
              ["Whiff", pct(pitch.whiffRate)],
              ["CSW", pct(pitch.cswRate)],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-[11px] uppercase tracking-wide text-fg-subtle">{label}</dt>
                <dd className="mt-0.5 truncate font-semibold tabular-nums text-fg">{value}</dd>
              </div>
            ))}
          </dl>
        </article>
      )}
    />
  );
}
