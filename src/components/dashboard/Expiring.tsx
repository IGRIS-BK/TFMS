import { useExpiringSoon } from "@/hooks/useExpiringSoon";

export default function ExpiringSoon() {
  const { data, loading } = useExpiringSoon(30);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">

      {/* HEADER */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div>
          <p className="text-sm font-semibold text-gray-800">Expiring soon</p>
          <p className="text-xs text-gray-400 mt-0.5">Within 30 days</p>
        </div>
        {!loading && data.length > 0 && (
          <span className="text-[11px] font-medium bg-yellow-100 text-yellow-800 px-2.5 py-1 rounded-full">
            {data.length} at risk
          </span>
        )}
      </div>

      {/* LIST */}
      {loading ? (
        <div className="space-y-2 p-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-8">No franchises expiring soon.</p>
      ) : (
        <div>
          {data.map((f, i) => {
            const urgent = f.days_left <= 7;
            return (
              <div
                key={f.id}
                className={`flex items-center justify-between px-4 py-2.5 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition ${
                  i % 2 === 1 ? "bg-gray-50/50" : "bg-white"
                }`}
              >
                <div>
                  <p className="text-xs font-medium text-gray-800">{f.operator_name}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{f.unit_no}</p>
                </div>
                <span
                  className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                    urgent
                      ? "bg-red-100 text-red-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {f.days_left}d left
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}