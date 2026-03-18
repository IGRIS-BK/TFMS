"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

/* ================= TYPES ================= */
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

  // ✅ DRIVER INFO (IMPORTANT)
  first_name?: string | null;
  last_name?: string | null;
  middle_initial?: string | null;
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
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  /* ================= CANCEL FUNCTION ================= */
  const handleCancel = async () => {
    console.log("FRANCHISE DATA:", franchise);
  console.log("REASON:", reason);

    if (!reason.trim()) {
      alert("Please enter a cancellation reason");
      return;
    }

    setLoading(true);

    try {
      // ✅ BUILD DRIVER NAME (FIXED)
      const driverName =
        `${franchise.first_name ?? ""} ${franchise.middle_initial ?? ""} ${franchise.last_name ?? ""}`
          .replace(/\s+/g, " ")
          .trim();

      const { error: insertError } = await supabase
        .from("franchise_cancellations")
        .insert([
          {
            original_franchise_id: franchise.id,

            // ✅ FIXED
           driver_name: driverName,

            // ✅ FIXED
            cancellation_reason: reason || "No reason provided",

            franchise_no: franchise.franchise_no ?? "",
            unit_no: franchise.unit_no ?? "",
            status: franchise.status ?? "",
            unit_count: franchise.unit_count ?? 0,
            created_at: franchise.created_at ?? null,
            expires_at: franchise.expires_at ?? null,
            toda: franchise.toda ?? "",

            cancelled_at: new Date().toISOString(),
          },
        ]);

      if (insertError) {
        console.error("Insert error:", insertError);
        alert(insertError.message);
        throw insertError;
      }

      // ✅ DELETE FROM MAIN TABLE
      const { error: deleteError } = await supabase
        .from("franchises")
        .delete()
        .eq("id", franchise.id);

      if (deleteError) {
        console.error("Delete error:", deleteError);
        alert(deleteError.message);
        throw deleteError;
      }

      // ✅ SUCCESS
      alert("Franchise moved to Archives ✅");

      setOpen(false);
      setReason("");

      if (onSuccess) onSuccess(); // 🔥 refresh table
    } catch (err) {
      console.error("Cancellation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <>
      {/* CANCEL BUTTON */}
      <button
        onClick={() => setOpen(true)}
        disabled={loading}
        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1.5 rounded-lg text-xs transition"
      >
        Cancel
      </button>

      {/* MODAL */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[400px] shadow-xl">
            <h2 className="text-lg font-bold mb-3 text-red-600">
              Cancel Franchise
            </h2>

            <p className="text-sm text-gray-600 mb-2">
              Enter reason for cancellation:
            </p>

            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border rounded-md p-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-red-500"
              rows={4}
              placeholder="Type reason..."
            />

            <div className="flex justify-end gap-2">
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
