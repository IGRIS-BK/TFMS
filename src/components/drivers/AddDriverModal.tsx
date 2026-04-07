import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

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
    "Bahi",
    "Masiga",
    "Mangiliol",
    "Tapuyan",
    "Libtangin",
    "Pangi",
    "Dili",
  ],
  Central: ["Brgy Uno", "Brgy Dos", "Brgy Tres", "Tiguion"],
  South: [
    "Mat Gasan",
    "Mahunig",
    "Banot",
    "Bachao Ibaba",
    "Bachao Ilaya",
    "Tabionan",
    "Bognuyan",
    "Bacongbacong",
    "Pinggan",
    "Dawis",
    "Banuyo",
    "Antipolo",
  ],
} as const;

type ZoneKey = keyof typeof ZONES | "";

type Unit = {
  id?: string;
  make: string;
  model: string;
  motor_no: string;
  chassis_no: string;
  plate_no: string;
  sc_no: string;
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
    unit_count: 1,
    occupation: "Tric. Driver",
    ownership: "Single",
  });

  const [units, setUnits] = useState<Unit[]>([
    {
      make: "",
      model: "",
      motor_no: "",
      chassis_no: "",
      plate_no: "",
      sc_no: "",
    },
  ]);

  const barangayOptions = form.zone ? ZONES[form.zone] : [];

  // ===============================
  // LOAD / EDIT LOGIC
  // ===============================
  useEffect(() => {
    if (!editingDriver) {
      setForm({
        status: "New",
        last_name: "",
        first_name: "",
        middle_initial: "",
        zone: "",
        barangay: "",
        unit_count: 1,
        occupation: "Tric. Driver",
        ownership: "Single",
      });

      setUnits([
        {
          make: "",
          model: "",
          motor_no: "",
          chassis_no: "",
          plate_no: "",
          sc_no: "",
        },
      ]);
      return;
    }

    setForm({
      status: editingDriver.driver_applications?.[0]?.status || "New",
      last_name: editingDriver.last_name || "",
      first_name: editingDriver.first_name || "",
      middle_initial: editingDriver.middle_initial || "",
      zone: editingDriver.driver_addresses?.zone || "",
      barangay: editingDriver.driver_addresses?.barangay || "",
      unit_count: Number(
        editingDriver.driver_applications?.[0]?.unit_count || 1,
      ),
      occupation: editingDriver.occupation || "Tric. Driver",
      ownership: editingDriver.driver_applications?.[0]?.ownership ?? "Single",
    });

    setUnits(() => {
      const count = Number(
        editingDriver.driver_applications?.[0]?.unit_count || 1,
      );

      const loadedUnits: Unit[] =
        editingDriver.driver_vehicles?.map((v: any) => ({
          id: v.id,
          make: v.make || "",
          model: v.model || "",
          motor_no: v.motor_no || "",
          chassis_no: v.chassis_no || "",
          plate_no: v.plate_no || "",
          sc_no: v.sc_no || "",
        })) || [];

      const limited = loadedUnits.slice(0, count);

      while (limited.length < count) {
        limited.push({
          make: "",
          model: "",
          motor_no: "",
          chassis_no: "",
          plate_no: "",
          sc_no: "",
        });
      }

      return limited;
    });
  }, [editingDriver]);

  // ===============================
  // UNIT COUNT CONTROL
  // ===============================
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
            sc_no: "",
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

  // ===============================
  // SAVE LOGIC (UNCHANGED)
  // ===============================
  async function handleSave() {
    try {
      let driverId = editingDriver?.id ?? null;

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("User not authenticated");

      // ===============================
      // DUPLICATE CHECK (NEW ONLY)
      // ===============================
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

      // ===============================
      // DRIVER INSERT / UPDATE
      // ===============================
      if (!driverId) {
        const { data, error } = await supabase
          .from("drivers")
          .insert({
            user_id: user.id,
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

      // ===============================
      // ADDRESS
      // ===============================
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

      // ===============================
      // APPLICATION (FIXED)
      // ===============================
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
          })
          .eq("driver_id", driverId);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("driver_applications").insert({
          driver_id: driverId,
          status: form.status,
          ownership: form.ownership,
          unit_count: form.unit_count,
          date_applied: new Date().toISOString(), // ✅ FIX
        });

        if (error) throw error;
      }

      // ===============================
      // VEHICLES (FIXED)
      // ===============================
      const { data: existingVehicles } = await supabase
        .from("driver_vehicles")
        .select("id")
        .eq("driver_id", driverId);

      const validUnits = units.slice(0, form.unit_count);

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
              sc_no: unit.sc_no || null,
            })
            .eq("id", existingVehicles[i].id);

          if (error) throw error;
        } else {
          const { error } = await supabase.from("driver_vehicles").insert({
            driver_id: driverId,
            make: unit.make || null,
            model: unit.model || null,
            motor_no: unit.motor_no || null,
            chassis_no: unit.chassis_no || null,
            plate_no: unit.plate_no || null,
            sc_no: unit.sc_no || null,
          });

          if (error) throw error;
        }
      }

      // DELETE EXTRA VEHICLES
      if (existingVehicles && existingVehicles.length > form.unit_count) {
        const extra = existingVehicles.slice(form.unit_count);
        const ids = extra.map((v) => v.id);

        const { error } = await supabase
          .from("driver_vehicles")
          .delete()
          .in("id", ids);

        if (error) throw error;
      }

      // ===============================
      // REFRESH
      // ===============================
      await queryClient.invalidateQueries({ queryKey: ["drivers"] });

      toast.success(editingDriver ? "Driver updated" : "Driver added");
      setOpen(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Failed to save driver");
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm">
      <div className="flex min-h-full justify-center px-4 py-8">
        <div className="w-full max-w-4xl bg-white rounded-xl shadow-xl">
          {/* HEADER */}
          <div
            className="flex justify-between px-5 py-3 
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
