import useDriverForm from "@/hooks/useDriverForm";

import ApplicationSection from "./sections/ApplicationSection";
import NameSection from "./sections/NameSection";
import AddressSection from "./sections/AddressSection";
import VehicleSection from "./sections/VehicleSection";
import OtherSection from "./sections/OtherSection";

type AddDriverModalProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  editingDriver?: any;
};

const ZONES = {
  North: [
    "Bahi","Masiga","Mangiliol","Tapuyan","Libtangin","Pangi","Dili",
  ],
  Central: ["Brgy Uno", "Brgy Dos", "Brgy Tres", "Tiguion"],
  South: [
    "Mat Gasan","Mahunig","Banot","Bachao Ibaba","Bachao Ilaya",
    "Tabionan","Bognuyan","Bacongbacong","Pinggan","Dawis","Banuyo","Antipolo",
  ],
} as const;


export default function AddDriverModal({
  open,
  setOpen,
  editingDriver,
}: AddDriverModalProps) {

  const {
    form,
    units,
    handleChange,
    updateUnit,
    handleSave,
  } = useDriverForm(editingDriver, setOpen);

  const barangayOptions =
    form.zone && form.zone in ZONES
      ? ZONES[form.zone as keyof typeof ZONES]
      : [];

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] min-h-[400px] bg-white rounded-2xl shadow-xl border border-red-500/20 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >

        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-5
          bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white shrink-0"
        >
          <h2 className="text-base font-bold tracking-wide">
            {editingDriver ? "Edit Operator" : "Add Operator"}
          </h2>

          <button
            onClick={() => setOpen(false)}
            className="px-5 py-2 text-sm bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white rounded-md hover:opacity-90 transition"
          >
            ×
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto bg-gray-50 px-4 sm:px-6 py-5 space-y-5 min-h-0">

          <ApplicationSection form={form} handleChange={handleChange} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <NameSection form={form} handleChange={handleChange} />

            <AddressSection
              form={form}
              handleChange={handleChange}
              barangayOptions={barangayOptions}
            />
          </div>

          <VehicleSection units={units} updateUnit={updateUnit} />

          <OtherSection form={form} handleChange={handleChange} />
        </div>

        {/* FOOTER */}
        <div className="flex justify-between items-center px-6 py-4 border-t bg-gray-50 shrink-0">
          <button
            onClick={() => setOpen(false)}
            className="px-5 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-100 transition"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="px-5 py-2 text-sm bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white rounded-md hover:opacity-90 transition"
          >
            {editingDriver ? "Update" : "Save"}
          </button>
        </div>

      </div>
    </div>
  );
}