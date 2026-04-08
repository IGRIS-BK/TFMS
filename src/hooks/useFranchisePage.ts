import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getFranchises } from "@/lib/statement";

export type StatusFilter = "All" | "New" | "Renew" | "Expired";

function isExpired(expiresAt: string | null) {
  if (!expiresAt) return false;
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() < Date.now();
}

function getVehicleSearchText(row: any) {
  const vehicles = Array.isArray(row.vehicle) ? row.vehicle : [];
  return vehicles
    .map(
      (v: {
        make: any;
        model: any;
        plate_no: any;
        sc_no: any;
      }) =>
        `${v.make ?? ""} ${v.model ?? ""} ${v.plate_no ?? ""} ${v.sc_no ?? ""}`
    )
    .join(" ")
    .toLowerCase();
}

export default function useFranchisePage() {
  const [franchises, setFranchises] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("All");

  // ===============================
  // LOAD DATA
  // ===============================
  async function loadFranchises() {
    const data = await getFranchises();
    setFranchises(data ?? []);
  }

  async function loadDrivers() {
    const { data } = await supabase
      .from("drivers")
      .select("*")
      .order("last_name");

    setDrivers(data ?? []);
  }

  useEffect(() => {
    loadDrivers();
    loadFranchises();
  }, []);

  // ===============================
  // FILTER
  // ===============================
  const filteredFranchises = useMemo(() => {
    const lower = searchTerm.toLowerCase();

    return franchises.filter((f) => {
      const searchMatch =
        lower === "" ||
        (f.franchise_no ?? "").toLowerCase().includes(lower) ||
        (f.toda ?? "").toLowerCase().includes(lower) ||
        getVehicleSearchText(f).includes(lower);

      const expired = isExpired(f.expires_at);

      let statusMatch = true;

      if (statusFilter === "Expired") statusMatch = expired;
      else if (statusFilter === "New")
        statusMatch = f.status === "New" && !expired;
      else if (statusFilter === "Renew")
        statusMatch = f.status === "Renew" && !expired;

      return searchMatch && statusMatch;
    });
  }, [franchises, searchTerm, statusFilter]);

  // ===============================
  // ACTIONS (ADDED FIX)
  // ===============================
  function handleEdit(row: any) {
    setSelected(row);
    setOpen(true);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase
      .from("franchises")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Delete failed:", error);
      return;
    }

    await loadFranchises();
  }

  function handleAdd() {
    setSelected(null);
    setOpen(true);
  }

  async function updateStatus(id: string, status: "New" | "Renew") {
    const dbValue = status === "New" ? "N" : "R";

    const { error } = await supabase
      .from("franchises")
      .update({ status: dbValue })
      .eq("id", id);

    if (error) {
      console.error("Status update error:", error);
      return;
    }

    await loadFranchises();
  }

  // ===============================
  // RETURN
  // ===============================
  return {
    drivers,
    selected,
    setSelected,
    open,
    setOpen,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    filteredFranchises,
    loadFranchises,

    // ✅ IMPORTANT (FIXED)
    handleEdit,
    handleDelete,
    handleAdd,
    updateStatus,
  };
}