import useDashboard from "../hooks/useDashboardData";

import DashboardStats from "@/components/dashboard/DashboardStats";
import DashboardMainGrid from "@/components/dashboard/DashboardMainGrid";
import DashboardBottomGrid from "@/components/dashboard/DashboardBottomGrid";

export default function Dashboard() {
  const {
    recentFranchises,
    cancellations,
    totalDrivers,
    totalFranchises,
    todaCount,
    loading,
  } = useDashboard();

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">

      {/* HEADER */}
      <div className="bg-white/90 backdrop-blur border-b border-gray-200 px-6 py-4
        flex justify-between items-center shadow-sm sticky top-0 z-20">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-xs text-gray-500">System Activity & Records</p>
        </div>
      </div>

      {/* BODY */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-sm text-gray-400">Loading dashboard...</p>
        </div>
      ) : (
        <div className="p-6 space-y-6">
          <DashboardStats
            totalDrivers={totalDrivers}
            totalFranchises={totalFranchises}
            todaCount={todaCount}
          />

          <DashboardMainGrid
            filteredFranchises={recentFranchises}
            filteredCancellations={cancellations}
          />

          <DashboardBottomGrid />
        </div>
      )}

    </main>
  );
}