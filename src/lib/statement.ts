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
      toda:todas!franchises_toda_id_fkey (
  id,
  name
),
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
        sc_no:
        row.franchise_vehicles
          ?.find((fv: any) => fv.driver_vehicles?.sc_no)
          ?.driver_vehicles?.sc_no ?? "-",
        toda: row.toda?.name ?? "-",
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
          sc_no: v?.sc_no ?? "-",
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
  range: "all" | "day" | "week" | "month" | "year",
) {
  const now = new Date();
  let fromDate: Date | null = new Date();

  // ✅ HANDLE RANGE
  if (range === "day") {
    fromDate.setDate(now.getDate() - 1);
  } else if (range === "week") {
    fromDate.setDate(now.getDate() - 7);
  } else if (range === "month") {
    fromDate.setMonth(now.getMonth() - 1);
  } else if (range === "year") {
    fromDate.setFullYear(now.getFullYear() - 1);
  } else {
    fromDate = null; // ✅ "all"
  }

  const fromISO = fromDate ? fromDate.toISOString() : null;
  const nowISO = now.toISOString();

  // ================= NEW =================
  let newQuery = supabase
    .from("franchises")
    .select("*", { count: "exact", head: true })
    .eq("status", "New");

  if (fromISO) {
    newQuery = newQuery.gte("created_at", fromISO);
  }

  const { count: newCount } = await newQuery;

  // ================= RENEW =================
  let renewQuery = supabase
    .from("franchises")
    .select("*", { count: "exact", head: true })
    .eq("status", "Renew");

  if (fromISO) {
    renewQuery = renewQuery.gte("created_at", fromISO);
  }

  const { count: renewCount } = await renewQuery;

  // ================= CANCEL =================
  let cancelQuery = supabase
    .from("franchise_cancellations")
    .select("*", { count: "exact", head: true });

  if (fromISO) {
    cancelQuery = cancelQuery.gte("cancelled_at", fromISO);
  }

  const { count: cancelCount } = await cancelQuery;

  // ================= EXPIRED =================
  let expiredQuery = supabase
    .from("franchises")
    .select("*", { count: "exact", head: true })
    .lt("expires_at", nowISO);

  if (fromISO) {
    expiredQuery = expiredQuery.gte("expires_at", fromISO);
  }

  const { count: expiredCount } = await expiredQuery;

  // ================= TOTAL =================
  let totalQuery = supabase
    .from("franchises")
    .select("*", { count: "exact", head: true });

  if (fromISO) {
    totalQuery = totalQuery.gte("created_at", fromISO);
  }

  const { count: totalCount } = await totalQuery;

  return {
    new: newCount ?? 0,
    renew: renewCount ?? 0,
    cancel: cancelCount ?? 0,
    expired: expiredCount ?? 0,
    total: totalCount ?? 0,
  };
}

// ================= DELETE DRIVER =================
export async function deleteDriver(id: string) {
  const { data, error } = await supabase.from("drivers").delete().eq("id", id);

  if (error) {
    console.error("DELETE ERROR:", error);
    throw new Error(error.message);
  }

  return data;
}

type Vehicle = {
  id: string;
  plate_no?: string | null;
  motor_no?: string | null;
};

type CancelParams = {
  franchise: any;
  selectedVehicles: Vehicle[];
};

export async function cancelFranchiseVehicles({
  franchise,
  selectedVehicles,
}: CancelParams) {
  if (selectedVehicles.length === 0) {
    throw new Error("No vehicles selected");
  }

  if (!franchise.driver_id) {
    throw new Error("Missing driver ID");
  }

  const driverName = `${franchise.first_name ?? ""} ${
    franchise.middle_initial ?? ""
  } ${franchise.last_name ?? ""}`
    .replace(/\s+/g, " ")
    .trim();

  // 🔥 PREVENT DUPLICATE CANCEL
  const { data: existing, error: checkError } = await supabase
    .from("franchise_cancellations")
    .select("vehicle_id")
    .in(
      "vehicle_id",
      selectedVehicles.map((v) => v.id),
    );

  if (checkError) throw checkError;

  if (existing && existing.length > 0) {
    throw new Error("Some selected vehicles are already cancelled");
  }

  // ✅ INSERT ARCHIVE
  const { error: insertError } = await supabase
    .from("franchise_cancellations")
    .insert(
      selectedVehicles.map((v) => ({
        original_franchise_id: franchise.id,
        driver_id: franchise.driver_id,
        driver_name: driverName,
        franchise_no: franchise.franchise_no ?? "",
        toda: franchise.toda ?? "",
        vehicle_id: v.id,
        plate_no: v.plate_no,
        motor_no: v.motor_no,
        unit_no: franchise.unit_no ?? "",
        unit_count: 1,
        status: franchise.status ?? "",
        created_at: franchise.created_at ?? null,
        expires_at: franchise.expires_at ?? null,
        cancelled_at: new Date().toISOString(),
      })),
    );

  if (insertError) throw insertError;

  // 🔥 REMOVE VEHICLES
  for (const v of selectedVehicles) {
    const { error } = await supabase
      .from("franchise_vehicles")
      .delete()
      .eq("vehicle_id", v.id)
      .eq("franchise_id", franchise.id);

    if (error) throw error;
  }

  // 🔥 BUSINESS LOGIC
  const totalVehicles = franchise.vehicle?.length || 0;
  const remainingUnits = totalVehicles - selectedVehicles.length;

  if (totalVehicles === 1 || remainingUnits <= 0) {
    const { error } = await supabase
      .from("franchises")
      .delete()
      .eq("id", franchise.id);

    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("franchises")
      .update({
        unit_count: remainingUnits,
        unit_no: `Unit ${remainingUnits}`,
      })
      .eq("id", franchise.id);

    if (error) throw error;
  }

  return true;
}

export async function getTodaEditData(todaId: string) {
  const { data: toda, error: todaError } = await supabase
    .from("todas")
    .select("*")
    .eq("id", todaId)
    .single();

  if (todaError) throw todaError;

  const { data: driverData, error: driverError } = await supabase.from(
    "drivers",
  ).select(`
      id,
      first_name,
      last_name,
      franchises (
        id,
        franchise_no,
        toda,
        toda_members (
          toda_id,
          todas (
            id,
            name
          )
        )
      )
    `);

  if (driverError) throw driverError;

  const allDrivers =
    driverData?.map((d: any) => {
      const franchise = d.franchises?.[0];
      const membership = franchise?.toda_members?.[0];

      return {
        id: d.id,
        first_name: d.first_name,
        last_name: d.last_name,
        franchise_no: franchise?.franchise_no || "-",
        franchise_id: franchise?.id,
        assignedToda: franchise?.toda || membership?.toda_id || null,
      };
    }) || [];

  const filteredDrivers = allDrivers.filter(
    (d: any) => !d.assignedToda || d.assignedToda === todaId,
  );

  const eligiblePresidents = Array.from(
    new Map(
      allDrivers
        .filter((d: any) => d.franchise_id && d.franchise_no !== "-")
        .map((d: any) => [`${d.first_name} ${d.last_name}`.toLowerCase(), d]),
    ).values(),
  );

  const { data: members, error: memberError } = await supabase
    .from("toda_members")
    .select("driver_id")
    .eq("toda_id", todaId);

  if (memberError) throw memberError;

  const selectedDrivers = members?.map((m) => m.driver_id) || [];

  return {
    toda,
    drivers: filteredDrivers,
    selectedDrivers,
    eligiblePresidents,
  };
}
