import useViewToda from "@/hooks/useViewToda";

export default function ViewTodaModal({ todaId, onClose }: any) {
  const t = useViewToda(todaId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl max-h-[90vh] min-h-[400px] rounded-2xl shadow-xl border border-red-500/20 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >

        {/* HEADER */}
        <div className="px-6 py-5
        bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b]
        text-white shrink-0">
          <h2 className="text-base font-bold tracking-wide">TODA Details</h2>
        </div>

        {/* BODY */}
        {t.loading ? (
          <p className="p-6 text-sm text-gray-500">Loading...</p>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 flex flex-col min-h-0">

            {/* INFO */}
            <div className="border-2 border-red-500/30 rounded-xl p-4 sm:p-5 bg-white shadow-sm text-sm space-y-2 shrink-0">
              <p><b>Name:</b> {t.toda?.name}</p>
              <p><b>President:</b> {t.toda?.president_name || "-"}</p>
              <p><b>Route:</b> {t.toda?.route || "-"}</p>
            </div>

            {/* OPERATORS */}
            <div className="rounded-2xl border-2 border-red-500/40 bg-white shadow-lg flex flex-col flex-1 min-h-0">

              {/* HEADER */}
              <div className="px-5 py-4 border-b
              bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b]
              text-white rounded-t-2xl space-y-3 shrink-0">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-semibold uppercase tracking-wide">
                    Operators
                  </h4>
                  <span className="text-xs bg-white/20 px-2 py-0.5 rounded">
                    {t.filteredDrivers.length}
                  </span>
                </div>

                {/* SEARCH */}
                <input
                  value={t.search}
                  onChange={(e) => t.setSearch(e.target.value)}
                  placeholder="Search operator..."
                  className="w-full h-9 rounded-md px-3 text-sm
                  bg-white text-gray-700 border border-gray-200
                  focus:outline-none focus:ring-2 focus:ring-white"
                />
              </div>

              {/* GRID */}
              <div className="overflow-y-auto flex-1 min-h-0 p-4">
                {t.filteredDrivers.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">
                    No operators found
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {t.filteredDrivers.map((d: any) => (
                      <div
                        key={d.id}
                        className="bg-white border border-red-500/20 rounded-xl p-3
                        hover:bg-red-50 hover:border-red-500/40 transition"
                      >
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {d.first_name} {d.last_name}
                        </p>
                        <span className="inline-block mt-1.5 text-[10px] bg-red-100
                        text-red-700 px-2 py-0.5 rounded-full">
                          {d.franchise_no}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <div className="flex justify-end px-6 py-4 border-t bg-gray-50 shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-100 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}