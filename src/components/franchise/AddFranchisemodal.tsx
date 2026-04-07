import { useState, useEffect, useMemo } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import type { Tables } from "@/lib/database.types";
import type { FranchiseWithExpiry } from "../../types/franchise";
import {
  fetchDriverVehicles,
  saveFranchise,
} from "../../services/franchiseService";
import { supabase } from "@/lib/supabase";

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
    status: "New",
    toda_id: "",
    driver_id: "",
    vehicle_ids: [] as string[],
    unit_no: "Unit 1" as string | null,
    unit_count: 1 as number | null,
    created_at: "",
  });

  const [vehicles, setVehicles] = useState<
    {
      id: string;
      make: string | null;
      model: string | null;
      plate_no: string | null;
    }[]
  >([]);

  const [driverOpen, setDriverOpen] = useState(false);
  const [todas, setTodas] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    if (!data) return;

    const selectedVehicleIds = Array.isArray(data.vehicle)
      ? data.vehicle.map((v: any) => v?.id).filter(Boolean)
      : [];

    setForm({
      franchise_no: data.franchise_no?.toString() ?? "",
      status: data.status ?? "New",
      driver_id: data.driver_id ?? "",
      toda_id: data.toda_id ?? "",
      vehicle_ids: selectedVehicleIds,
      unit_no: data.unit_no ?? `Unit ${selectedVehicleIds.length || 1}`,
      unit_count: selectedVehicleIds.length || data.unit_count || 1,
      created_at: data.created_at
        ? new Date(data.created_at).toISOString().split("T")[0]
        : "",
    });

    if (data.driver_id) {
      handleLoadVehicles(data.driver_id);
    }
  }, [data]);

  useEffect(() => {
    async function loadTodas() {
      const { data, error } = await supabase
        .from("todas")
        .select("id, name")
        .order("name", { ascending: true });

      if (error) {
        toast.error(error.message || "Failed to load TODA");
        return;
      }

      setTodas(data || []);
    }

    loadTodas();
  }, []);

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
  }

  async function handleSave() {
    try {
      if (!form.franchise_no.trim()) {
        toast.error("Franchise number is required");
        return;
      }

      if (!form.driver_id) {
        toast.error("Please assign a driver");
        return;
      }

      if (form.vehicle_ids.length === 0) {
        toast.error("Please select at least one vehicle");
        return;
      }

      // 🔥 Optional TODA validation (only if selected)
      if (form.toda_id && typeof form.toda_id !== "string") {
        toast.error("Invalid TODA selection");
        return;
      }

      // 🔥 Clean payload before sending
      const cleanForm = {
        ...form,
        toda_id: form.toda_id || null, // ensures null if empty
      };

      await saveFranchise({ data, form: cleanForm });

      toast.success(
        data
          ? "Franchise updated successfully"
          : "Franchise added successfully",
      );

      await reloadFranchises();
      onClose();
    } catch (err: any) {
      console.error("SAVE FRANCHISE ERROR:", err?.message);
      toast.error(err?.message || "Failed to save franchise");
    }
  }

  const selectedDriver = useMemo(
    () => drivers.find((driver) => driver.id === form.driver_id),
    [drivers, form.driver_id],
  );

  const selectedDriverName = selectedDriver
    ? `${selectedDriver.first_name ?? ""} ${selectedDriver.last_name ?? ""}`.trim()
    : "";

  const inputClass =
    "w-full h-10 rounded-md border border-blue-300 bg-blue-50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400";

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
        <div
          className="flex items-start justify-between px-5 py-3 
bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] 
text-white border-b border-white/20"
        >
          <div>
            <h2 className="text-2xl font-bold text-white">
              {data ? "Edit Franchise" : "Add Franchise"}
            </h2>
            <p className="text-sm text-white/80">Franchise information</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 
bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] 
text-white border-b border-white/20"
          >
            ×
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto bg-gray-50 px-5 py-4">
          <div className="space-y-4">
            <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Franchise No.
              </label>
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

            <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Date Created
              </label>
              <Input
                type="date"
                value={form.created_at}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    created_at: e.target.value,
                  }))
                }
              />
              <p className="mt-2 text-xs text-gray-500">
                Leave blank to use the automatic system date.
              </p>
            </div>

            <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Assign Driver
              </label>

              <div className="space-y-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDriverOpen((prev) => !prev)}
                  className="h-10 w-full justify-between border-blue-300 bg-blue-50 px-3 text-sm font-normal text-gray-900 hover:bg-blue-50"
                >
                  <span
                    className={
                      selectedDriverName ? "text-gray-900" : "text-gray-500"
                    }
                  >
                    {selectedDriverName || "Select driver..."}
                  </span>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>

                {driverOpen && (
                  <div className="rounded-md border border-gray-200 bg-white shadow-sm">
                    <Command className="rounded-md">
                      <CommandInput
                        placeholder="Search driver..."
                        className="h-10"
                      />
                      <CommandList className="max-h-40 overflow-y-auto">
                        <CommandEmpty>No driver found.</CommandEmpty>
                        <CommandGroup>
                          {drivers.map((driver) => {
                            const fullName =
                              `${driver.first_name ?? ""} ${driver.last_name ?? ""}`.trim();

                            return (
                              <CommandItem
                                key={driver.id}
                                value={fullName}
                                onSelect={() => {
                                  const isSameDriver =
                                    form.driver_id === driver.id;

                                  setForm((prev) => ({
                                    ...prev,
                                    driver_id: driver.id,
                                    vehicle_ids: isSameDriver
                                      ? prev.vehicle_ids
                                      : [],
                                    unit_count: isSameDriver
                                      ? prev.unit_count
                                      : 1,
                                    unit_no: isSameDriver
                                      ? prev.unit_no
                                      : "Unit 1",
                                  }));

                                  setDriverOpen(false);
                                  handleLoadVehicles(driver.id);
                                }}
                                className="text-sm"
                              >
                                <Check
                                  className={`mr-2 h-4 w-4 ${
                                    form.driver_id === driver.id
                                      ? "opacity-100"
                                      : "opacity-0"
                                  }`}
                                />
                                {fullName}
                              </CommandItem>
                            );
                          })}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </div>
                )}
              </div>
            </div>

            {form.driver_id && (
              <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
                <label className="mb-2 block text-sm font-semibold text-gray-800">
                  Select Vehicle(s)
                </label>

                {vehicles.length > 0 ? (
                  <div className="space-y-2">
                    {vehicles.map((vehicle) => {
                      const checked = form.vehicle_ids.includes(vehicle.id);

                      return (
                        <label
                          key={vehicle.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-3 transition ${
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
                                if (selected.includes(vehicle.id)) return;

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
                  <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-5 text-center text-sm text-gray-500">
                    No vehicles available for this driver.
                  </div>
                )}

                <p className="mt-2 text-xs text-gray-500">
                  Select up to 2 vehicles
                </p>
              </div>
            )}

            {/* TODA */}
            <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                TODA
              </label>

              <select
                name="toda_id"
                value={form.toda_id}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select TODA</option>
                {todas.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            {/* STATUS */}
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
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 bg-white px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-3 
bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] 
text-white border-b border-white/20"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
