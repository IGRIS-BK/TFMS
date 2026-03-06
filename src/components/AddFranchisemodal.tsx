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
          unit_no: form.unit_no ?? data.unit_no,
          unit_count: form.unit_count ?? data.unit_count,
        };

        const now = new Date();
        const currentExpiry = data.expires_at
          ? new Date(data.expires_at)
          : null;
        const isExpired = currentExpiry ? currentExpiry < now : false;

        // ✅ If renewing OR editing an already expired franchise,
        // reset dates so it becomes active again
        if (form.status === "Renew" || isExpired) {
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
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {data ? "Edit Franchise" : "Add Franchise"}
            </h2>
            <p className="text-sm text-gray-500">Franchise information</p>
          </div>

          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-800 text-xl text-white transition hover:bg-gray-700"
          >
            ×
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto bg-gray-50 px-6 py-6 space-y-6">
          {/* Franchise No */}
          <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Franchise No.
            </label>
            <Input
              value={form.franchise_no}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, franchise_no: e.target.value }))
              }
              required
            />
          </div>

          {/* Driver Select */}
          <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Assign Driver
            </label>
            <select
              name="driver_id"
              value={form.driver_id}
              onChange={handleChange}
              className={`${inputClass} w-full`}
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
            <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Select Vehicle(s)
              </label>

              {vehicles.length > 0 ? (
                <div className="space-y-3">
                  {vehicles.map((vehicle) => {
                    const checked = form.vehicle_ids.includes(vehicle.id);

                    return (
                      <label
                        key={vehicle.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition ${
                          checked
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            let selected = [...form.vehicle_ids];

                            if (e.target.checked) {
                              if (selected.length >= 2) {
                                toast.error(
                                  "You can only select up to 2 vehicles",
                                );
                                return;
                              }
                              selected.push(vehicle.id);
                            } else {
                              selected = selected.filter(
                                (id) => id !== vehicle.id,
                              );
                            }

                            setForm({
                              ...form,
                              vehicle_ids: selected,
                              unit_count: selected.length || 1,
                              unit_no: `Unit ${selected.length || 1}`,
                            });
                          }}
                          className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />

                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">
                            {vehicle.make} {vehicle.model}
                          </p>
                          <p className="text-xs text-gray-500">
                            Plate No: {vehicle.plate_no || "-"}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
                  No vehicles available for this driver.
                </div>
              )}

              <p className="mt-2 text-xs text-gray-500">
                Select up to 2 vehicles
              </p>
            </div>
          )}

          {/* Status */}
          <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Status
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={`${inputClass} w-full`}
              required
            >
              <option value="">Select Status</option>
              <option value="New">New (N)</option>
              <option value="Renew">Renew (R)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
