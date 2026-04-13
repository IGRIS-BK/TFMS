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
    <div className="w-full h-full">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">

        {/* HEADER */}
        <div className="px-5 py-4
          bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b]
          text-white shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold tracking-wide">Activity Summary</h3>
              <p className="text-[11px] text-red-100 mt-0.5 capitalize">
                {range === "all" ? "All Time" : range}
              </p>
            </div>

            {/* RANGE SELECT */}
            <select
              id="activity-range"
              name="activity-range"
              value={range}
              onChange={(e) => setRange(e.target.value as Range)}
              className="text-xs bg-white/20 text-white border border-white/30
              rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-white
              transition cursor-pointer"
            >
              <option value="all" className="text-gray-800">All Time</option>
              <option value="day" className="text-gray-800">Day</option>
              <option value="week" className="text-gray-800">Week</option>
              <option value="month" className="text-gray-800">Month</option>
              <option value="year" className="text-gray-800">Year</option>
            </select>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-sm text-gray-400">Loading...</p>
          </div>
        ) : (
          <div className="flex-1 p-5 space-y-4">

            {/* TOTAL */}
            <div className="rounded-xl bg-gray-50 border border-gray-200 p-4
              flex items-center justify-between">
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                Total Records
              </p>
              <h2 className="text-2xl font-bold text-gray-800">
                {stats.total}
              </h2>
            </div>

            {/* STATS GRID */}
            <div className="grid grid-cols-2 gap-3">

              {/* NEW */}
              <div className="rounded-xl bg-green-50 border border-green-100 p-4
                hover:shadow-md transition">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-gray-500 font-medium">New</p>
                  <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                </div>
                <h2 className="text-2xl font-bold text-green-600">{stats.new}</h2>
              </div>

              {/* RENEW */}
              <div className="rounded-xl bg-yellow-50 border border-yellow-100 p-4
                hover:shadow-md transition">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-gray-500 font-medium">Renew</p>
                  <span className="w-2 h-2 rounded-full bg-yellow-400 shrink-0" />
                </div>
                <h2 className="text-2xl font-bold text-yellow-600">{stats.renew}</h2>
              </div>

              {/* CANCEL */}
              <div className="rounded-xl bg-red-50 border border-red-100 p-4
                hover:shadow-md transition">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-gray-500 font-medium">Cancelled</p>
                  <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                </div>
                <h2 className="text-2xl font-bold text-red-600">{stats.cancel}</h2>
              </div>

              {/* EXPIRED */}
              <div className="rounded-xl bg-gray-100 border border-gray-200 p-4
                hover:shadow-md transition">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-gray-500 font-medium">Expired</p>
                  <span className="w-2 h-2 rounded-full bg-gray-400 shrink-0" />
                </div>
                <h2 className="text-2xl font-bold text-gray-600">{stats.expired}</h2>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}