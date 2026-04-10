import useAddToda from "@/hooks/useAddToda";
import TodaFormFields from "../Toda/todacom/TodaFormField";
import TodaDriverList from "../Toda/todacom/TodaDriverList";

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
        className="bg-white w-full max-w-2xl max-h-[90vh] min-h-[400px] rounded-2xl shadow-xl border border-red-500/20 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >

        {/* HEADER */}
        <div className="px-6 py-5
        bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b]
        text-white shrink-0">
          <h2 className="text-base font-bold tracking-wide">Add TODA</h2>
          <p className="text-[11px] text-red-100 mt-0.5">Gasan Federation TODA</p>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 min-h-0">
          <div className="border-2 border-red-500/30 rounded-xl p-4 sm:p-5 bg-white shadow-sm">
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

          <TodaDriverList
            search={t.search}
            setSearch={t.setSearch}
            filteredDrivers={t.filteredDrivers}
            selectedDrivers={t.selectedDrivers}
            toggleDriver={t.toggleDriver}
          />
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