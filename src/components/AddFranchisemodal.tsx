import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Input } from "./ui/input";
import type { Tables } from "@/lib/database.types";
import type { FranchiseWithExpiry } from "../types/franchise";
import {
  fetchDriverVehicles,
  saveFranchise,
} from "../services/franchiseService";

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
  const [form, setForm] = useState({
    franchise_no: "",
    status: "ACTIVE",
    driver_id: "",
    vehicle_ids: [] as string[],
    unit_no: "Unit 1" as string | null,
    unit_count: 1 as number | null,
  });

  const [vehicles, setVehicles] = useState<
    {
      id: string;
      make: string | null;
      model: string | null;
      plate_no: string | null;
    }[]
  >([]);

  useEffect(() => {
    if (data) {
      setForm({
        franchise_no: data.franchise_no?.toString() ?? "",
        status: data.status ?? "ACTIVE",
        driver_id: data.driver_id ?? "",
        vehicle_ids: data.vehicle_id ? [data.vehicle_id] : [],
        unit_no: data.unit_no ?? "Unit 1",
        unit_count: data.unit_count ?? 1,
      });

      if (data.driver_id) {
        handleLoadVehicles(data.driver_id);
      }
    }
  }, [data]);

  async function handleLoadVehicles(driverId: string) {
    try {
      const result = await fetchDriverVehicles(driverId);
      setVehicles(result);
    } catch (err: any) {
      toast.error(err.message || "Failed to load vehicles");
    }
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));

    if (name === "driver_id") {
      handleLoadVehicles(value);
      setForm((prev) => ({ ...prev, vehicle_ids: [] }));
    }
  }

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

      await saveFranchise({ data, form });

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

        <div className="max-h-[70vh] space-y-6 overflow-y-auto bg-gray-50 px-6 py-6">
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

          <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Assign Driver
            </label>
            <select
              name="driver_id"
              value={form.driver_id}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Select Driver</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.first_name ?? ""} {driver.last_name ?? ""}
                </option>
              ))}
            </select>
          </div>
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

                            setForm((prev) => ({
                              ...prev,
                              vehicle_ids: selected,
                              unit_count: selected.length || 1,
                              unit_no: `Unit ${selected.length || 1}`,
                            }));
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

          <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Status
            </label>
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
