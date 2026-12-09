import DataTable, { type DataTableColumn } from "@/components/ui/DataTable";
import type { ArchetypeFeature } from "@/lib/data/pitchers";
import { MISSING, num, pct } from "@/lib/format";

const featureName = (value: string) => value.replace(/^missingindicator_/, "Missing: ").replaceAll("_", " ");

const columns: DataTableColumn<ArchetypeFeature>[] = [
  {
    key: "feature",
    header: "Feature",
    className: "font-medium capitalize text-fg",
    cell: (feature) => featureName(feature.name),
  },
  { key: "importance", header: "Importance", numeric: true, cell: (feature) => feature.importanceRank ?? MISSING },
  { key: "mean", header: "Cluster mean", numeric: true, cell: (feature) => num(feature.mean, 2) },
  { key: "stddev", header: "Cluster std. dev.", numeric: true, cell: (feature) => num(feature.stddev, 2) },
  { key: "percentile", header: "League percentile", numeric: true, cell: (feature) => pct(feature.leaguePercentile, 0) },
];

/** Standardized cluster-center values for an archetype's most important features. */
export default function ArchetypeFeatureTable({ features }: { features: ArchetypeFeature[] }) {
  return (
    <DataTable
      bare
      caption="Defining features"
      columns={columns}
      rows={features}
      rowKey={(feature) => feature.name}
      minWidth="680px"
    />
  );
}
