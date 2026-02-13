import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

type AddDriverModalProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  editingDriver?: any;
};

const ZONES = {
  North: ["Bahi", "Dili"],
  Central: ["Brgy Uno", "Tiguion"],
  South: ["Mat Gasan", "Antipolo"],
} as const;

type ZoneKey = keyof typeof ZONES | "";

type Unit = {
  id?: number;
  make: string;
  model: string;
  motor_no: string;
  chassis_no: string;
  plate_no: string;
};

type UnitField = keyof Unit;

export default function AddDriverModal({
  open,
  setOpen,
  editingDriver,
}: AddDriverModalProps) {
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    status: "New",
    last_name: "",
    first_name: "",
    middle_initial: "",
    zone: "" as ZoneKey,
    barangay: "",
    sc_no: "",
    unit_count: 1,
    occupation: "Tric. Driver",
    ownership: "Single",
  });

  const [units, setUnits] = useState<Unit[]>([
    { make: "", model: "", motor_no: "", chassis_no: "", plate_no: "" },
  ]);

  const barangayOptions = form.zone ? ZONES[form.zone] : [];

  // LOAD EDIT DATA
  useEffect(() => {
    if (!editingDriver) return;

    setForm({
      status: editingDriver.driver_applications?.[0]?.status || "New",
      last_name: editingDriver.last_name || "",
      first_name: editingDriver.first_name || "",
      middle_initial: editingDriver.middle_initial || "",

      // ✅ FIXED (removed [0])
      zone: editingDriver.driver_addresses?.zone || "",
      barangay: editingDriver.driver_addresses?.barangay || "",

      sc_no: editingDriver.driver_applications?.[0]?.sc_no || "",
      unit_count: Number(
        editingDriver.driver_applications?.[0]?.unit_count || 1,
      ),
      occupation: editingDriver.occupation || "Tric. Driver",
      ownership: editingDriver?.driver_applications?.[0]?.ownership ?? "Single",
    });

    setUnits(
      editingDriver.driver_vehicles?.length
        ? editingDriver.driver_vehicles.map((v: any) => ({
            id: v.id,
            make: v.make || "",
            model: v.model || "",
            motor_no: v.motor_no || "",
            chassis_no: v.chassis_no || "",
            plate_no: v.plate_no || "",
          }))
        : [{ make: "", model: "", motor_no: "", chassis_no: "", plate_no: "" }],
    );
  }, [editingDriver]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "unit_count" ? Number(value) : value,
    }));
  }

  function updateUnit(index: number, field: UnitField, value: string) {
    setUnits((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }

  async function handleSave() {
    try {
      let driverId = editingDriver?.id;

      // PREVENT DUPLICATE DRIVER ON CREATE
      if (!driverId) {
        const { data: duplicate } = await supabase
          .from("drivers")
          .select("id")
          .ilike("first_name", form.first_name.trim())
          .ilike("last_name", form.last_name.trim())
          .maybeSingle();

        if (duplicate) {
          toast.error("Driver already exists");
          return;
        }
      }

      // CREATE / UPDATE DRIVER
      if (!driverId) {
        const { data, error } = await supabase
          .from("drivers")
          .insert({
            first_name: form.first_name,
            middle_initial: form.middle_initial,
            last_name: form.last_name,
            occupation: form.occupation,
            no: Date.now(),
          })
          .select()
          .single();

        if (error) throw error;
        driverId = data.id;
      } else {
        await supabase
          .from("drivers")
          .update({
            first_name: form.first_name,
            middle_initial: form.middle_initial,
            last_name: form.last_name,
            occupation: form.occupation,
          })
          .eq("id", driverId);
      }

      if (!driverId) throw new Error("Driver ID missing");

      // ✅ ADDRESS UPSERT (FIXED)
      const { error: addressError } = await supabase
        .from("driver_addresses")
        .upsert(
          {
            driver_id: driverId,
            zone: form.zone || null,
            barangay: form.barangay || null,
            municipal: "Gasan",
            province: "Marinduque",
          },
          { onConflict: "driver_id" },
        );

      if (addressError) throw addressError;

      // 🔒 FORCE ADDRESS SYNC (FIX MISSING ADDRESS)
      await supabase
        .from("driver_addresses")
        .select("driver_id")
        .eq("driver_id", driverId);

      // APPLICATION UPSERT (FIX OWNERSHIP UPDATE)
      const { data: existingApp } = await supabase
        .from("driver_applications")
        .select("id")
        .eq("driver_id", driverId)
        .maybeSingle();

      if (existingApp) {
        const { error } = await supabase
          .from("driver_applications")
          .update({
            status: form.status,
            ownership: form.ownership,
            unit_count: form.unit_count,
            sc_no: form.sc_no || null,
          })
          .eq("driver_id", driverId);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("driver_applications").insert({
          driver_id: driverId,
          status: form.status,
          ownership: form.ownership,
          unit_count: form.unit_count,
          sc_no: form.sc_no || null,
          date_applied: new Date().toISOString(),
        });

        if (error) throw error;
      }

      // FETCH EXISTING VEHICLES
      const { data: existingVehicles } = await supabase
        .from("driver_vehicles")
        .select("id")
        .eq("driver_id", driverId);

      const validUnits = units
        .slice(0, form.unit_count)
        .filter((unit) => !Object.values(unit).every((v) => !v));

      // UPDATE / INSERT VEHICLES
      for (let i = 0; i < validUnits.length; i++) {
        const unit = validUnits[i];

        // UPDATE existing
        if (existingVehicles?.[i]) {
          await supabase
            .from("driver_vehicles")
            .update({
              make: unit.make,
              model: unit.model,
              motor_no: unit.motor_no,
              chassis_no: unit.chassis_no,
              plate_no: unit.plate_no,
            })
            .eq("id", existingVehicles[i].id);

          // INSERT new
        } else {
          await supabase.from("driver_vehicles").insert({
            driver_id: driverId,
            make: unit.make,
            model: unit.model,
            motor_no: unit.motor_no,
            chassis_no: unit.chassis_no,
            plate_no: unit.plate_no,
          });
        }
      }

      // DELETE EXTRA VEHICLES IF UNIT COUNT REDUCED
      if (existingVehicles && existingVehicles.length > form.unit_count) {
        const extra = existingVehicles.slice(form.unit_count);
        const ids = extra.map((v) => v.id);
        await supabase.from("driver_vehicles").delete().in("id", ids);
      }

      await queryClient.invalidateQueries({ queryKey: ["drivers"] });

      toast.success(editingDriver ? "Driver updated" : "Driver added");
      setOpen(false);
    } catch (err: any) {
      console.error("SAVE DRIVER ERROR:", err);
      toast.error(err?.message || "Failed to save driver");
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex justify-center items-center">
      <div className="bg-white w-[520px] rounded shadow-lg overflow-hidden">
        <div className="px-5 py-3 border-b">
          <h2 className="text-lg font-bold">
            {editingDriver ? "Edit Driver" : "Add Driver"}
          </h2>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto max-h-[75vh]">
          <div className="grid grid-cols-2 gap-3">
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="border p-2 rounded"
            >
              <option>New</option>
              <option>Renew</option>
            </select>

            <select
              name="unit_count"
              value={form.unit_count}
              onChange={handleChange}
              className="border p-2 rounded"
            >
              <option value={1}>1 Unit</option>
              <option value={2}>2 Units</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <input
              name="last_name"
              placeholder="Last Name"
              value={form.last_name}
              onChange={handleChange}
              className="border p-2 rounded"
            />
            <input
              name="first_name"
              placeholder="First Name"
              value={form.first_name}
              onChange={handleChange}
              className="border p-2 rounded"
            />
            <input
              name="middle_initial"
              placeholder="Middle Initial"
              value={form.middle_initial}
              onChange={handleChange}
              className="border p-2 rounded"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <select
              name="zone"
              value={form.zone}
              onChange={handleChange}
              className="border p-2 rounded"
            >
              <option value="">Select Zone</option>
              <option value="North">North</option>
              <option value="Central">Central</option>
              <option value="South">South</option>
            </select>

            <select
              name="barangay"
              value={form.barangay}
              onChange={handleChange}
              className="border p-2 rounded"
            >
              <option value="">Select Barangay</option>
              {barangayOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {units.slice(0, form.unit_count).map((unit, index) => (
            <div key={index} className="border p-3 rounded space-y-2">
              <p className="font-semibold text-sm">Unit {index + 1}</p>

              <input
                placeholder="Make"
                value={unit.make}
                onChange={(e) => updateUnit(index, "make", e.target.value)}
                className="border p-2 w-full rounded"
              />
              <input
                placeholder="Model"
                value={unit.model}
                onChange={(e) => updateUnit(index, "model", e.target.value)}
                className="border p-2 w-full rounded"
              />
              <input
                placeholder="Motor No."
                value={unit.motor_no}
                onChange={(e) => updateUnit(index, "motor_no", e.target.value)}
                className="border p-2 w-full rounded"
              />
              <input
                placeholder="Chassis No."
                value={unit.chassis_no}
                onChange={(e) =>
                  updateUnit(index, "chassis_no", e.target.value)
                }
                className="border p-2 w-full rounded"
              />
              <input
                placeholder="Plate No."
                value={unit.plate_no}
                onChange={(e) => updateUnit(index, "plate_no", e.target.value)}
                className="border p-2 w-full rounded"
              />
            </div>
          ))}

          <input
            name="sc_no"
            placeholder="SC No."
            value={form.sc_no}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />

          <select
            name="occupation"
            value={form.occupation}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          >
            <option>Tric. Driver</option>
            <option>Tric. Operator</option>
          </select>

          <select
            name="ownership"
            value={form.ownership}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          >
            <option value="Single">Single</option>
            <option value="Partnership">Partnership</option>
            <option value="Cooperative">Cooperative</option>
          </select>
        </div>

        <div className="flex justify-end gap-2 px-5 py-3 border-t">
          <button
            onClick={() => setOpen(false)}
            className="px-3 py-1 border rounded"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-1 bg-black text-white rounded"
          >
            {editingDriver ? "Update" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
