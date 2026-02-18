import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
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
    make: string | null;
    model: string | null;
    plate_no: string | null;
    chassis_no: string | null;
  }[];
};


export type Franchises = {
  [x: string]: any;
  id: string;
  created_at: string | null;
  driver_id: string;
  no: number | null;
  sc_no: string | null;
  status: string | null;
  unit_count: number | null;
  unit_no: string | null;
};

type Props = {
  data?: Franchises | null;
  drivers: Drivers[];
  onClose: () => void;
  onSave: (updated: Franchises) => Promise<void>;
};

/* =========================
   COMPONENT
========================= */

export default function AddFranchiseModal({ data, drivers, onClose }: Props) {
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    franchise_no: "",
    status: "ACTIVE",
    driver_id: "",
  });

  /* =========================
     LOAD EDIT DATA
  ========================= */
  useEffect(() => {
    if (data) {
      setForm({
        franchise_no: data.franchise_no?.toString() ?? "",
        status: data.status ?? "ACTIVE",
        driver_id: data.driver_id ?? "",
      });
    }
  }, [data]);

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
  }

  /* =========================
     SAVE (CREATE / UPDATE)
  ========================= */
  async function handleSave() {
    try {
      // ✅ Validate Franchise Number
      if (!form.franchise_no?.trim()) {
        toast.error("Franchise number is required");
        return;
      }

      // ✅ Validate Driver Assignment
      if (!form.driver_id) {
        toast.error("Please assign a driver");
        return;
      }

      /* =========================
       PREVENT DUPLICATE (CREATE ONLY)
    ========================= */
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

      /* =========================
       CREATE
    ========================= */
      if (!data) {
        const { error } = await supabase.from("franchises").insert({
          franchise_no: form.franchise_no.trim(),
          status: form.status,
          driver_id: form.driver_id,
        });

        if (error) throw error;

        toast.success("Franchise added successfully");
      } else {
        /* =========================
       UPDATE
    ========================= */
        const { error } = await supabase
          .from("franchises")
          .update({
            franchise_no: form.franchise_no.trim(),
            status: form.status,
            driver_id: form.driver_id,
          })
          .eq("id", data.id);

        if (error) throw error;

        toast.success("Franchise updated successfully");
      }

      // ✅ Refresh List
      await queryClient.invalidateQueries({
        queryKey: ["franchises"],
      });

      onClose();
    } catch (err: any) {
      console.error("SAVE FRANCHISE ERROR:", err?.message);
      console.error("FULL ERROR:", err);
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
        {/* Header */}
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

        {/* Body */}
        <div className="p-4 space-y-4">
          {/* Franchise No */}
          <div>
            <label className="text-sm font-semibold">Franchise No.</label>
            <Input
              value={form.franchise_no || ""}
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

          {/* Status */}
          <div>
            <label className="text-sm font-semibold">Status</label>

            <select
              name="status"
              value={form.status || ""}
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

        {/* Footer */}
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
