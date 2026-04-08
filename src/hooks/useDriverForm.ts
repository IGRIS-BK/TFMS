import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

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

const emptyUnit: Unit = {
  make: "",
  model: "",
  motor_no: "",
  chassis_no: "",
  plate_no: "",
  sc_no: "",
};

export default function useDriverForm(editingDriver: any, setOpen: any) {
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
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

  const [units, setUnits] = useState<Unit[]>([emptyUnit]);

  // ===============================
  // LOAD EDITING DRIVER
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

      setUnits([emptyUnit]);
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

    const loaded =
      editingDriver.driver_vehicles?.map((v: any) => ({
        id: v.id,
        make: v.make || "",
        model: v.model || "",
        motor_no: v.motor_no || "",
        chassis_no: v.chassis_no || "",
        plate_no: v.plate_no || "",
        sc_no: v.sc_no || "",
      })) || [];

    setUnits(loaded.length ? loaded : [emptyUnit]);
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
          updated.push(emptyUnit);
        }
      } else if (count < updated.length) {
        updated = updated.slice(0, count);
      }

      return updated;
    });
  }, [form.unit_count]);

  // ===============================
  // HANDLERS
  // ===============================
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
  // SAVE LOGIC (FULL ORIGINAL)
  // ===============================
  async function handleSave() {
    try {
      let driverId = editingDriver?.id ?? null;

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("User not authenticated");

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

      // DRIVER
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

      // ADDRESS
      await supabase.from("driver_addresses").upsert(
        {
          driver_id: driverId,
          zone: form.zone || null,
          barangay: form.barangay || null,
          municipal: "Gasan",
          province: "Marinduque",
        },
        { onConflict: "driver_id" },
      );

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
          date_applied: new Date().toISOString(),
        });

        if (error) throw error;
      }

      // VEHICLES
      const { data: existingVehicles } = await supabase
        .from("driver_vehicles")
        .select("id")
        .eq("driver_id", driverId);

      const validUnits = units.slice(0, form.unit_count);

      for (let i = 0; i < validUnits.length; i++) {
        const unit = validUnits[i];

        if (existingVehicles?.[i]) {
          await supabase
            .from("driver_vehicles")
            .update(unit)
            .eq("id", existingVehicles[i].id);
        } else {
          await supabase.from("driver_vehicles").insert({
            driver_id: driverId,
            ...unit,
          });
        }
      }

      // DELETE EXTRA
      if (existingVehicles && existingVehicles.length > form.unit_count) {
        const extra = existingVehicles.slice(form.unit_count);
        const ids = extra.map((v) => v.id);

        await supabase.from("driver_vehicles").delete().in("id", ids);
      }

      await queryClient.invalidateQueries({ queryKey: ["drivers"] });

      toast.success(editingDriver ? "Driver updated" : "Driver added");
      setOpen(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Failed to save driver");
    }
  }

  return {
    form,
    units,
    handleChange,
    updateUnit,
    handleSave,
  };
}
