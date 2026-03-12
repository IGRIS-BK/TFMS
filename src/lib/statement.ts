import type { Database } from "./database.types"
import { supabase } from "./supabase"

export const drivers = async () => {
  const { data, error } = await supabase
    .from("drivers")
    .select(`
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
    `)

  if (error) {
    console.error("SUPABASE FETCH ERROR:", error)
    throw new Error(error.message)
  }

  // Always return array safely
  return data ?? []
}

// PREVENT DUPLICATE & INSERT DRIVER
export const addDriver = async (driver: any) => {
  const { first_name, middle_initial, last_name } = driver

  // Check duplicate
  const { data: existing, error: checkError } = await supabase
    .from("drivers")
    .select("id")
    .eq("first_name", first_name)
    .eq("last_name", last_name)
    .eq("middle_initial", middle_initial || "")

  if (checkError) throw new Error(checkError.message)

  if (existing.length > 0) {
    throw new Error("Driver already exists.")
  }

  // Insert
  const { data, error } = await supabase
    .from("drivers")
    .insert(driver)
    .select()

  if (error) throw new Error(error.message)
  return data
}

// ✅ UPDATE DRIVER (PUT IT HERE)
export const updateDriver = async (id: string, updates: any) => {
  const { error } = await supabase
    .from("drivers")
    .update(updates)
    .eq("id", id)

  if (error) throw new Error(error.message)
}
  

export async function getFranchises() {
  console.log("FUNCTION CALLED ✅");

  const { data, error } = await supabase
    .from("franchises")
    .select(`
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
        ),

        driver_vehicles:driver_vehicles!driver_vehicles_driver_id_fkey (
          id,
          make,
          model,
          motor_no,
          chassis_no,
          plate_no,
          sc_no
        )
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase load error:", error);
    throw error;
  }

  return (data ?? []).map((row: any) => {
    const driver = row.driver ?? null;

    const addressRaw = driver?.driver_addresses;
    const address = Array.isArray(addressRaw) ? addressRaw[0] : addressRaw ?? null;

    const vehiclesRaw = driver?.driver_vehicles;
    const vehicles = Array.isArray(vehiclesRaw) ? vehiclesRaw : [];

    const statusText =
      row.status === "N"
        ? "New"
        : row.status === "R"
          ? "Renew"
          : row.status ?? "-";

    return {
      id: String(row.id),
      driver_id: row.driver_id ?? null,

      franchise_no: row.franchise_no ?? "-",
      toda: row.toda ?? "-",
      status: statusText,

      created_at: row.created_at ?? null,
      expires_at: row.expires_at ?? null,

      unit_no: row.unit_no ?? null,
      unit_count: row.unit_count ?? null,

      last_name: driver?.last_name ?? "-",
      first_name: driver?.first_name ?? "-",
      middle_initial: driver?.middle_initial ?? "-",

      zone: address?.zone ?? "-",
      barangay: address?.barangay ?? "-",
      city: address?.municipal ?? "-",
      province: address?.province ?? "-",

      unit: `Unit ${row.unit_count ?? 1}`,

      vehicle: vehicles.map((v: any) => ({
        id: String(v.id ?? ""),
        make: v.make ?? "-",
        model: v.model ?? "-",
        motor_no: v.motor_no ?? "-",
        chassis_no: v.chassis_no ?? "-",
        plate_no: v.plate_no ?? "-",
        sc_no: v.sc_no ?? "-",
        unit_count: row.unit_count ?? 1,
      })),
    };
  });
}


export type FranchiseWithDriver =
  Database["public"]["Tables"]["franchises"]["Row"] & {
    driver: Database["public"]["Tables"]["drivers"]["Row"] | null;
  };


export const deleteDriver = async (id: string) => {
  const { data, error } = await supabase
    .from("drivers")
    .delete()
    .eq("id", id)

  if (error) {
    console.error("DELETE ERROR:", error)
    throw new Error(error.message)
  }

  return data
}
