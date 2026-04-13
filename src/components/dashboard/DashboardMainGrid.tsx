import WeeklySummary from "@/components/dashboard/WeeklySummary";
import ActivitySummary from "@/components/dashboard/ActivitySummary";
import { Card, CardContent } from "@/components/ui/card";

type Props = {
  filteredFranchises: any[];
  filteredCancellations: any[];
};

export default function DashboardMainGrid({
  filteredFranchises,
  filteredCancellations,
}: Props) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

      {/* LEFT — Weekly Summary */}
      <Card className="xl:col-span-8 shadow-sm rounded-xl border bg-white">
        <CardContent className="p-6">
          <WeeklySummary
            franchises={filteredFranchises}
            cancellations={filteredCancellations}
          />
        </CardContent>
      </Card>

      {/* RIGHT — Activity Summary */}
      <div className="xl:col-span-4">
        <ActivitySummary />
      </div>

    </div>
  );
}