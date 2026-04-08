import { useState, useMemo } from "react";
import { Search, Plus } from "lucide-react";
import DriversTable from "../components/drivers/DriversTable";
import AddDriverModal from "../components/drivers/AddDriverModal";
import { useQuery } from "@tanstack/react-query";
import { drivers as driverslist } from "@/lib/statement";
import ViewDriverModal from "@/components/drivers/ViewDriverModal";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export default function Drivers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<any | null>(null);
  const [viewDriver, setViewDriver] = useState<any | null>(null);

  const [page, setPage] = useState(1);
  const pageSize = 20;

  const {
    data: drivers = [],
    isFetching,
    error,
  } = useQuery({
    queryKey: ["drivers"],
    queryFn: driverslist,
  });

  function handleView(driver: any) {
    setViewDriver(driver);
  }

  const filteredDrivers = useMemo(() => {
    if (!drivers?.length) return [];

    return drivers.filter((driver: any) => {
      const fullName =
        `${driver.first_name || ""} ${driver.last_name || ""}`.toLowerCase();
      const license = (driver.license_no || "").toLowerCase();

      return (
        fullName.includes(searchTerm.toLowerCase()) ||
        license.includes(searchTerm.toLowerCase())
      );
    });
  }, [drivers, searchTerm]);

  const totalPages = Math.ceil(filteredDrivers.length / pageSize);

  const paginatedDrivers = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredDrivers.slice(start, start + pageSize);
  }, [filteredDrivers, page]);

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10 space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Operators Directory
          </h1>
          <p className="text-gray-500 mt-1">
            View and manage all registered tricycle Operators.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingDriver(null);
            setOpen(true);
          }}
          className="bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white shadow-lg rounded-lg px-6 py-3"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New Operator
        </Button>
      </div>

      {/* SEARCH */}
      <div className="relative max-w-lg w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />

        <Input
          className="pl-10 pr-4 h-11 w-full rounded-full border border-gray-300 
               bg-white shadow-sm 
               placeholder-gray-400 
               focus:outline-none focus:ring-2 focus:ring-black focus:border-black
               transition-all duration-200 hover:shadow-md"
          placeholder="Search by name or license number..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(1); // reset page when searching
          }}
        />
      </div>

      {/* ERROR */}
      {error && (
        <div className="text-center py-20 text-red-500">
          Failed to load drivers.
        </div>
      )}

      {/* LOADING / TABLE */}
      {isFetching ? (
        <div className="text-center py-20 text-gray-500">
          Loading drivers...
        </div>
      ) : filteredDrivers.length === 0 ? (
        <div className="text-center py-20 text-gray-400">No drivers found.</div>
      ) : (
        <>
          <div className="bg-white rounded-xl border p-4 shadow-sm">
            <DriversTable
              drivers={paginatedDrivers}
              onView={handleView}
              startIndex={(page - 1) * pageSize}
            />
          </div>

          {/* PAGINATION (now here) */}
          <div className="flex justify-center mt-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (page > 1) setPage(page - 1);
                    }}
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNumber) => (
                    <PaginationItem key={pageNumber}>
                      <PaginationLink
                        href="#"
                        isActive={page === pageNumber}
                        onClick={(e) => {
                          e.preventDefault();
                          setPage(pageNumber);
                        }}
                      >
                        {pageNumber}
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (page < totalPages) setPage(page + 1);
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </>
      )}

      <ViewDriverModal
        viewDriver={viewDriver}
        setViewDriver={setViewDriver}
        setEditingDriver={setEditingDriver}
        setOpen={setOpen}
      />

      {/* ADD / EDIT MODAL */}
      <AddDriverModal
        open={open}
        setOpen={setOpen}
        editingDriver={editingDriver}
      />
    </div>
  );
}
