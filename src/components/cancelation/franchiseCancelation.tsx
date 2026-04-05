"use client";

import { useState } from "react";
import { cancelFranchiseVehicles } from "@/lib/statement"; // ✅ IMPORT ADDED

/* ================= TYPES ================= */
type Vehicle = {
  id: string;
  make?: string | null;
  model?: string | null;
  plate_no?: string | null;
  motor_no?: string | null;
};

type Franchise = {
  id: string;
  driver_id: string | null;

  franchise_no?: string | null;
  unit_no?: string | null;
  status?: string | null;
  unit_count?: number | null;
  created_at?: string | null;
  expires_at?: string | null;
  toda?: string | null;

  first_name?: string | null;
  last_name?: string | null;
  middle_initial?: string | null;

  vehicle?: Vehicle[];
};

/* ================= COMPONENT ================= */
export default function FranchiseCancelation({
  franchise,
  onSuccess,
}: {
  franchise: Franchise;
  onSuccess?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedVehicles, setSelectedVehicles] = useState<Vehicle[]>([]);

  /* ================= SELECT VEHICLE ================= */
  const handleVehicleSelect = (vehicle: Vehicle, checked: boolean) => {
    if (checked) {
      setSelectedVehicles((prev) => [...prev, vehicle]);
    } else {
      setSelectedVehicles((prev) =>
        prev.filter((v) => v.id !== vehicle.id)
      );
    }
  };

  /* ================= CANCEL FUNCTION ================= */
  const handleCancel = async () => {
    if (selectedVehicles.length === 0) {
      alert("Please select at least one vehicle");
      return;
    }

    setLoading(true);

    try {
      await cancelFranchiseVehicles({
        franchise,
        selectedVehicles,
      });

      setOpen(false);
      setSelectedVehicles([]);

      if (onSuccess) await onSuccess();
    } catch (err) {
      console.error("Cancel failed:", err);

      if (err instanceof Error) {
        alert(err.message);
      } else {
        alert("Failed to cancel");
      }
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={loading}
        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1.5 rounded-lg text-xs transition"
      >
        Cancel
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[400px] shadow-xl">
            <h2 className="text-lg font-bold mb-3 text-red-600">
              Cancel Vehicle(s)
            </h2>

            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              <p className="text-sm font-semibold text-gray-700">
                Select vehicle(s) to cancel:
              </p>

              {franchise.vehicle?.map((v) => (
                <label
                  key={v.id}
                  className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    onChange={(e) =>
                      handleVehicleSelect(v, e.target.checked)
                    }
                    className="h-4 w-4"
                  />

                  <div className="text-sm">
                    <p className="font-medium">
                      {v.make} {v.model}
                    </p>
                    <p className="text-gray-500 text-xs">
                      Plate: {v.plate_no || "-"} | Motor:{" "}
                      {v.motor_no || "-"}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setOpen(false)}
                className="px-3 py-1.5 rounded-md bg-gray-200 text-sm hover:bg-gray-300"
              >
                Close
              </button>

              <button
                onClick={handleCancel}
                disabled={loading}
                className="px-3 py-1.5 rounded-md bg-red-600 text-white text-sm hover:bg-red-700"
              >
                {loading ? "Cancelling..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}