import WeeklySummary from "@/components/dashboard/WeeklySummary";
import ActivitySummary from "@/components/dashboard/ActivitySummary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  filteredFranchises: any[];
  filteredCancellations: any[];

  filterMode: string;
  setFilterMode: any;

  selectedMonth: any;
  setSelectedMonth: any;

  selectedWeek: any;
  setSelectedWeek: any;
};

export default function DashboardMainGrid({
  filteredFranchises,
  filteredCancellations,
  filterMode,
  setFilterMode,
  selectedMonth,
  setSelectedMonth,
  selectedWeek,
  setSelectedWeek,
}: Props) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-[500px]">

      {/* LEFT */}
      <Card className="xl:col-span-8 shadow-lg rounded-xl border bg-white flex flex-col">
        <CardHeader className="flex flex-row items-start justify-between bg-gray-50 px-6 py-4 border-b">
          <div>
            <CardTitle className="text-sm font-bold text-gray-800">
              Weekly Franchise Activity
            </CardTitle>
            <p className="text-xs text-gray-500 mt-1">
              Summary of New, Renew, and Cancelled operators
            </p>
          </div>
        </CardHeader>

        <CardContent className="p-4">

          {/* FILTER */}
          <div className="flex flex-wrap items-center gap-3 mb-4">

            {/* MODE */}
            <div className="flex rounded-lg border-2 border-red-500 overflow-hidden shadow-sm">
              {["year", "month", "week"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => {
                    setFilterMode(mode as any);
                    setSelectedMonth("");
                    setSelectedWeek("");
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold transition
                    ${
                      filterMode === mode
                        ? "bg-red-600 text-white"
                        : "bg-white text-red-600 hover:bg-red-50"
                    }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* MONTH */}
            {(filterMode === "month" || filterMode === "week") && (
              <select
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(Number(e.target.value));
                  setSelectedWeek("");
                }}
                className="border rounded px-3 py-1 text-xs"
              >
                <option value="">Month</option>
                {[
                  "January","February","March","April","May","June",
                  "July","August","September","October","November","December",
                ].map((m, i) => (
                  <option key={i} value={i}>{m}</option>
                ))}
              </select>
            )}

            {/* WEEK */}
            {filterMode === "week" && selectedMonth !== "" && (
              <select
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(Number(e.target.value))}
                className="border rounded px-3 py-1 text-xs"
              >
                <option value="">Week</option>
                <option value="1">Week 1</option>
                <option value="2">Week 2</option>
                <option value="3">Week 3</option>
                <option value="4">Week 4</option>
              </select>
            )}
          </div>

          {/* SUMMARY */}
          <WeeklySummary
            franchises={filteredFranchises}
            cancellations={filteredCancellations}
          />
        </CardContent>
      </Card>

      {/* RIGHT */}
      <div className="xl:col-span-4">
        <ActivitySummary />
      </div>
    </div>
  );
}