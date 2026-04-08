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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-red-500/20 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="px-5 py-3 border-b bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white">
          <h2 className="text-base font-bold tracking-wide">Add TODA</h2>
          <p className="text-[10px] text-red-100">Gasan Federation TODA</p>
        </div>

        {/* BODY */}
        <div className="p-5 space-y-4">
          <TodaFormFields
            name={t.name}
            setName={t.setName}
            president={t.president}
            setPresident={t.setPresident}
            route={t.route}
            setRoute={t.setRoute}
            description={t.description}
            setDescription={t.setDescription}
          />

          <TodaDriverList
            search={t.search}
            setSearch={t.setSearch}
            filteredDrivers={t.filteredDrivers}
            selectedDrivers={t.selectedDrivers}
            toggleDriver={t.toggleDriver}
          />
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-2 px-5 py-3 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-3 py-1 text-xs border rounded"
          >
            Cancel
          </button>

          <button
            onClick={t.handleSubmit}
            disabled={t.loading}
            className="px-4 py-1 text-xs bg-[#c0392b] text-white rounded hover:bg-[#a93226] transition disabled:opacity-60"
          >
            {t.loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
