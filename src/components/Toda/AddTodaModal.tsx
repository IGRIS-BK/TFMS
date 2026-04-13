import useAddToda from "@/hooks/useAddToda";
import TodaFormFields from "../Toda/todacom/TodaFormField";
type Props = {
  onClose: () => void;
  onSuccess: () => void;
};

export default function AddTodaModal({ onClose, onSuccess }: Props) {
  const t = useAddToda(onSuccess, onClose);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-3xl max-h-[90vh] min-h-[500px] rounded-2xl shadow-xl border border-red-500/20 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >

        {/* HEADER */}
        <div className="px-6 py-4
        bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b]
        text-white shrink-0">
          <h2 className="text-base font-bold tracking-wide">Add TODA</h2>
          <p className="text-[11px] text-red-100 mt-0.5">Gasan Federation TODA</p>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="flex flex-col lg:flex-row h-full">

            {/* LEFT — FORM FIELDS */}
            <div className="lg:w-2/5 p-5 border-b lg:border-b-0 lg:border-r border-gray-200 shrink-0">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                TODA Info
              </p>
              <TodaFormFields
                name={t.name}
                setName={t.setName}
                president={t.president}
                setPresident={t.setPresident}
                eligiblePresidents={t.eligiblePresidents}
                route={t.route}
                setRoute={t.setRoute}
                description={t.description}
                setDescription={t.setDescription}
              />
            </div>

            {/* RIGHT — OPERATORS */}
            <div className="flex-1 flex flex-col min-h-0">

              {/* OPERATORS HEADER */}
              <div className="px-5 py-4 space-y-3 shrink-0
              bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b]
              text-white">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-semibold uppercase tracking-wide">
                    Operators
                  </h4>
                  <span className="text-xs bg-white/20 px-2 py-0.5 rounded">
                    {t.selectedDrivers.length} selected
                  </span>
                </div>

                {/* SEARCH */}
                <input
                  id="add-operator-search"
                  name="add-operator-search"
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
                  <div className="grid grid-cols-2 xl:grid-cols-3 gap-3">
                    {t.filteredDrivers.map((d: any) => {
                      const isSelected = t.selectedDrivers.includes(d.id);
                      return (
                        <div
                          key={d.id}
                          onClick={() => t.toggleDriver(d.id)}
                          className={`cursor-pointer border rounded-xl p-3 transition
                            ${isSelected
                              ? "bg-red-50 border-red-500/60"
                              : "bg-white border-red-500/20 hover:bg-red-50 hover:border-red-500/40"
                            }`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <p className="text-sm font-medium text-gray-800 truncate">
                              {d.first_name} {d.last_name}
                            </p>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => t.toggleDriver(d.id)}
                              onClick={(e) => e.stopPropagation()}
                              className="mt-0.5 accent-red-600 shrink-0"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex justify-between items-center px-6 py-4 border-t bg-gray-50 shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-100 transition"
          >
            Cancel
          </button>

          <button
            onClick={t.handleSubmit}
            disabled={t.loading}
            className="px-5 py-2 text-sm bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white rounded-md hover:opacity-90 transition disabled:opacity-60"
          >
            {t.loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}