import { useEffect, useState } from "react";
import { getDashboardStats } from "@/lib/statement";

type Range = "all" | "day" | "week" | "month" | "year";

type Stats = {
  new: number;
  renew: number;
  cancel: number;
  expired: number;
  total: number;
};

export default function ActivitySummary() {
  const [range, setRange] = useState<Range>("all");

  const [stats, setStats] = useState<Stats>({
    new: 0,
    renew: 0,
    cancel: 0,
    expired: 0,
    total: 0,
  });

  const [loading, setLoading] = useState(false);

  // ✅ FETCH DATA SAFELY
  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        setLoading(true);
        const data = await getDashboardStats(range);

        if (isMounted) {
          setStats({
            new: data.new ?? 0,
            renew: data.renew ?? 0,
            cancel: data.cancel ?? 0,
            expired: data.expired ?? 0,
            total: data.total ?? 0,
          });
        }
      } catch (error) {
        console.error("ActivitySummary error:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [range]);

  return (
    <div className="w-full space-y-4">
      {/* 📊 CARD */}
      <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-200">
        
        {/* HEADER */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
          <div>
            <h3 className="text-sm font-semibold text-gray-700">
              Activity Summary
            </h3>
            <p className="text-xs text-gray-400">
              Showing:{" "}
              <span className="font-medium text-gray-600 capitalize">
                {range === "all" ? "All Time" : range}
              </span>
            </p>
          </div>

          {/* RANGE SELECT */}
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as Range)}
            className="text-xs bg-white text-gray-700 border border-gray-300 rounded-lg px-3 py-1.5
            shadow-sm hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500
            transition cursor-pointer"
          >
            <option value="all">All Time</option>
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>
        </div>

        {/* LOADING */}
        {loading ? (
          <p className="text-sm text-gray-400">Loading...</p>
        ) : (
          <>
            {/* TOTAL */}
            <div className="mb-3 p-4 rounded-xl bg-gray-50 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">Total Records</p>
              <h2 className="text-xl font-bold text-gray-800">
                {stats.total}
              </h2>
            </div>

            {/* STATS GRID */}
            <div className="grid grid-cols-2 gap-3">
              
              {/* NEW */}
              <div className="p-4 rounded-xl bg-green-50 border border-green-100 hover:shadow-md transition">
                <p className="text-xs text-gray-500 mb-1">New</p>
                <h2 className="text-lg font-bold text-green-600">
                  {stats.new}
                </h2>
              </div>

              {/* RENEW */}
              <div className="p-4 rounded-xl bg-yellow-50 border border-yellow-100 hover:shadow-md transition">
                <p className="text-xs text-gray-500 mb-1">Renew</p>
                <h2 className="text-lg font-bold text-yellow-600">
                  {stats.renew}
                </h2>
              </div>

              {/* CANCEL */}
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 hover:shadow-md transition">
                <p className="text-xs text-gray-500 mb-1">Cancelled</p>
                <h2 className="text-lg font-bold text-red-600">
                  {stats.cancel}
                </h2>
              </div>

              {/* EXPIRED */}
              <div className="p-4 rounded-xl bg-gray-100 border border-gray-200 hover:shadow-md transition">
                <p className="text-xs text-gray-500 mb-1">Expired</p>
                <h2 className="text-lg font-bold text-gray-600">
                  {stats.expired}
                </h2>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}