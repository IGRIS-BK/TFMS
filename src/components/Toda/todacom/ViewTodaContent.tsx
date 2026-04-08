type Props = {
  toda: any;
  filteredDrivers: any[];
  loading: boolean;
  search: string;
  setSearch: (v: string) => void;
};

export default function ViewTodaContent({
  toda,
  filteredDrivers,
  loading,
  search,
  setSearch,
}: Props) {
  if (loading) {
    return <p className="p-5 text-xs text-gray-500">Loading...</p>;
  }

  if (!toda) {
    return <p className="p-5 text-xs text-red-500">TODA not found</p>;
  }

  return (
    <div className="p-5 space-y-4">

      {/* TODA INFO */}
      <div className="border border-gray-200 rounded-xl p-3 bg-gray-50">
        <h3 className="text-sm font-bold text-gray-800 mb-2">
          {toda.name}
        </h3>

        <div className="space-y-1 text-xs text-gray-600">
          <p>
            <span className="font-semibold text-gray-700">President:</span>{" "}
            {toda.president_name || "-"}
          </p>

          <p>
            <span className="font-semibold text-gray-700">Route:</span>{" "}
            {toda.route || "-"}
          </p>

          <p className="text-gray-500 mt-1">
            {toda.description || "No description"}
          </p>
        </div>
      </div>

      {/* OPERATORS */}
      <div className="rounded-2xl border-2 border-red-500/30 bg-white shadow-md">

        {/* HEADER */}
        <div className="px-4 py-3 border-b 
        bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] 
        text-white rounded-t-2xl space-y-2">

          <div className="flex justify-between items-center">
            <h4 className="text-xs font-semibold uppercase tracking-wide">
              Operators
            </h4>

            <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded">
              {filteredDrivers.length}
            </span>
          </div>

          {/* SEARCH */}
          <input
            type="text"
            placeholder="Search operator..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-8 rounded-md px-3 text-xs 
            bg-white text-gray-700 
            focus:outline-none focus:ring-2 focus:ring-white"
          />
        </div>

        {/* LIST */}
        <div className="max-h-44 overflow-y-auto bg-gray-50">
          {filteredDrivers.length === 0 ? (
            <p className="p-4 text-xs text-gray-400 text-center">
              {search
                ? "No matching operators found"
                : "No drivers assigned"}
            </p>
          ) : (
            filteredDrivers.map((d, index) => (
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
                  {d.franchise_no || "-"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}