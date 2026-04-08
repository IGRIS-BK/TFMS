import useViewToda from "@/hooks/useViewToda";

export default function ViewTodaModal({ todaId, onClose }: any) {
  const t = useViewToda(todaId);

  return (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
    onClick={onClose}
  >
    <div
      className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-red-500/20 overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >

      {/* HEADER */}
      <div className="px-5 py-3 
      bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] 
      text-white">
        <h2 className="text-sm font-bold tracking-wide">TODA Details</h2>
      </div>

      {/* BODY */}
      {t.loading ? (
        <p className="p-5 text-xs text-gray-500">Loading...</p>
      ) : (
        <div className="p-5 space-y-4">

          {/* INFO */}
          <div className="border-2 border-red-500/30 rounded-xl p-3 bg-white shadow-sm text-xs">
            <p><b>Name:</b> {t.toda?.name}</p>
            <p><b>President:</b> {t.toda?.president_name || "-"}</p>
            <p><b>Route:</b> {t.toda?.route || "-"}</p>
          </div>

          {/* OPERATORS */}
          <div className="rounded-2xl border-2 border-red-500/40 bg-white shadow-lg">

            {/* HEADER */}
            <div className="px-4 py-3 border-b 
            bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] 
            text-white rounded-t-2xl space-y-2">

              <div className="flex justify-between items-center">
                <h4 className="text-xs font-semibold uppercase tracking-wide">
                  Operators
                </h4>

                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded">
                  {t.filteredDrivers.length}
                </span>
              </div>

              {/* SEARCH */}
              <input
                value={t.search}
                onChange={(e) => t.setSearch(e.target.value)}
                placeholder="Search operator..."
                className="w-full h-8 rounded-md px-3 text-xs 
                bg-white text-gray-700 border border-gray-200
                focus:outline-none focus:ring-2 focus:ring-white"
              />
            </div>

            {/* LIST */}
            <div className="max-h-40 overflow-y-auto bg-gray-50">
              {t.filteredDrivers.length === 0 ? (
                <p className="p-4 text-xs text-gray-400 text-center">
                  No drivers found
                </p>
              ) : (
                t.filteredDrivers.map((d: any, index: number) => (
                  <div
                    key={d.id}
                    className={`flex justify-between items-center px-4 py-2 text-xs
                    border-b last:border-none transition
                    ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    hover:bg-red-50`}
                  >
                    <span className="text-gray-800 font-medium">
                      {d.first_name} {d.last_name}
                    </span>

                    <span className="text-[10px] bg-gray-200 text-gray-700 px-2 py-0.5 rounded">
                      {d.franchise_no}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <div className="flex justify-end px-5 py-3 border-t bg-gray-50">
        <button
          onClick={onClose}
          className="px-3 py-1 text-xs border border-gray-300 rounded-md hover:bg-gray-100 transition"
        >
          Close
        </button>
      </div>
    </div>
  </div>
);
}