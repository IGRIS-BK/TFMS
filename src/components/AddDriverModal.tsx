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
  North: ["Bahi", "Masiga", "Mangiliol", "Tapuyan", "Libtangin", "Pangi", "Dili"],
  Central: ["Brgy Uno", "Brgy Dos", "Brgy Tres", "Tiguion"],
  South: ["Mat Gasan", "Mahunig", "Banot", "Bachao Ibaba", "Bachao Ilaya", "Tabionan", "Bognuyan", "Bacongbacong", "Pinggan", "Dawis", "Banuyo", "Antipolo"],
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

   setUnits(() => {
  const count = Number(
    editingDriver.driver_applications?.[0]?.unit_count || 1
  );

  const loadedUnits =
    editingDriver.driver_vehicles?.map((v: any) => ({
      id: v.id,
      make: v.make || "",
      model: v.model || "",
      motor_no: v.motor_no || "",
      chassis_no: v.chassis_no || "",
      plate_no: v.plate_no || "",
    })) || [];

  // Limit vehicles based on unit_count
  const limited = loadedUnits.slice(0, count);

  // If unit_count = 2 but only 1 vehicle exists, add empty one
  while (limited.length < count) {
    limited.push({
      make: "",
      model: "",
      motor_no: "",
      chassis_no: "",
      plate_no: "",
    });
  }

  return limited;
});

  }, [editingDriver]);

  useEffect(() => {
  const count = form.unit_count;

  setUnits((prev) => {
    let updated = [...prev];

    if (count > updated.length) {
      while (updated.length < count) {
        updated.push({
          make: "",
          model: "",
          motor_no: "",
          chassis_no: "",
          plate_no: "",
        });
      }
    } else if (count < updated.length) {
      updated = updated.slice(0, count);
    }

    return updated;
  });
}, [form.unit_count]);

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
    let driverId = editingDriver?.id ?? null;

    // 🔐 Get logged-in user (REQUIRED for RLS)
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error("User not authenticated");
    }

    // 🚫 PREVENT DUPLICATE DRIVER ON CREATE
    if (!driverId) {
      const { data: duplicate, error: duplicateError } = await supabase
        .from("drivers")
        .select("id")
        .ilike("first_name", form.first_name.trim())
        .ilike("last_name", form.last_name.trim())
        .maybeSingle();

      if (duplicateError) throw duplicateError;

      if (duplicate) {
        toast.error("Driver already exists");
        return;
      }
    }

    // 🆕 CREATE DRIVER
    if (!driverId) {
      const { data, error } = await supabase
        .from("drivers")
        .insert({
          user_id: user.id,  // ✔ correct
          first_name: form.first_name,
          middle_initial: form.middle_initial || null,
          last_name: form.last_name,
          occupation: form.occupation || null,
        })
        .select()
        .single();

      if (error) throw error;

      driverId = data.id;
    } else {
      // ✏️ UPDATE DRIVER
      const { error } = await supabase
        .from("drivers")
        .update({
          first_name: form.first_name,
          middle_initial: form.middle_initial || null,
          last_name: form.last_name,
          occupation: form.occupation || null,
        })
        .eq("id", driverId);

      if (error) throw error;
    }

    if (!driverId) throw new Error("Driver ID missing");

    // 📍 ADDRESS UPSERT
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
        { onConflict: "driver_id" }
      );

    if (addressError) throw addressError;

    // 📄 APPLICATION UPSERT
    const { data: existingApp, error: appCheckError } = await supabase
      .from("driver_applications")
      .select("id")
      .eq("driver_id", driverId)
      .maybeSingle();

    if (appCheckError) throw appCheckError;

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
      const { error } = await supabase
        .from("driver_applications")
        .insert({
          driver_id: driverId,
          status: form.status,
          ownership: form.ownership,
          unit_count: form.unit_count,
          sc_no: form.sc_no || null,
          date_applied: new Date().toISOString(),
        });

      if (error) throw error;
    }

    // 🚗 VEHICLES
    const { data: existingVehicles, error: vehicleFetchError } =
      await supabase
        .from("driver_vehicles")
        .select("id")
        .eq("driver_id", driverId);

    if (vehicleFetchError) throw vehicleFetchError;

    const validUnits = units
      .slice(0, form.unit_count)
      .filter((unit) => !Object.values(unit).every((v) => !v));

    // UPDATE / INSERT
    for (let i = 0; i < validUnits.length; i++) {
      const unit = validUnits[i];

      if (existingVehicles?.[i]) {
        const { error } = await supabase
          .from("driver_vehicles")
          .update({
            make: unit.make || null,
            model: unit.model || null,
            motor_no: unit.motor_no || null,
            chassis_no: unit.chassis_no || null,
            plate_no: unit.plate_no || null,
          })
          .eq("id", existingVehicles[i].id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("driver_vehicles")
          .insert({
            driver_id: driverId,
            make: unit.make || null,
            model: unit.model || null,
            motor_no: unit.motor_no || null,
            chassis_no: unit.chassis_no || null,
            plate_no: unit.plate_no || null,
          });

        if (error) throw error;
      }
    }

    // 🗑 DELETE EXTRA VEHICLES
    if (
      existingVehicles &&
      existingVehicles.length > form.unit_count
    ) {
      const extra = existingVehicles.slice(form.unit_count);
      const ids = extra.map((v) => v.id);

      const { error } = await supabase
        .from("driver_vehicles")
        .delete()
        .in("id", ids);

      if (error) throw error;
    }

    // 🔄 REFRESH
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
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex justify-center items-center">
    <div className="bg-white w-[650px] rounded-2xl shadow-2xl overflow-hidden">
      
      {/* HEADER */}
      <div className="px-6 pt-5 pb-3 border-b">
        <h2 className="text-2xl font-semibold tracking-tight">
          {editingDriver ? "Edit Driver" : "Add Driver"}
        </h2>
        <div className="h-1 w-20 bg-blue-500 mt-2 rounded-full"></div>
      </div>

      {/* BODY */}
      <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">

        {/* STATUS + UNIT COUNT */}
        <div className="grid grid-cols-2 gap-4">
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option>New</option>
            <option>Renew</option>
          </select>

          <select
            name="unit_count"
            value={form.unit_count}
            onChange={handleChange}
            className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value={1}>1 Unit</option>
            <option value={2}>2 Units</option>
          </select>
        </div>

        {/* NAME */}
        <div className="grid grid-cols-3 gap-4">
          <input
            name="last_name"
            placeholder="Last Name"
            value={form.last_name}
            onChange={handleChange}
            className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <input
            name="first_name"
            placeholder="First Name"
            value={form.first_name}
            onChange={handleChange}
            className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <input
            name="middle_initial"
            placeholder="Middle Initial"
            value={form.middle_initial}
            onChange={handleChange}
            className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* ZONE + BARANGAY */}
        <div className="grid grid-cols-2 gap-4">
          <select
            name="zone"
            value={form.zone}
            onChange={handleChange}
            className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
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
            className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">Select Barangay</option>
            {barangayOptions.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {/* UNITS */}
        {units.map((unit, index) => (
          <div
            key={index}
            className="bg-gray-50 border rounded-2xl p-5 shadow-sm space-y-4"
          >
            <h3 className="font-semibold text-gray-700">
              Unit {index + 1}
            </h3>

            <input
              placeholder="Make"
              value={unit.make}
              onChange={(e) => updateUnit(index, "make", e.target.value)}
              className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              placeholder="Model"
              value={unit.model}
              onChange={(e) => updateUnit(index, "model", e.target.value)}
              className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              placeholder="Motor No."
              value={unit.motor_no}
              onChange={(e) => updateUnit(index, "motor_no", e.target.value)}
              className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              placeholder="Chassis No."
              value={unit.chassis_no}
              onChange={(e) =>
                updateUnit(index, "chassis_no", e.target.value)
              }
              className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              placeholder="Plate No."
              value={unit.plate_no}
              onChange={(e) => updateUnit(index, "plate_no", e.target.value)}
              className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        ))}

        {/* SC NO */}
        <input
          name="sc_no"
          placeholder="SC No."
          value={form.sc_no}
          onChange={handleChange}
          className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* OCCUPATION */}
        <select
          name="occupation"
          value={form.occupation}
          onChange={handleChange}
          className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option>Tric. Driver</option>
          <option>Tric. Operator</option>
        </select>

        {/* OWNERSHIP */}
        <select
          name="ownership"
          value={form.ownership}
          onChange={handleChange}
          className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="Single">Single</option>
          <option value="Partnership">Partnership</option>
          <option value="Cooperative">Cooperative</option>
        </select>
      </div>

      {/* FOOTER */}
      <div className="flex justify-end gap-4 px-6 py-4 border-t bg-gray-50">
        <button
          onClick={() => setOpen(false)}
          className="px-3 py-1.5 text-sm rounded border hover:bg-gray-100"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="px-6 py-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition shadow-md"
        >
          {editingDriver ? "Update" : "Save"}
        </button>
      </div>
    </div>
  </div>
);
}
