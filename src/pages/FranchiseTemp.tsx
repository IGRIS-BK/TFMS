import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import FranchiseTable from "../components/FranchiseTable";
import FranchiseFormModal from "../components/AddFranchisemodal";
import type { Tables } from "@/lib/database.types";

/* ================= TYPES ================= */

type FranchiseRow = Tables<"franchises">;
type DriverRow = Tables<"drivers">;

type FranchiseWithDriver = FranchiseRow & {
  driver: DriverRow | null;
};

/* ================= COMPONENT ================= */

export default function Franchise() {
  const [franchises, setFranchises] = useState<FranchiseWithDriver[]>([]);
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [selected, setSelected] = useState<FranchiseRow | null>(null);
  const [open, setOpen] = useState(false);

  /* ================= LOAD FRANCHISES ================= */
  async function loadFranchises() {
    const { data, error } = await supabase
      .from("franchises")
      .select(
        `
        *,
        driver:drivers!franchises_driver_id_fkey (*)
        `
      );

    if (error) {
      console.error("Load error:", error);
      return;
    }

    setFranchises((data as FranchiseWithDriver[]) ?? []);
  }

  /* ================= LOAD DRIVERS ================= */
  useEffect(() => {
    async function loadDrivers() {
      const { data, error } = await supabase
        .from("drivers")
        .select("*")
        .order("last_name", { ascending: true });

      if (error) {
        console.error("Driver load error:", error);
        return;
      }

      setDrivers(data ?? []);
    }

    loadDrivers();
    loadFranchises();
  }, []);

  /* ================= EDIT ================= */
  function handleEdit(row: FranchiseWithDriver) {
    const { driver, ...franchiseData } = row;
    setSelected(franchiseData);
    setOpen(true);
  }

  /* ================= DELETE ================= */
  async function handleDelete(id: string) {
    if (!confirm("Delete this franchise?")) return;

    const { error } = await supabase
      .from("franchises")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Delete failed");
      console.error(error);
      return;
    }

    loadFranchises();
  }

  /* ================= SAVE ================= */
  async function handleSave(updated: FranchiseRow) {
    if (!updated.driver_id) {
      alert("You must select a driver");
      return;
    }

    let error;

    if (updated.id) {
      const res = await supabase
        .from("franchises")
        .update({
          sc_no: updated.sc_no,
          status: updated.status,
          driver_id: updated.driver_id,
          unit_no: updated.unit_no,
          unit_count: updated.unit_count,
        })
        .eq("id", updated.id);

      error = res.error;
    } else {
      const res = await supabase.from("franchises").insert({
        sc_no: updated.sc_no,
        status: updated.status,
        driver_id: updated.driver_id,
        unit_no: updated.unit_no,
        unit_count: updated.unit_count,
      });

      error = res.error;
    }

    if (error) {
      alert("Save failed");
      console.error(error);
      return;
    }

    setOpen(false);
    setSelected(null);
    loadFranchises();
  }

  /* ================= UI ================= */
  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Franchise Directory
          </h1>
          <p className="text-gray-500 mt-1">
            View and manage all registered franchises.
          </p>
        </div>

        <button
          onClick={() => {
            setSelected(null);
            setOpen(true);
          }}
          className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 transition"
        >
          Add Franchise
        </button>
      </div>

      <FranchiseTable
        franchises={franchises}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {open && (
        <FranchiseFormModal
          data={selected}
          drivers={drivers}
          onClose={() => setOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
