import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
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
      unit_count: Number(editingDriver.driver_applications?.[0]?.unit_count || 1),
      occupation: editingDriver.occupation || "Tric. Driver",
      ownership: editingDriver.driver_applications?.[0]?.ownership ?? "Single",
    });

    setUnits(() => {
      const count = Number(editingDriver.driver_applications?.[0]?.unit_count || 1);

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

  async function handleSave() {
    try {
      let driverId = editingDriver?.id ?? null;

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("User not authenticated");
      }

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
            date_applied: new Date().toISOString(),
          });

        if (error) throw error;
      }

      const { data: existingVehicles, error: vehicleFetchError } = await supabase
        .from("driver_vehicles")
        .select("id")
        .eq("driver_id", driverId);

      if (vehicleFetchError) throw vehicleFetchError;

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

      if (existingVehicles && existingVehicles.length > form.unit_count) {
        const extra = existingVehicles.slice(form.unit_count);
        const ids = extra.map((v) => v.id);

        const { error } = await supabase
          .from("driver_vehicles")
          .delete()
          .in("id", ids);

        if (error) throw error;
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
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-black/40 backdrop-blur-sm">
      <div className="flex min-h-full justify-center px-4 pb-8 pt-8">
        <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {editingDriver ? "Edit Operator" : "Add Operator"}
              </h2>
              <p className="text-sm text-gray-500">Operators information</p>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-800 text-xl text-white transition hover:bg-gray-700"
            >
              ×
            </button>
          </div>

          <div className="max-h-[62vh] space-y-5 overflow-y-auto bg-gray-50 px-6 py-5">
            <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Application Details
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-800">
                    Status
                  </label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option>New</option>
                    <option>Renew</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-800">
                    Unit Count
                  </label>
                  <select
                    name="unit_count"
                    value={form.unit_count}
                    onChange={handleChange}
                    className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option value={1}>1 Unit</option>
                    <option value={2}>2 Units</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                  Operators Name
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">
                      Last Name
                    </label>
                    <input
                      name="last_name"
                      placeholder="Last Name"
                      value={form.last_name}
                      onChange={handleChange}
                      className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">
                      First Name
                    </label>
                    <input
                      name="first_name"
                      placeholder="First Name"
                      value={form.first_name}
                      onChange={handleChange}
                      className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">
                      Middle Initial
                    </label>
                    <input
                      name="middle_initial"
                      placeholder="Middle Initial"
                      value={form.middle_initial}
                      onChange={handleChange}
                      className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                  Address Information
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">
                      Zone
                    </label>
                    <select
                      name="zone"
                      value={form.zone}
                      onChange={handleChange}
                      className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                      <option value="">Select Zone</option>
                      <option value="North">North</option>
                      <option value="Central">Central</option>
                      <option value="South">South</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">
                      Barangay
                    </label>
                    <select
                      name="barangay"
                      value={form.barangay}
                      onChange={handleChange}
                      className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                      <option value="">Select Barangay</option>
                      {barangayOptions.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Vehicle Information
              </h3>

              <div className="space-y-4">
                {units.map((unit, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-xl border border-gray-300 bg-gray-50"
                  >
                    <div className="border-b border-gray-300 bg-blue-50 px-4 py-3">
                      <h4 className="font-semibold text-blue-700">
                        Unit {index + 1}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-3">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-800">
                          Make
                        </label>
                        <input
                          placeholder="Make"
                          value={unit.make}
                          onChange={(e) => updateUnit(index, "make", e.target.value)}
                          className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-800">
                          Model
                        </label>
                        <input
                          placeholder="Model"
                          value={unit.model}
                          onChange={(e) => updateUnit(index, "model", e.target.value)}
                          className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-800">
                          Plate No.
                        </label>
                        <input
                          placeholder="Plate No."
                          value={unit.plate_no}
                          onChange={(e) =>
                            updateUnit(index, "plate_no", e.target.value)
                          }
                          className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-800">
                          Motor No.
                        </label>
                        <input
                          placeholder="Motor No."
                          value={unit.motor_no}
                          onChange={(e) =>
                            updateUnit(index, "motor_no", e.target.value)
                          }
                          className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-800">
                          Chassis No.
                        </label>
                        <input
                          placeholder="Chassis No."
                          value={unit.chassis_no}
                          onChange={(e) =>
                            updateUnit(index, "chassis_no", e.target.value)
                          }
                          className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-800">
                          SC No.
                        </label>
                        <input
                          placeholder="SC No."
                          value={unit.sc_no}
                          onChange={(e) =>
                            updateUnit(index, "sc_no", e.target.value)
                          }
                          className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Other Details
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-800">
                    Occupation
                  </label>
                  <select
                    name="occupation"
                    value={form.occupation}
                    onChange={handleChange}
                    className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option>Tric. Driver</option>
                    <option>Tric. Operator</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-800">
                    Ownership
                  </label>
                  <select
                    name="ownership"
                    value={form.ownership}
                    onChange={handleChange}
                    className="h-10 w-full rounded-lg border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option value="Single">Single</option>
                    <option value="Partnership">Partnership</option>
                    <option value="Cooperative">Cooperative</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              {editingDriver ? "Update" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}