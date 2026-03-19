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

  // ✅ RESTORE (CORRECT RELATIONAL FIX)
  const handleRestore = async (item: any) => {
    if (loadingId) return;

    setLoadingId(item.id);

    try {
      // 🔥 1. RE-LINK VEHICLE TO FRANCHISE
      const { error: linkError } = await supabase
        .from("franchise_vehicles")
        .insert([
          {
            franchise_id: item.original_franchise_id,
            vehicle_id: item.vehicle_id,
          },
        ]);

      if (linkError) throw linkError;

      // 🔥 2. UPDATE UNIT COUNT
      const { data: franchise } = await supabase
        .from("franchises")
        .select("unit_count")
        .eq("id", item.original_franchise_id)
        .single();

      if (franchise) {
        await supabase
          .from("franchises")
          .update({
            unit_count: (franchise.unit_count || 0) + 1,
          })
          .eq("id", item.original_franchise_id);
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
      <h1 className="text-2xl font-bold mb-4">
        Archived Franchises
      </h1>

      <ArchivesTable
        archives={archives}
        onDelete={handleDelete}
        onRestore={handleRestore}
        loadingId={loadingId}
      />
    </div>
  );
}