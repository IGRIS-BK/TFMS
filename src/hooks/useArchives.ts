import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function useArchives() {
  const [archives, setArchives] = useState<any[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [dateFilter, setDateFilter] = useState("all");
  const [sort, setSort] = useState("desc");

  const itemsPerPage = 7;

  // ===============================
  // LOAD DATA
  // ===============================
  async function loadArchives() {
    try {
      const { data, error } = await supabase
        .from("franchise_cancellations")
        .select("*");

      if (error) throw error;

      setArchives(data || []);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load archives");
    }
  }

  useEffect(() => {
    loadArchives();
  }, []);

  // ===============================
  // RESTORE
  // ===============================
  const handleRestore = async (item: any) => {
    if (loadingId) return;
    setLoadingId(item.id);

    try {
      let franchiseId = item.original_franchise_id;

      const { data: existingFranchise } = await supabase
        .from("franchises")
        .select("id, unit_count")
        .eq("id", item.original_franchise_id)
        .maybeSingle();

      if (existingFranchise) {
        franchiseId = existingFranchise.id;

        await supabase.from("franchise_vehicles").insert({
          franchise_id: franchiseId,
          vehicle_id: item.vehicle_id,
        });

        await supabase
          .from("franchises")
          .update({
            unit_count: (existingFranchise.unit_count || 0) + 1,
            unit_no: `Unit ${(existingFranchise.unit_count || 0) + 1}`,
          })
          .eq("id", franchiseId);
      } else {
        const { data: todaData } = await supabase
          .from("todas")
          .select("id")
          .ilike("name", `%${item.toda?.trim() || ""}%`)
          .maybeSingle();

        if (!todaData) {
          throw new Error(`TODA "${item.toda}" not found`);
        }

        const { data: newFranchise, error } = await supabase
          .from("franchises")
          .insert({
            driver_id: item.driver_id,
            franchise_no: item.franchise_no,
            toda: todaData.id,
            status: item.status,
            unit_no: "Unit 1",
            unit_count: 1,
            created_at: item.created_at,
            expires_at: item.expires_at,
          })
          .select()
          .single();

        if (error || !newFranchise) throw error;

        franchiseId = newFranchise.id;

        await supabase.from("franchise_vehicles").insert({
          franchise_id: franchiseId,
          vehicle_id: item.vehicle_id,
        });
      }

      await supabase
        .from("franchise_cancellations")
        .delete()
        .eq("id", item.id);

      setArchives((prev) => prev.filter((a) => a.id !== item.id));

      toast.success("Vehicle restored successfully ✅");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Restore failed ❌");
    } finally {
      setLoadingId(null);
    }
  };

  // ===============================
  // DELETE
  // ===============================
  const handleDelete = async (id: string) => {
    if (loadingId) return;
    setLoadingId(id);

    try {
      await supabase
        .from("franchise_cancellations")
        .delete()
        .eq("id", id);

      setArchives((prev) => prev.filter((a) => a.id !== id));

      toast.success("Archive deleted permanently 🗑");
    } catch {
      toast.error("Failed to delete ❌");
    } finally {
      setLoadingId(null);
    }
  };

  // ===============================
  // FILTER + SORT
  // ===============================
  const filteredArchives = useMemo(() => {
    let result = [...archives];

    const term = search.toLowerCase();

    if (term) {
      result = result.filter((item) => {
        const text = `
          ${item.franchise_no ?? ""}
          ${item.driver_name ?? ""}
          ${item.toda ?? ""}
          ${item.plate_no ?? ""}
          ${item.motor_no ?? ""}
        `.toLowerCase();

        return text.includes(term);
      });
    }

    // 📅 DATE FILTER
    const now = new Date();

    if (dateFilter !== "all") {
      result = result.filter((item) => {
        const date = new Date(item.cancelled_at);

        if (dateFilter === "today") {
          return date.toDateString() === now.toDateString();
        }

        if (dateFilter === "week") {
          const weekAgo = new Date();
          weekAgo.setDate(now.getDate() - 7);
          return date >= weekAgo;
        }

        if (dateFilter === "month") {
          return (
            date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear()
          );
        }

        return true;
      });
    }

    // 🔄 SORT
    result.sort((a, b) => {
      if (sort === "asc") {
        return new Date(a.cancelled_at).getTime() - new Date(b.cancelled_at).getTime();
      }
      return new Date(b.cancelled_at).getTime() - new Date(a.cancelled_at).getTime();
    });

    return result;
  }, [archives, search, dateFilter, sort]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, dateFilter, sort]);

  // ===============================
  // PAGINATION
  // ===============================
  const totalPages = Math.max(
    1,
    Math.ceil(filteredArchives.length / itemsPerPage)
  );

  const safePage = Math.min(currentPage, totalPages);

  const indexOfLastItem = safePage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const paginatedArchives = filteredArchives.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (safePage <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }

    if (safePage >= totalPages - 3) {
      return [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      "...",
      safePage - 1,
      safePage,
      safePage + 1,
      "...",
      totalPages,
    ];
  };

  return {
    search,
    setSearch,
    paginatedArchives,
    filteredArchives,
    handleDelete,
    handleRestore,
    loadingId,
    currentPage: safePage,
    setCurrentPage,
    totalPages,
    indexOfFirstItem,
    indexOfLastItem,
    getPageNumbers,
    itemsPerPage,

    // 🔥 NEW (for filters)
    dateFilter,
    setDateFilter,
    sort,
    setSort,

    // 🔥 refresh button
    refresh: loadArchives,
  };
}