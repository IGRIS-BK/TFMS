import supabase from "./supabase"

export const drivers = async () => {
  const { data, error } = await supabase
    .from("drivers")
    .select(`
      id,
      no,
      first_name,
      middle_initial,
      last_name,
      occupation,

      driver_addresses!left (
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
