import useEditToda from "@/hooks/useEditToda";
import TodaFormFields from "../Toda/todacom/TodaFormField";

export default function EditTodaModal({ todaId, onClose, onSuccess }: any) {
  const t = useEditToda(todaId, onSuccess, onClose);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
        {/* HEADER */}
        <div className="px-5 py-3 bg-gradient-to-b from-[#d94a4a] to-[#8e1b1b] text-white">
          Edit TODA
        </div>

        {/* BODY */}
        <div className="p-5 space-y-4">
          <TodaFormFields {...t} eligiblePresidents={t.eligiblePresidents} />

          <div className="border p-2 rounded bg-gray-50 max-h-36 overflow-y-auto">
            {t.drivers.map((d: any) => (
              <label key={d.id} className="flex justify-between text-xs">
                <input
                  type="checkbox"
                  checked={t.selectedDrivers.includes(d.id)}
                  onChange={() => t.toggleDriver(d.id)}
                />
                {d.first_name} {d.last_name}
              </label>
            ))}
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex w-full justify-between items-center px-5 py-3 border-t bg-gray-50">
          {/* LEFT */}
          <button
            onClick={onClose}
            className="px-3 py-1 text-xs border border-gray-300 rounded-md hover:bg-gray-100 transition"
          >
            Cancel
          </button>

          {/* RIGHT */}
          <div className="flex gap-2">
            <button
              onClick={t.handleUpdate}
              className="px-4 py-1 text-xs bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white rounded-md hover:opacity-90 transition"
            >
              {t.loading ? "Updating..." : "Update"}
            </button>

            <button
              onClick={t.handleDeleteToda}
              className="px-3 py-1 text-xs bg-red-600 text-white rounded-md hover:bg-red-700 transition"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
