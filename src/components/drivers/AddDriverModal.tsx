import useDriverForm from "@/hooks/useDriverForm";

// ✅ IMPORT SECTIONS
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

  // ✅ ALL LOGIC MOVED HERE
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
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm">
      <div className="flex min-h-full justify-center px-4 py-8">
        <div className="w-full max-w-4xl bg-white rounded-xl shadow-xl">

          {/* HEADER */}
          <div className="flex justify-between px-5 py-3 
            bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white"
          >
            <h2 className="text-lg font-semibold">
              {editingDriver ? "Edit Operator" : "Add Operator"}
            </h2>

            <button onClick={() => setOpen(false)}>×</button>
          </div>

          {/* BODY */}
          <div className="max-h-[62vh] overflow-y-auto bg-gray-50 px-6 py-5 space-y-5">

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
          <div className="flex justify-end gap-3 px-6 py-4 border-t">
            <button onClick={() => setOpen(false)}>Cancel</button>

            <button
              onClick={handleSave}
              className="bg-red-600 text-white px-5 py-2 rounded"
            >
              {editingDriver ? "Update" : "Save"}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}