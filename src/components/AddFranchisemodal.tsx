import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { toast } from "sonner";
import { Input } from "./ui/input";

export type Drivers = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  unit_no?: string | null;
  driver_vehicles?: {
    id: string;
    make: string | null;
    model: string | null;
    motor_no: string;
    plate_no: string | null;
    chassis_no: string | null;
  }[];
};

export type Franchises = {
  id: string;
  created_at: string | null;
  driver_id: string;
  franchise_no: string | null;
  sc_no: string | null;
  status: string | null;
  unit_count: number | null;
  unit_no: string | null;
  vehicle_id?: string | null;
};

export type FranchiseWithExpiry = Franchises & {
  expires_at?: string | null;
};

type Props = {
  data?: FranchiseWithExpiry | null;
  drivers: Drivers[];
  onClose: () => void;
  onSave: (updated: FranchiseWithExpiry) => Promise<void>;
  reloadFranchises: () => Promise<void>;
};

export default function AddFranchiseModal({
  data,
  drivers,
  onClose,
  reloadFranchises,
}: Props) {
  const [form, setForm] = useState<{
    franchise_no: string;
    status: string;
    driver_id: string;
    vehicle_ids: string[];
    unit_no: string | null; // ✅ added
    unit_count: number | null; // ✅ added
  }>({
    franchise_no: "",
    status: "ACTIVE",
    driver_id: "",
    vehicle_ids: [],
    unit_no: "Unit 1", // ✅ default value
    unit_count: 1, // ✅ default value
  });

  const [vehicles, setVehicles] = useState<
    {
      id: string;
      make: string | null;
      model: string | null;
      plate_no: string | null;
    }[]
  >([]);

  // =========================
  // LOAD EDIT DATA
  // =========================
  useEffect(() => {
    if (data) {
      setForm({
        franchise_no: data.franchise_no?.toString() ?? "",
        status: data.status ?? "ACTIVE",
        driver_id: data.driver_id ?? "",
        vehicle_ids: data.vehicle_id ? [data.vehicle_id] : [], // prefill
        unit_no: data.unit_no ?? "Unit 1", // ✅ added
        unit_count: data.unit_count ?? 1,
      });

      if (data.driver_id) loadVehicles(data.driver_id);
    }
  }, [data]);

  // =========================
  // LOAD VEHICLES
  // =========================
  async function loadVehicles(driverId: string) {
    const { data, error } = await supabase
      .from("driver_vehicles")
      .select("id, make, model, plate_no")
      .eq("driver_id", driverId);

    if (!error) setVehicles(data || []);
  }

  // =========================
  // HANDLE INPUT CHANGE
  // =========================
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));

    if (name === "driver_id") {
      loadVehicles(value);
      setForm((prev) => ({ ...prev, vehicle_ids: [] }));
    }
  }

  // =========================
  // SAVE (CREATE / UPDATE)
  // =========================
  async function handleSave() {
    try {
      // 1️⃣ Validation
      if (!form.franchise_no?.trim()) {
        toast.error("Franchise number is required");
        return;
      }

      if (!form.driver_id) {
        toast.error("Please assign a driver");
        return;
      }

      if (!data) {
        // New franchise
        const createdAt = new Date();
        const expiresAt = new Date(createdAt);
        expiresAt.setFullYear(expiresAt.getFullYear() + 3);

        const { error: insertError } = await supabase
          .from("franchises")
          .insert({
            franchise_no: form.franchise_no.trim(),
            status: form.status,
            driver_id: form.driver_id,
            unit_no: form.unit_no ?? "Unit 1",
            unit_count: form.unit_count ?? 1,
            created_at: createdAt.toISOString(),
            expires_at: expiresAt.toISOString(),
          })
          .select()
          .single();

        if (insertError) throw insertError;
      } else {
        // Update existing franchise
        const updateData: any = {
          franchise_no: form.franchise_no.trim(),
          status: form.status,
          driver_id: form.driver_id,
        };

        if (form.status === "Renew") {
          const now = new Date();
          updateData.created_at = now.toISOString();
          const newExpires = new Date(now);
          newExpires.setFullYear(newExpires.getFullYear() + 3);
          updateData.expires_at = newExpires.toISOString();
        }

        const { error: updateError } = await supabase
          .from("franchises")
          .update(updateData)
          .eq("id", data.id)
          .select()
          .single();

        if (updateError) throw updateError;
      }

      toast.success(
        !data
          ? "Franchise added successfully"
          : "Franchise updated successfully",
      );

      await reloadFranchises();
      onClose();
    } catch (err: any) {
      console.error("SAVE FRANCHISE ERROR:", err?.message);
      toast.error(err?.message || "Failed to save franchise");
    }
  }

  const inputClass =
    "w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400";

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center p-3">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
        <div className="flex justify-between items-center px-4 py-3 border-b">
          <div>
            <h2 className="text-base font-semibold">
              {data ? "Edit Franchise" : "Add Franchise"}
            </h2>
            <p className="text-xs text-gray-500">Franchise information</p>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-lg"
          >
            ×
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Franchise No */}
          <div>
            <label className="text-sm font-semibold">Franchise No.</label>
            <Input
              value={form.franchise_no}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, franchise_no: e.target.value }))
              }
              required
            />
          </div>

          {/* Driver Select */}
          <div>
            <label className="text-sm font-semibold">Assign Driver</label>
            <select
              name="driver_id"
              value={form.driver_id}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Select Driver</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.first_name ?? ""} {driver.last_name ?? ""} —{" "}
                  {driver.driver_vehicles?.length
                    ? `${driver.driver_vehicles.length} Unit${
                        driver.driver_vehicles.length > 1 ? "s" : ""
                      }`
                    : "Unit N/A"}
                </option>
              ))}
            </select>
          </div>

          {/* Vehicle(s) Select */}
          {form.driver_id && (
            <div className="mb-4">
              <label className="text-sm font-semibold">Select Vehicle(s)</label>
              <select
                multiple
                value={form.vehicle_ids}
                onChange={(e) => {
                  const selected = Array.from(
                    e.target.selectedOptions,
                    (o) => o.value,
                  );
                  if (selected.length > 2) {
                    toast.error("You can only select up to 2 vehicles");
                    return;
                  }
                  setForm({
                    ...form,
                    vehicle_ids: selected,
                    unit_count: selected.length || 1, // ✅ count of vehicles
                    unit_no: `Unit ${selected.length || 1}`, // ✅ display unit
                  });
                }}
                className={inputClass}
              >
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.make} {vehicle.model} — {vehicle.plate_no}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500">Select up to 2 vehicles</p>
            </div>
          )}

          {/* Status */}
          <div>
            <label className="text-sm font-semibold">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Status</option>
              <option value="New">New (N)</option>
              <option value="Renew">Renew (R)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 px-4 py-3 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-sm rounded border hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-1.5 text-sm rounded bg-blue-600 text-white font-medium hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
