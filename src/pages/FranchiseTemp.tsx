"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import FranchiseTable, {
  type FranchiseRow as TableFranchiseRow,
} from "../components/franchise/FranchiseTable";
import FranchiseFormModal from "../components/franchise/AddFranchisemodal";
import type { Tables } from "@/lib/database.types";
import type { FranchiseWithExpiry } from "../types/franchise";
import { Button } from "@/components/ui/button";
import { getFranchises } from "../lib/statement";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/* ================= TYPES ================= */
type DriverDB = Tables<"drivers">;
type StatusFilter = "All" | "New" | "Renew" | "Expired";

/* ================= HELPERS ================= */
function isExpired(expiresAt: string | null) {
  if (!expiresAt) return false;

  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return false;

  return date.getTime() < Date.now();
}

function getVehicleSearchText(row: TableFranchiseRow) {
  const vehicles = Array.isArray(row.vehicle) ? row.vehicle : [];

  return vehicles
    .map(
      (v) =>
        `${v.make ?? ""} ${v.model ?? ""} ${v.plate_no ?? ""} ${v.sc_no ?? ""}`,
    )
    .join(" ")
    .toLowerCase();
}

/* ================= COMPONENT ================= */
export default function Franchise() {
  const [franchises, setFranchises] = useState<TableFranchiseRow[]>([]);
  const [drivers, setDrivers] = useState<DriverDB[]>([]);
  const [selected, setSelected] = useState<FranchiseWithExpiry | null>(null);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  /* ================= STATUS UPDATE ================= */
  const updateStatus = async (id: string, status: "New" | "Renew") => {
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
  };

  /* ================= LOAD FRANCHISES ================= */
  async function loadFranchises() {
    try {
      const data = await getFranchises();
      setFranchises((data ?? []) as TableFranchiseRow[]);
    } catch (error) {
      console.error("Load franchise error:", error);
    }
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

  /* ================= SEARCH + STATUS FILTER ================= */
  const filteredFranchises = useMemo(() => {
    if (!franchises.length) return [];

    const lowerSearch = searchTerm.trim().toLowerCase();

    return franchises.filter((franchise) => {
      const franchiseNo = (franchise.franchise_no ?? "").toLowerCase();
      const toda = (franchise.toda ?? "").toLowerCase();
      const status = (franchise.status ?? "").toLowerCase();
      const driverName =
        `${franchise.first_name ?? ""} ${franchise.middle_initial ?? ""} ${franchise.last_name ?? ""}`.toLowerCase();

      const address =
        `${franchise.zone ?? ""} ${franchise.barangay ?? ""} ${franchise.city ?? ""} ${franchise.province ?? ""}`.toLowerCase();

      const vehicleText = getVehicleSearchText(franchise);

      const searchMatch =
        lowerSearch === "" ||
        franchiseNo.includes(lowerSearch) ||
        toda.includes(lowerSearch) ||
        status.includes(lowerSearch) ||
        driverName.includes(lowerSearch) ||
        address.includes(lowerSearch) ||
        vehicleText.includes(lowerSearch);

      const expired = isExpired(franchise.expires_at);

      let statusMatch = true;

      if (statusFilter === "Expired") {
        statusMatch = expired;
      } else if (statusFilter === "New") {
        statusMatch = franchise.status === "New" && !expired;
      } else if (statusFilter === "Renew") {
        statusMatch = franchise.status === "Renew" && !expired;
      }

      return searchMatch && statusMatch;
    });
  }, [franchises, searchTerm, statusFilter]);

  /* ================= EDIT ================= */
  function handleEdit(row: TableFranchiseRow) {
    setSelected({
      id: row.id,
      franchise_no: row.franchise_no ?? "",
      status: row.status ?? "",
      toda: row.toda ?? "",
      driver_id: row.driver_id ?? null,
      unit_no: row.unit_no ?? null,

      // ✅ FIXED HERE
      unit_count: Array.isArray(row.vehicle) ? row.vehicle.length : 0,

      created_at: row.created_at ?? null,
      expires_at: row.expires_at ?? null,
      vehicle: Array.isArray(row.vehicle) ? row.vehicle : [],
    });

    setOpen(true);
  }

  /* ================= DELETE ================= */
  async function handleDelete(id: string) {
    const { error } = await supabase.from("franchises").delete().eq("id", id);

    if (error) {
      console.error("Delete failed:", error);
      alert("Delete failed");
      return;
    }

    await loadFranchises();
  }

  /* ================= ADD NEW ================= */
  function handleAdd() {
    setSelected(null);
    setOpen(true);
  }

  /* ================= UI ================= */
  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold">Franchise Directory</h1>
          <p className="text-gray-500">
            View and manage all registered franchises.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white shadow-lg rounded-lg px-6 py-3"
        >
          Add Franchise
        </button>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            🔍
          </span>

          <input
            type="text"
            placeholder="Search franchise..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-full border border-gray-300 bg-white py-2.5 pl-10 pr-4 shadow-sm transition-all duration-200 focus:border-black focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="text-black">
              {statusFilter === "All" ? "Status" : statusFilter}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-32">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Status Filter</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter(value as StatusFilter)
                }
              >
                <DropdownMenuRadioItem value="All">All</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="New">New</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Renew">
                  Renew
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Expired">
                  Expired
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <FranchiseTable
        franchises={filteredFranchises}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStatusChange={updateStatus}
        fetchFranchises={loadFranchises}
      />

      {open && (
        <FranchiseFormModal
          data={selected}
          drivers={drivers}
          onClose={() => setOpen(false)}
          reloadFranchises={loadFranchises}
        />
      )}
    </div>
  );
}
