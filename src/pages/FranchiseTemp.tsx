import { useEffect, useState, useMemo } from "react";
import { supabase } from "../lib/supabase";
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
  const [searchTerm, setSearchTerm] = useState("");
  

  /* ================= STATUS UPDATE ================= */

  const updateStatus = async (id: string, status: "New" | "Renew") => {
    const dbValue = status === "New" ? "N" : "R";

    const { error } = await supabase
      .from("franchises")
      .update({ status: dbValue })
      .eq("id", id);

    if (error) {
      console.error(error);
      return;
    }

    await loadFranchises();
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
        id,
        make,
        model,
        motor_no,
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

        // ✅ ADD THESE TWO
        created_at: row.created_at ?? null,
        expires_at: row.expires_at ?? null,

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
              id: vehicle.id,
              make: vehicle.make,
              model: vehicle.model,
              motor_no: vehicle.motor_no,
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

  /* ================= SEARCH FILTER ================= */

  const filteredFranchises = useMemo(() => {
    if (!franchises?.length) return [];

    const lowerSearch = searchTerm.toLowerCase();

    return franchises.filter((franchise) => {
      const franchiseNo = (franchise.franchise_no || "").toLowerCase();
      const scNo = (franchise.sc_no || "").toLowerCase();
      const status = (franchise.status || "").toLowerCase();

      const driverName = `${franchise.first_name || ""} ${
        franchise.last_name || ""
      }`.toLowerCase();

      return (
        franchiseNo.includes(lowerSearch) ||
        scNo.includes(lowerSearch) ||
        status.includes(lowerSearch) ||
        driverName.includes(lowerSearch)
      );
    });
  }, [franchises, searchTerm]);

  /* ================= EDIT ================= */

  function handleEdit(row: TableFranchiseRow) {
    setSelected({
      id: row.id,
      franchise_no: row.franchise_no,
      status: row.status,
      driver_id: row.driver_id,
      unit_no: row.unit_no,
      unit_count: row.unit_count,
      vehicle_id: row.vehicle?.id ?? null, // ✅ THIS IS THE IMPORTANT FIX
      created_at: row.created_at ?? null,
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
          className="bg-black text-white font-medium text-sm px-3 py-1.5 rounded-md hover:opacity-90 transition"
        >
          Add Franchise
        </button>
      </div>

      {/* 🔎 SEARCH BAR */}
      <div className="flex justify-between items-center">
        <div className="relative w-full max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            🔍
          </span>

          <input
            type="text"
            placeholder="Search franchise..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-gray-300 
                 bg-white shadow-sm 
                 focus:outline-none focus:ring-2 focus:ring-black focus:border-black
                 transition-all duration-200"
          />
        </div>
      </div>

      <FranchiseTable
        franchises={filteredFranchises}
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
          reloadFranchises={loadFranchises}
        />
      )}
    </div>
  );
}
