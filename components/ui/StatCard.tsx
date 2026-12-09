import Card from "@/components/ui/Card";
import Stat, { type StatDelta } from "@/components/ui/Stat";

type StatCardProps = {
  label: string;
  value: string | number;
  helperText?: string;
  rank?: string;
  delta?: StatDelta;
};

export default function StatCard({ label, value, helperText, rank, delta }: StatCardProps) {
  return (
    <Card padding="sm" className="sm:p-5">
      <Stat label={label} value={value} helperText={helperText} rank={rank} delta={delta} />
    </Card>
  );
}
