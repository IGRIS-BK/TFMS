import type { Database } from "./database.types";
import { supabase } from "./supabase";

export const drivers = async () => {
  const { data, error } = await supabase.from("drivers").select(`
      *,
      driver_addresses:driver_addresses_driver_id_fkey!left (
        zone,
        barangay,
        municipal,
        province
      ),
      driver_applications!left (
        status,
        ownership,
        unit_count,
        date_applied
      ),
      driver_vehicles!left (
        make,
        model,
        motor_no,
        chassis_no,
        plate_no,
        sc_no
      )
    `);

  if (error) {
    console.error("SUPABASE FETCH ERROR:", error);
    throw new Error(error.message);
  }

  return data ?? [];
};

// PREVENT DUPLICATE & INSERT DRIVER
export const addDriver = async (driver: any) => {
  const { first_name, middle_initial, last_name } = driver;

  const { data: existing, error: checkError } = await supabase
    .from("drivers")
    .select("id")
    .eq("first_name", first_name)
    .eq("last_name", last_name)
    .eq("middle_initial", middle_initial || "");

  if (checkError) throw new Error(checkError.message);

  if (existing.length > 0) {
    throw new Error("Driver already exists.");
  }

  const { data, error } = await supabase
    .from("drivers")
    .insert(driver)
    .select();

  if (error) throw new Error(error.message);
  return data;
};

// UPDATE DRIVER
export const updateDriver = async (id: string, updates: any) => {
  const { error } = await supabase.from("drivers").update(updates).eq("id", id);

  if (error) throw new Error(error.message);
};

// ================= GET FRANCHISES =================
export async function getFranchises() {
  console.log("FUNCTION CALLED ✅");

  const { data, error } = await supabase
    .from("franchises")
    .select(
      `
      id,
      driver_id,
      franchise_no,
      unit_no,
      status,
      unit_count,
      toda,
      created_at,
      expires_at,

      driver:drivers!franchises_driver_id_fkey (
        first_name,
        middle_initial,
        last_name,

        driver_addresses:driver_addresses!driver_addresses_driver_id_fkey (
          zone,
          barangay,
          municipal,
          province
        )
      ),

      franchise_vehicles (
        id,
        vehicle_id,
        driver_vehicles!franchise_vehicles_vehicle_id_fkey (
          id,
          make,
          model,
          motor_no,
          chassis_no,
          plate_no,
          sc_no
        )
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase load error:", error);
    throw error;
  }

  const map = new Map<string, any>();

  (data ?? []).forEach((row: any) => {
    const id = String(row.id);

    const driver = row.driver ?? null;

    const addressRaw = driver?.driver_addresses;
    const address = Array.isArray(addressRaw)
      ? addressRaw[0]
      : (addressRaw ?? null);

    const statusText =
      row.status === "N"
        ? "New"
        : row.status === "R"
          ? "Renew"
          : (row.status ?? "-");

    if (!map.has(id)) {
      map.set(id, {
        id,
        driver_id: row.driver_id ?? null,
        franchise_no: row.franchise_no ?? "-",
        toda: row.toda ?? "-",
        status: statusText,
        created_at: row.created_at ?? null,
        expires_at: row.expires_at ?? null,
        unit_no: row.unit_no ?? null,
        last_name: driver?.last_name ?? "-",
        first_name: driver?.first_name ?? "-",
        middle_initial: driver?.middle_initial ?? "-",
        zone: address?.zone ?? "-",
        barangay: address?.barangay ?? "-",
        city: address?.municipal ?? "-",
        province: address?.province ?? "-",
        vehicle: [],
      });
    }

    const franchise = map.get(id);

    const vehiclesRaw = Array.isArray(row.franchise_vehicles)
      ? row.franchise_vehicles
      : [];

    vehiclesRaw.forEach((fv: any) => {
      const v = fv?.driver_vehicles;

      if (v?.id && !franchise.vehicle.find((x: any) => x.id === String(v.id))) {
        franchise.vehicle.push({
          id: String(v.id ?? ""),
          make: v.make ?? "-",
          model: v.model ?? "-",
          motor_no: v.motor_no ?? "-",
          chassis_no: v.chassis_no ?? "-",
          plate_no: v.plate_no ?? "-",
          sc_no: v.sc_no ?? "-",
        });
      }
    });
  });

  return Array.from(map.values()).map((row) => ({
    ...row,
    unit_count: row.vehicle.length,
    unit: `Unit ${row.vehicle.length}`,
    vehicle: row.vehicle.map((v: any) => ({
      ...v,
      unit_count: row.vehicle.length,
    })),
  }));
}

// ================= DASHBOARD STATS =================
export async function getDashboardStats(
  range: "day" | "week" | "month" | "year",
) {
  const now = new Date();
  let fromDate = new Date();

  if (range === "day") {
    fromDate.setDate(now.getDate() - 1);
  } else if (range === "week") {
    fromDate.setDate(now.getDate() - 7);
  } else if (range === "month") {
    fromDate.setMonth(now.getMonth() - 1);
  } else if (range === "year") {
    fromDate.setFullYear(now.getFullYear() - 1);
  }

  const fromISO = fromDate.toISOString();
  const nowISO = now.toISOString();

  const { count: newCount } = await supabase
  .from("franchises")
  .select("*", { count: "exact", head: true })
  .gte("created_at", fromISO)
  .eq("status", "New");

const { count: renewCount } = await supabase
  .from("franchises")
  .select("*", { count: "exact", head: true })
  .gte("created_at", fromISO)
  .eq("status", "Renew");

  const { count: cancelCount } = await supabase
    .from("franchise_cancellations")
    .select("*", { count: "exact", head: true })
    .gte("cancelled_at", fromISO);

  const { count: expiredCount } = await supabase
    .from("franchises")
    .select("*", { count: "exact", head: true })
    .gte("expires_at", fromISO) // within selected range
    .lt("expires_at", nowISO); // already expired

  return {
    new: newCount || 0,
    renew: renewCount || 0,
    cancel: cancelCount || 0,
    expired: expiredCount || 0,
  };
}

export type FranchiseWithDriver =
  Database["public"]["Tables"]["franchises"]["Row"] & {
    driver: Database["public"]["Tables"]["drivers"]["Row"] | null;
  };

export const deleteDriver = async (id: string) => {
  const { data, error } = await supabase.from("drivers").delete().eq("id", id);

  if (error) {
    console.error("DELETE ERROR:", error);
    throw new Error(error.message);
  }

  return data;
};
