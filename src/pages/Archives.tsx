import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import ArchivesTable from "@/components/archives/archivesTable";
import { toast } from "sonner";

export default function Archives() {
  const [archives, setArchives] = useState<any[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function loadArchives() {
    const { data, error } = await supabase
      .from("franchise_cancellations")
      .select("*")
      .order("cancelled_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setArchives(data || []);
  }

  const handleRestore = async (item: any) => {
    if (loadingId) return;

    setLoadingId(item.id);

    try {
      let franchiseId = item.original_franchise_id;

      // 🔥 1. CHECK IF FRANCHISE STILL EXISTS
      const { data: existingFranchise } = await supabase
        .from("franchises")
        .select("id, unit_count")
        .eq("id", item.original_franchise_id)
        .maybeSingle();

      // 👉 CASE 1: FRANCHISE EXISTS → reuse
      if (existingFranchise) {
        franchiseId = existingFranchise.id;

        // 🔥 LINK VEHICLE
        const { error: linkError } = await supabase
          .from("franchise_vehicles")
          .insert({
            franchise_id: franchiseId,
            vehicle_id: item.vehicle_id,
          });

        if (linkError) throw linkError;

        // 🔥 UPDATE UNIT COUNT
        const { error: updateError } = await supabase
          .from("franchises")
          .update({
            unit_count: (existingFranchise.unit_count || 0) + 1,
            unit_no: `Unit ${(existingFranchise.unit_count || 0) + 1}`,
          })
          .eq("id", franchiseId);

        if (updateError) throw updateError;
      }

      // 👉 CASE 2: FRANCHISE WAS DELETED → CREATE NEW
      else {
        // 🔥 1. GET TODA ID FROM NAME
        const { data: todaData, error: todaError } = await supabase
          .from("todas")
          .select("id")
          .eq("name", item.toda)
          .single();

        if (todaError) throw todaError;
        if (!todaData) throw new Error("TODA not found");

        // 🔥 2. CREATE FRANCHISE WITH UUID
        const { data: newFranchise, error: createError } = await supabase
          .from("franchises")
          .insert({
            driver_id: item.driver_id,
            franchise_no: item.franchise_no,
            toda: todaData.id, // ✅ FIXED
            status: item.status,
            unit_no: "Unit 1",
            unit_count: 1,
            created_at: item.created_at,
            expires_at: item.expires_at,
          })
          .select()
          .single();

        if (createError) throw createError;

        franchiseId = newFranchise.id;

        // 🔥 3. LINK VEHICLE
        const { error: linkError } = await supabase
          .from("franchise_vehicles")
          .insert({
            franchise_id: franchiseId,
            vehicle_id: item.vehicle_id,
          });

        if (linkError) throw linkError;
      }

      // 🔥 3. REMOVE FROM ARCHIVE
      const { error: deleteError } = await supabase
        .from("franchise_cancellations")
        .delete()
        .eq("id", item.id);

      if (deleteError) throw deleteError;

      // ✅ UPDATE UI
      setArchives((prev) => prev.filter((a) => a.id !== item.id));

      toast.success("Vehicle restored successfully ✅");
    } catch (err) {
      console.error(err);
      toast.error("Failed to restore ❌");
    } finally {
      setLoadingId(null);
    }
  };

  // ❌ DELETE PERMANENT
  const handleDelete = async (id: string) => {
    if (loadingId) return;

    setLoadingId(id);

    try {
      const { error } = await supabase
        .from("franchise_cancellations")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setArchives((prev) => prev.filter((a) => a.id !== id));

      toast.success("Archive deleted permanently 🗑");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete ❌");
    } finally {
      setLoadingId(null);
    }
  };

  useEffect(() => {
    loadArchives();
  }, []);

  return (
    <div className="p-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
            Cancelled Franchises
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View, restore, or permanently remove cancelled franchise records
          </p>
        </div>
      </div>

      {/* TABLE WRAPPER */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <ArchivesTable
          archives={archives}
          onDelete={handleDelete}
          onRestore={handleRestore}
          loadingId={loadingId}
        />
      </div>
    </div>
  );
}
