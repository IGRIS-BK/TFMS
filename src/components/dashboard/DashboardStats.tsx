import { Users, FileText, Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type Props = {
  totalDrivers: number;
  totalFranchises: number;
  todaCount: number;
};

export default function DashboardStats({
  totalDrivers,
  totalFranchises,
  todaCount,
}: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

      <Card className="shadow-sm rounded-xl border bg-white">
        <CardContent className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">
              Total Operators
            </p>
            <h3 className="text-3xl font-bold text-gray-900">{totalDrivers}</h3>
          </div>
          <Users className="text-red-500" size={22} />
        </CardContent>
      </Card>

      <Card className="shadow-sm rounded-xl border bg-white">
        <CardContent className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">
              Active Franchises
            </p>
            <h3 className="text-3xl font-bold text-gray-900">{totalFranchises}</h3>
          </div>
          <FileText className="text-red-500" size={22} />
        </CardContent>
      </Card>

      <Card className="shadow-sm rounded-xl bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white">
        <CardContent className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide opacity-80">
              Total TODA
            </p>
            <h3 className="text-3xl font-bold">{todaCount}</h3>
            <p className="text-xs opacity-70 mt-1">Registered Associations</p>
          </div>
          <Activity className="opacity-80" size={22} />
        </CardContent>
      </Card>

    </div>
  );
}