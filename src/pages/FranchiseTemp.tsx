import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import FranchiseTable, {
  type FranchiseRow as TableFranchiseRow,
} from "../components/FranchiseTable";
import FranchiseFormModal from "../components/AddFranchisemodal";
import type { Tables } from "@/lib/database.types";

/* ================= TYPES ================= */

type FranchiseDB = Tables<"franchises">;
type DriverDB = Tables<"drivers">;

/* ================= COMPONENT ================= */

export default function Franchise() {
  const [franchises, setFranchises] = useState<TableFranchiseRow[]>([]);
  const [drivers, setDrivers] = useState<DriverDB[]>([]);
  const [selected, setSelected] = useState<FranchiseDB | null>(null);
  const [open, setOpen] = useState(false);

  /* ================= STATUS UPDATE ================= */

  const updateStatus = async (id: string, status: "New" | "Renew") => {
    // 🔥 convert UI value to DB value
    const dbValue = status === "New" ? "N" : "R";

    const { error } = await supabase
      .from("franchises")
      .update({ status: dbValue })
      .eq("id", id);

    if (error) {
      console.error(error);
      return;
    }

    // update UI state using UI value
    setFranchises((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: dbValue } : item,
      ),
    );
  };

  /* ================= LOAD FRANCHISES ================= */

  async function loadFranchises() {
    const { data, error } = await supabase.from("franchises").select(`
  *,
  driver:drivers!franchises_driver_id_fkey (
    first_name,
    last_name,
    middle_initial,
    driver_addresses (
      zone,
      barangay,
      municipal,
      province
    )
  ),
  vehicle:driver_vehicles!franchises_vehicle_id_fkey (
    make,
    model,
    chassis_no,
    plate_no
  )
`);

    if (error) {
      console.error("Load error:", error);
      return;
    }

    const formatted: TableFranchiseRow[] = (data ?? []).map((row: any) => {
      const driver = row.driver;
      const address = driver?.driver_addresses;
      const vehicle = row.vehicle;

      return {
        id: row.id,
        sc_no: row.sc_no ?? "",
        franchise_no: row.franchise_no ?? "-",
        status: row.status ?? "-",
        driver_id: row.driver_id ?? null,
        unit_no: row.unit_no ?? null,
        unit_count: row.unit_count ?? null,

        last_name: driver?.last_name ?? "-",
        first_name: driver?.first_name ?? "-",
        middle_initial: driver?.middle_initial ?? "-",

        zone: address?.zone ?? "-",
        barangay: address?.barangay ?? "-",
        city: address?.municipal ?? "-",
        province: address?.province ?? "-",

        unit: row.unit_no ?? "-",

        vehicle: vehicle
        ? {
            make: vehicle.make,
            model: vehicle.model,
            chassis_no: vehicle.chassis_no,
            plate_no: vehicle.plate_no,
          }
        : null,
      };
    });

    setFranchises(formatted);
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

  function handleEdit(row: TableFranchiseRow) {
    setSelected({
      id: row.id,
      franchise_no: row.franchise_no,
      status: row.status,
      driver_id: row.driver_id,
      unit_no: row.unit_no,
      unit_count: row.unit_count,
      created_at: null,
    } as unknown as FranchiseDB);

    setOpen(true);
  }

  /* ================= DELETE ================= */

  async function handleDelete(id: string) {
    if (!confirm("Delete this franchise?")) return;

    const { error } = await supabase.from("franchises").delete().eq("id", id);

    if (error) {
      alert("Delete failed");
      console.error(error);
      return;
    }

    loadFranchises();
  }

  /* ================= SAVE ================= */

  async function handleSave(updated: FranchiseDB) {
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
      <div className="flex justify-between items-center border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold">Franchise Directory</h1>
          <p className="text-gray-500">
            View and manage all registered franchises.
          </p>

        </div>

        <button
          onClick={() => {
            setSelected(null);
            setOpen(true);
          }}
          className="px-4 py-2 bg-black text-white rounded"
        >
          Add Franchise
        </button>
      </div>

      <FranchiseTable
        franchises={franchises}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStatusChange={updateStatus}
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
