import ArchivesTable from "@/components/archives/archivesTable";
import useArchives from "@/hooks/useArchives";
import { XCircle, Search, RefreshCw, Clock } from "lucide-react";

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
      {/* HEADER + TOOLBAR */}
      <div className="mb-6">
        {/* TOP */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-100 rounded-xl">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Cancelled Franchises
              </h1>

              <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                <span>Archive of inactive / revoked franchises</span>

                <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs font-medium">
                  {t.filteredArchives.length} records
                </span>
              </div>
            </div>
          </div>

          {/* REFRESH */}
          <button
            onClick={t.refresh}
            disabled={t.refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-full border bg-white hover:bg-gray-50 text-sm shadow-sm disabled:opacity-60 transition"
          >
            <RefreshCw
              className={`w-4 h-4 ${t.refreshing ? "animate-spin" : ""}`}
            />
            {t.refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* SEARCH + FILTER BAR */}
        <div className="bg-gray-100 p-4 rounded-2xl flex flex-col md:flex-row gap-3 items-center">
          {/* SEARCH */}
          <div className="relative w-full md:w-[350px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

            <input
              type="text"
              placeholder="Search by franchise #, driver, or plate..."
              value={t.search}
              onChange={(e) => t.setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-full border bg-white text-sm outline-none focus:ring-2 focus:ring-red-400"
            />
          </div>

          {/* FILTERS */}
          <div className="flex gap-2 ml-auto">
            <select
              value={t.dateFilter}
              onChange={(e) => t.setDateFilter(e.target.value)}
              className="px-3 py-2 rounded-full border bg-white text-sm"
            >
              <option value="all">All dates</option>
              <option value="today">Today</option>
              <option value="week">This week</option>
              <option value="month">This month</option>
            </select>

            <select
              value={t.sort}
              onChange={(e) => t.setSort(e.target.value)}
              className="px-3 py-2 rounded-full border bg-white text-sm"
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <ArchivesTable
          archives={t.paginatedArchives}
          onDelete={t.handleDelete}
          onRestore={t.handleRestore}
          loadingId={t.loadingId}
        />

        {/* EMPTY */}
        {t.filteredArchives.length === 0 && (
          <div className="p-6 text-center text-gray-400 text-sm">
            No cancelled franchises found
          </div>
        )}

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
                    className={
                      t.currentPage === 1
                        ? "pointer-events-none opacity-50"
                        : ""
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
                        onClick={() =>
                          typeof page === "number" && t.setCurrentPage(page)
                        }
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
                        Math.min(prev + 1, t.totalPages),
                      )
                    }
                    className={
                      t.currentPage === t.totalPages
                        ? "pointer-events-none opacity-50"
                        : ""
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
