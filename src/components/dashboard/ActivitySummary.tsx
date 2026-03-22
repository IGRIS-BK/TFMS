import { useEffect, useState } from "react";
import { getDashboardStats } from "@/lib/statement";

export default function ActivitySummary() {
  // ✅ STATE (this is what your error is missing)
  const [range, setRange] = useState<"day" | "week" | "month" | "year">("day");
  const [stats, setStats] = useState({
    new: 0,
    renew: 0,
    cancel: 0,
    expired: 0,
  });

  // ✅ FETCH DATA
  useEffect(() => {
    const load = async () => {
      const data = await getDashboardStats(range);
      setStats(data);
    };

    load();
  }, [range]);

  return (
    <div className="w-full space-y-4">
      {/* 📊 ACTIVITY SUMMARY */}
      <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-200">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-700">
              Activity Summary
            </h3>
            <p className="text-xs text-gray-400">New, Renew & Cancelled</p>
          </div>

          {/* RANGE SELECT */}
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as any)}
            className="text-xs border border-gray-300 rounded-lg px-2 py-1 focus:outline-none"
          >
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 gap-3">
          {/* NEW */}
          <div className="p-4 rounded-xl bg-green-50 border border-green-100">
            <p className="text-xs text-gray-500 mb-1">New</p>
            <h2 className="text-lg font-bold text-green-600">{stats.new}</h2>
          </div>

          {/* RENEW */}
          <div className="p-4 rounded-xl bg-yellow-50 border border-yellow-100">
            <p className="text-xs text-gray-500 mb-1">Renew</p>
            <h2 className="text-lg font-bold text-yellow-600">{stats.renew}</h2>
          </div>

          {/* CANCEL */}
          <div className="p-4 rounded-xl bg-red-50 border border-red-100">
            <p className="text-xs text-gray-500 mb-1">Cancelled</p>
            <h2 className="text-lg font-bold text-red-600">{stats.cancel}</h2>
          </div>

          {/* EXPIRED */}
          <div className="p-4 rounded-xl bg-gray-100 border border-gray-200">
            <p className="text-xs text-gray-500 mb-1">Expired</p>
            <h2 className="text-lg font-bold text-gray-600">{stats.expired}</h2>
          </div>
        </div>
      </div>
    </div>
  );
}
