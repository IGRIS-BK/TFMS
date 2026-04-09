import { useRecentCancellations } from "@/hooks/useRecentCancellations";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function RecentCancellations() {
  const { data, loading } = useRecentCancellations(5);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">

      {/* HEADER */}
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <p className="text-sm font-semibold text-gray-800">Recent cancellations</p>
        <p className="text-xs text-gray-400 mt-0.5">Latest cancelled operators</p>
      </div>

      {/* LIST */}
      {loading ? (
        <div className="space-y-2 p-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-8">No recent cancellations.</p>
      ) : (
        <div>
          {data.map((c, i) => (
            <div
              key={c.id}
              className={`flex items-center justify-between px-4 py-2.5 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition ${
                i % 2 === 1 ? "bg-gray-50/50" : "bg-white"
              }`}
            >
              <div className="flex items-center gap-3">
                {/* AVATAR */}
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-[11px] font-medium text-red-800 flex-shrink-0">
                  {c.initials}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-800">{c.operator_name}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{c.unit_no}</p>
                </div>
              </div>
              <span className="text-[11px] text-gray-400">{formatDate(c.cancelled_at)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}