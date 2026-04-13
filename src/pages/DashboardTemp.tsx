import { useState } from "react";
import useDashboard from "../hooks/useDashboardData";

import DashboardStats from "@/components/dashboard/DashboardStats";
import DashboardMainGrid from "@/components/dashboard/DashboardMainGrid";
import DashboardBottomGrid from "@/components/dashboard/DashboardBottomGrid";

export default function Dashboard() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    recentFranchises,
    cancellations,
    totalDrivers,
    totalFranchises,
    todaCount,
    loading,
    refetch,          // ← add this to your useDashboard hook (see below)
  } = useDashboard();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* HEADER */}
      <div className="bg-white/90 backdrop-blur border-b border-gray-200 px-6 py-4
        flex justify-between items-center shadow-sm sticky top-0 z-20">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-xs text-gray-500">System Activity & Records</p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 text-sm text-gray-600 border border-gray-200
            rounded-lg px-3 py-2 hover:bg-gray-50 active:scale-95 transition-all
            disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14" height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={isRefreshing ? "animate-spin" : ""}
          >
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M8 16H3v5" />
          </svg>
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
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