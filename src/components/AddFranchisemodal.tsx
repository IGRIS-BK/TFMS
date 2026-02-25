import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { toast } from "sonner";
import { Input } from "./ui/input";

/* =========================
   TYPES
========================= */

export type Drivers = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  unit_no?: string | null;

  driver_vehicles?: {
    id: string;
    make: string | null;
    model: string | null;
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
  data?: FranchiseWithExpiry | null; // ✅ includes expires_at
  drivers: Drivers[];
  onClose: () => void;
  onSave: (updated: FranchiseWithExpiry) => Promise<void>; // ✅ includes expires_at
  reloadFranchises: () => Promise<void>;
};

/* =========================
   COMPONENT
========================= */

export default function AddFranchiseModal({
  data,
  drivers,
  onClose,
  reloadFranchises,
}: Props) {
  const [form, setForm] = useState({
    franchise_no: "",
    status: "ACTIVE",
    driver_id: "",
    vehicle_id: "",
  });

  const [vehicles, setVehicles] = useState<
    {
      id: string;
      make: string | null;
      model: string | null;
      plate_no: string | null;
    }[]
  >([]);

  /* =========================
     LOAD EDIT DATA
  ========================= */
  useEffect(() => {
    if (data) {
      // Prefill form with existing franchise info
      setForm({
        franchise_no: data.franchise_no?.toString() ?? "",
        status: data.status ?? "ACTIVE",
        driver_id: data.driver_id ?? "",
        vehicle_id: data.vehicle_id ?? "", // prefill vehicle
      });

      // Load vehicles for the driver
      if (data.driver_id) {
        loadVehicles(data.driver_id);
      }
    }
  }, [data]);
  /* =========================
     LOAD VEHICLES
  ========================= */
  async function loadVehicles(driverId: string) {
    const { data, error } = await supabase
      .from("driver_vehicles")
      .select("id, make, model, plate_no")
      .eq("driver_id", driverId);

    if (!error) {
      setVehicles(data || []);
    }
  }

  /* =========================
     HANDLE INPUT CHANGE
  ========================= */
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "driver_id") {
      loadVehicles(value);
      setForm((prev) => ({
        ...prev,
        vehicle_id: "", // reset selected vehicle when driver changes
      }));
    }
  }

  /* =========================
     SAVE (CREATE / UPDATE)
  ========================= */
  async function handleSave() {
    try {
      if (!form.franchise_no?.trim()) {
        toast.error("Franchise number is required");
        return;
      }

      if (!form.driver_id) {
        toast.error("Please assign a driver");
        return;
      }

      if (!form.vehicle_id) {
        toast.error("Please select a unit");
        return;
      }

      // 🔎 Check duplicate franchise number (only when creating)
      if (!data) {
        const { data: existing, error } = await supabase
          .from("franchises")
          .select("id")
          .eq("franchise_no", form.franchise_no.trim())
          .maybeSingle();

        if (error) throw error;

        if (existing) {
          toast.error("Franchise number already exists");
          return;
        }
      }

      // ===============================
      // CREATE NEW FRANCHISE
      // ===============================
      if (!data) {
        const { count, error: countError } = await supabase
          .from("franchises")
          .select("*", { count: "exact", head: true })
          .eq("driver_id", form.driver_id);

        if (countError) throw countError;

        const currentCount = count ?? 0;

        if (currentCount >= 2) {
          toast.error("Driver can only have maximum of 2 units");
          return;
        }

        const nextUnit = currentCount + 1;

        const createdAt = new Date();
        const expiresAt = new Date(createdAt);
        expiresAt.setFullYear(expiresAt.getFullYear() + 3);

        const { error } = await supabase.from("franchises").insert({
          franchise_no: form.franchise_no.trim(),
          status: form.status,
          driver_id: form.driver_id,
          vehicle_id: form.vehicle_id,
          unit_count: nextUnit,
          unit_no: `Unit ${nextUnit}`,
          created_at: createdAt.toISOString(),
          expires_at: expiresAt.toISOString(),
        });

        if (error) throw error;

        toast.success("Franchise added successfully");
      }
      // ===============================
      // UPDATE EXISTING FRANCHISE
      // ===============================
      else {
        const updateData: any = {
          franchise_no: form.franchise_no.trim(),
          status: form.status,
          driver_id: form.driver_id,
          vehicle_id: form.vehicle_id,
          unit_no: data.unit_no,
          unit_count: data.unit_count,
        };

        // ✅ If status is Renew, reset created_at and expires_at
        if (form.status === "Renew") {
          const now = new Date();
          updateData.created_at = now.toISOString();

          const newExpires = new Date(now);
          newExpires.setFullYear(newExpires.getFullYear() + 3);
          updateData.expires_at = newExpires.toISOString();
        }

        const { error } = await supabase
          .from("franchises")
          .update(updateData)
          .eq("id", data.id);

        if (error) throw error;
        toast.success("Franchise updated successfully");
      }

      await reloadFranchises();
      onClose();
    } catch (err: any) {
      console.error("SAVE FRANCHISE ERROR:", err?.message);
      toast.error(err?.message || "Failed to save franchise");
    }
  }

  const inputClass =
    "w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400";

  /* =========================
     UI
  ========================= */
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
                setForm((prev) => ({
                  ...prev,
                  franchise_no: e.target.value,
                }))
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

          {/* Unit Select */}
          {form.driver_id && (
            <div>
              <label className="text-sm font-semibold">Select Unit</label>
              <select
                name="vehicle_id"
                value={form.vehicle_id}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Select Unit</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.make} {vehicle.model} — {vehicle.plate_no}
                  </option>
                ))}
              </select>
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
