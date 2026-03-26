import { supabase } from "../lib/supabase";
import type { FranchiseWithExpiry } from "../types/franchise";

export async function fetchDriverVehicles(driverId: string) {
  const { data, error } = await supabase
    .from("driver_vehicles")
    .select("id, make, model, plate_no")
    .eq("driver_id", driverId);

  if (error) throw error;
  return data || [];
}

type SaveFranchiseParams = {
  data?: FranchiseWithExpiry | null;
  form: {
    franchise_no: string;
    toda_id: string | null
    status: string;
    driver_id: string;
    vehicle_ids: string[];
    unit_no: string | null;
    unit_count: number | null;
    created_at: string;
  };
};

export async function saveFranchise({ data, form }: SaveFranchiseParams) {
  if (!data) {
    const createdAt = form.created_at ? new Date(form.created_at) : new Date();

    const expiresAt = new Date(createdAt);
    expiresAt.setFullYear(expiresAt.getFullYear() + 3);

    const insertData: any = {
      franchise_no: form.franchise_no.trim(),
      toda: form.toda_id ? form.toda_id.trim() : null,
      status: form.status,
      driver_id: form.driver_id,
      unit_no: form.unit_no ?? "Unit 1",
      unit_count: form.unit_count ?? 1,
      expires_at: expiresAt.toISOString(),
    };

    // Only set created_at manually if user entered a date.
    // Otherwise Supabase/default timestamp can handle it.
    if (form.created_at) {
      insertData.created_at = createdAt.toISOString();
    }

    const { data: inserted, error } = await supabase
      .from("franchises")
      .insert(insertData)
      .select()
      .single();

    if (error) throw error;

    // 🔥 LINK VEHICLES TO FRANCHISE
    if (form.vehicle_ids && form.vehicle_ids.length > 0) {
      const { error: linkError } = await supabase
        .from("franchise_vehicles")
        .insert(
          form.vehicle_ids.map((vid) => ({
            franchise_id: inserted.id,
            vehicle_id: vid,
          })),
        );

      if (linkError) throw linkError;
    }

    return inserted;
  }

  const updateData: any = {
    franchise_no: form.franchise_no.trim(),
    toda: form.toda_id ? form.toda_id.trim() : null,
    status: form.status,
    driver_id: form.driver_id,
    unit_no: form.unit_no ?? data.unit_no,
    unit_count: form.unit_count ?? data.unit_count,
  };

  if (form.created_at) {
    updateData.created_at = new Date(form.created_at).toISOString();
  }

  const now = new Date();
  const currentExpiry = data.expires_at ? new Date(data.expires_at) : null;
  const isExpired = currentExpiry ? currentExpiry < now : false;

  if (form.status === "Renew" || isExpired) {
    const renewalBaseDate = form.created_at ? new Date(form.created_at) : now;

    updateData.created_at = renewalBaseDate.toISOString();

    const newExpires = new Date(renewalBaseDate);
    newExpires.setFullYear(newExpires.getFullYear() + 3);
    updateData.expires_at = newExpires.toISOString();
  }

  const { data: updated, error } = await supabase
    .from("franchises")
    .update(updateData)
    .eq("id", data.id)
    .select()
    .single();

  if (error) throw error;
  return updated;
}
