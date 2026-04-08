import ArchivesTable from "@/components/archives/archivesTable";
import useArchives from "@/hooks/useArchives";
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
  const t = useArchives();

  return (
    <div className="p-6 bg-gray-50 min-h-screen">

      {/* HEADER */}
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

      {/* SEARCH */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search..."
          value={t.search}
          onChange={(e) => t.setSearch(e.target.value)}
          className="w-80 h-10 px-4 border rounded-lg text-sm"
        />
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <ArchivesTable
          archives={t.paginatedArchives}
          onDelete={t.handleDelete}
          onRestore={t.handleRestore}
          loadingId={t.loadingId}
        />

        {/* PAGINATION */}
        {t.filteredArchives.length > t.itemsPerPage && (
          <div className="flex justify-between items-center px-6 py-4 border-t bg-gray-50">

            <p className="text-sm text-gray-500">
              Showing {t.indexOfFirstItem + 1}–
              {Math.min(t.indexOfLastItem, t.filteredArchives.length)} of{" "}
              {t.filteredArchives.length}
            </p>

            <Pagination>
              <PaginationContent>

                <PaginationItem>
                  <PaginationPrevious
                    onClick={() =>
                      t.setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                  />
                </PaginationItem>

                {t.getPageNumbers().map((page, i) => (
                  <PaginationItem key={i}>
                    {page === "..." ? (
                      <span className="px-2 text-gray-400">...</span>
                    ) : (
                      <PaginationLink
                        isActive={t.currentPage === page}
                        onClick={() => {
                          if (typeof page === "number") {
                            t.setCurrentPage(page);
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
                      t.setCurrentPage((prev) =>
                        Math.min(prev + 1, t.totalPages)
                      )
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