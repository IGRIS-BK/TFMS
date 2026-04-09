import { useRecentFranchises } from "@/hooks/useRecentFranchises";

const STATUS_STYLES: Record<string, string> = {
  new:      "bg-green-100 text-green-800",
  renew:    "bg-blue-100 text-blue-800",
  expired:  "bg-yellow-100 text-yellow-800",
  cancelled:"bg-red-100 text-red-800",
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function RecentFranchiseRecords() {
  const { data, loading } = useRecentFranchises(6);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">

      {/* HEADER */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div>
          <p className="text-sm font-semibold text-gray-800">Recent franchise records</p>
          <p className="text-xs text-gray-400 mt-0.5">Latest registered operators</p>
        </div>
        <span className="text-[11px] text-gray-500 bg-white border border-gray-200 px-3 py-1 rounded-full">
          Last 7 days
        </span>
      </div>

      {/* TABLE */}
      {loading ? (
        <div className="space-y-2 p-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-9 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-8">No recent records found.</p>
      ) : (
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-2.5 font-medium text-gray-500 w-[22%]">Unit no.</th>
              <th className="text-left px-4 py-2.5 font-medium text-gray-500 w-[38%]">Operator</th>
              <th className="text-left px-4 py-2.5 font-medium text-gray-500 w-[20%]">Status</th>
              <th className="text-left px-4 py-2.5 font-medium text-gray-500 w-[20%]">Date</th>
            </tr>
          </thead>
          <tbody>
            {data.map((f, i) => (
              <tr
                key={f.id}
                className={`border-b border-gray-100 last:border-0 hover:bg-gray-50 transition ${
                  i % 2 === 1 ? "bg-gray-50/50" : "bg-white"
                }`}
              >
                <td className="px-4 py-2.5 font-medium text-gray-800">{f.unit_no}</td>
                <td className="px-4 py-2.5 text-gray-700 truncate max-w-0">{f.operator_name}</td>
                <td className="px-4 py-2.5">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                      STATUS_STYLES[f.status?.toLowerCase()] ?? "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {f.status}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-gray-400">{formatDate(f.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}