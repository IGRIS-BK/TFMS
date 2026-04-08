
// ✅ NEW COMPONENTS
import DriverSelector from "@/components/franchise/fillupform/DriverSelector";
import VehicleSelector from "@/components/franchise/fillupform/VehicleSelector";
import FranchiseBasicInfo from "@/components/franchise/fillupform/FranchiseBasicInfo";
import FranchiseMeta from "@/components/franchise/fillupform/FranchiseMeta";

import type { Tables } from "@/lib/database.types";
import type { FranchiseWithExpiry } from "../../types/franchise";

import useFranchiseForm from "@/hooks/useFranchiseForm";

type DriverDB = Tables<"drivers">;

type Props = {
  data?: FranchiseWithExpiry | null;
  drivers: DriverDB[];
  onClose: () => void;
  reloadFranchises: () => Promise<void>;
};

export default function AddFranchiseModal({
  data,
  drivers,
  onClose,
  reloadFranchises,
}: Props) {

  const {
    form,
    setForm,
    vehicles,
    driverOpen,
    setDriverOpen,
    todas,
    handleChange,
    handleSave,
    handleLoadVehicles,
  } = useFranchiseForm(data, reloadFranchises, onClose);

  const inputClass =
    "w-full h-10 rounded-md border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400";

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-start justify-between px-5 py-3 
          bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] 
          text-white border-b border-white/20"
        >
          <div>
            <h2 className="text-2xl font-bold">
              {data ? "Edit Franchise" : "Add Franchise"}
            </h2>
            <p className="text-sm text-white/80">
              Franchise information
            </p>
          </div>

          <button onClick={onClose}>×</button>
        </div>

        {/* BODY */}
        <div className="max-h-[65vh] overflow-y-auto bg-gray-50 px-5 py-4">
          <div className="space-y-4">

            {/* BASIC INFO */}
            <FranchiseBasicInfo form={form} setForm={setForm} />

            {/* DRIVER */}
            <DriverSelector
              drivers={drivers}
              form={form}
              setForm={setForm}
              driverOpen={driverOpen}
              setDriverOpen={setDriverOpen}
              handleLoadVehicles={handleLoadVehicles}
            />

            {/* VEHICLES */}
            <VehicleSelector
              form={form}
              setForm={setForm}
              vehicles={vehicles}
            />

            {/* TODA + STATUS */}
            <FranchiseMeta
              form={form}
              handleChange={handleChange}
              todas={todas}
              inputClass={inputClass}
            />

          </div>
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 px-5 py-4 border-t">
          <button onClick={onClose}>Cancel</button>

          <button
            onClick={handleSave}
            className="bg-red-600 text-white px-4 py-2 rounded"
          >
            Save
          </button>
        </div>

      </div>
    </div>
  );
}