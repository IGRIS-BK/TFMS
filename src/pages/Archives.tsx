import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import ArchivesTable from "@/components/archives/archivesTable";
import { toast } from "sonner";
import { XCircle } from "lucide-react";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export default function Archives() {
  const [archives, setArchives] = useState<any[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  async function loadArchives() {
    const { data } = await supabase
      .from("franchise_cancellations")
      .select("*")
      .order("cancelled_at", { ascending: false });

    setArchives(data || []);
  }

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
          .ilike("name", `%${item.toda?.trim()}%`)
          .maybeSingle();

        if (!todaData) throw new Error(`TODA "${item.toda}" not found`);

        const { data: newFranchise } = await supabase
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

        franchiseId = newFranchise.id;

        await supabase.from("franchise_vehicles").insert({
          franchise_id: franchiseId,
          vehicle_id: item.vehicle_id,
        });
      }

      await supabase.from("franchise_cancellations").delete().eq("id", item.id);

      setArchives((prev) => prev.filter((a) => a.id !== item.id));

      toast.success("Vehicle restored successfully ✅");
    } catch (err: any) {
      toast.error(err.message || "Restore failed ❌");
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (loadingId) return;
    setLoadingId(id);

    try {
      await supabase.from("franchise_cancellations").delete().eq("id", id);
      setArchives((prev) => prev.filter((a) => a.id !== id));
      toast.success("Archive deleted permanently 🗑");
    } catch {
      toast.error("Failed to delete ❌");
    } finally {
      setLoadingId(null);
    }
  };

  useEffect(() => {
    loadArchives();
  }, []);

  const filteredArchives = archives.filter((item) => {
    const text = `
      ${item.franchise_no ?? ""}
      ${item.driver_name ?? ""}
      ${item.toda ?? ""}
      ${item.plate_no ?? ""}
      ${item.motor_no ?? ""}
    `.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const paginatedArchives = filteredArchives.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );

  const totalPages = Math.ceil(filteredArchives.length / itemsPerPage);

  // ✅ FIXED FUNCTION (NOW USED)
  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }

    if (currentPage >= totalPages - 3) {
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
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-8 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-100 rounded-xl">
            <XCircle className="w-6 h-6 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Cancelled Franchises
          </h1>
        </div>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-80 h-10 px-4 border rounded-lg text-sm"
        />
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <ArchivesTable
          archives={paginatedArchives}
          onDelete={handleDelete}
          onRestore={handleRestore}
          loadingId={loadingId}
        />

        {filteredArchives.length > itemsPerPage && (
          <div className="flex justify-between items-center px-6 py-4 border-t bg-gray-50">
            <p className="text-sm text-gray-500">
              Showing {indexOfFirstItem + 1}–
              {Math.min(indexOfLastItem, filteredArchives.length)} of{" "}
              {filteredArchives.length}
            </p>

            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                  />
                </PaginationItem>

                {getPageNumbers().map((page, i) => (
                  <PaginationItem key={i}>
                    {page === "..." ? (
                      <span className="px-2 text-gray-400">...</span>
                    ) : (
                      <PaginationLink
                        isActive={currentPage === page}
                        onClick={() => {
                          if (typeof page === "number") {
                            setCurrentPage(page);
                          }
                        }}
                      >
                        {page}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationNext
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>
    </div>
  );
}
