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
        sc_no,
        date_applied
      ),
      driver_vehicles!left (
        make,
        model,
        motor_no,
        chassis_no,
        plate_no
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
    franchise_no,
    status,
    unit_count,
    created_at,
    expires_at,
    drivers:drivers!franchises_driver_id_fkey (
      first_name,
      last_name,
      middle_initial,
      driver_addresses:driver_addresses!driver_addresses_driver_id_fkey (
        zone,
        barangay,
        municipal,
        province
      ),
      driver_vehicles (
        id,
        make,
        model,
        motor_no,
        chassis_no,
        plate_no
      )
    )
  `);

  if (error) throw error;

  console.log("RAW DATA:");
  console.log(JSON.stringify(data, null, 2));

  return data.map((row) => ({
    id: row.id,
    franchise_no: row.franchise_no,
    status: row.status,
    unit_count: row.unit_count,

    first_name: row.drivers?.[0]?.first_name ?? "-",
    last_name: row.drivers?.[0]?.last_name ?? "-",
    middle_initial: row.drivers?.[0]?.middle_initial ?? "-",

    zone: row.drivers?.[0]?.driver_addresses?.[0]?.zone ?? "-",
    barangay: row.drivers?.[0]?.driver_addresses?.[0]?.barangay ?? "-",
    city_province:
      row.drivers?.[0]?.driver_addresses?.[0]?.municipal &&
      row.drivers?.[0]?.driver_addresses?.[0]?.province
        ? `${row.drivers[0].driver_addresses[0].municipal}, ${row.drivers[0].driver_addresses[0].province}`
        : "-",

    make: row.drivers?.[0]?.driver_vehicles?.[0]?.make ?? "-",
    model: row.drivers?.[0]?.driver_vehicles?.[0]?.model ?? "-",
    motor_no: row.drivers?.[0]?.driver_vehicles?.[0]?.motor_no ?? "-",
    chassis_no: row.drivers?.[0]?.driver_vehicles?.[0]?.chassis_no ?? "-",
    plate_no: row.drivers?.[0]?.driver_vehicles?.[0]?.plate_no ?? "-",
  }));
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
