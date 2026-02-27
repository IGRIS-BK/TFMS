import { useState, useMemo } from "react";
import { Search, Plus } from "lucide-react";
import DriversTable from "../components/drivers/DriversTable";
import AddDriverModal from "../components/AddDriverModal";
import { useQuery } from "@tanstack/react-query";
import { drivers as driverslist } from "@/lib/statement";
import Modal from "@/components/ui/Modal";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { generateDriverExcel } from "../components/item/generateDriverExcel";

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
  const pageSize = 6;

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
            Drivers Directory
          </h1>
          <p className="text-gray-500 mt-1">
            View and manage all registered tricycle drivers.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingDriver(null);
            setOpen(true);
          }}
          className="shadow-[0_10px_25px_-5px_rgba(156,213,255,0.8),0_6px_10px_-4px_rgba(156,213,255,0.5)] rounded-lg p-6"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New Driver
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

      {/* VIEW MODAL */}
      <Modal isopen={!!viewDriver} setonOpen={() => setViewDriver(null)}>
        {viewDriver && (
          <div className="rounded-2xl overflow-hidden">
            {/* HEADER */}
            <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold">Driver Details</h2>

              {/* Print PDF */}
              {viewDriver && (
                <button
                  onClick={() => generateDriverExcel(viewDriver)}
                  className="px-4 py-1 text-sm bg-white text-blue-900 rounded hover:bg-gray-200"
                >
                  Print PDF
                </button>
              )}

              {/* Edit button */}
              <button
                onClick={() => {
                  setEditingDriver(viewDriver);
                  setViewDriver(null);
                  setOpen(true);
                }}
                className="px-4 py-1 text-sm bg-white text-blue-900 rounded hover:bg-gray-200"
              >
                Edit
              </button>
            </div>

            {/* BODY */}
            <div
              id="print-area"
              className="bg-gray-100 px-8 py-6 space-y-8 max-h-[75vh] overflow-y-auto"
            >
              {/* DRIVER INFO */}
              <div>
                <h3 className="text-md font-bold text-blue-900 mb-4">
                  Driver Information
                </h3>

                <div className="grid grid-cols-2 gap-y-4 text-gray-700 text-sm">
                  <p className="font-semibold">Last Name:</p>
                  <p>{viewDriver.last_name || "-"}</p>

                  <p className="font-semibold">First Name:</p>
                  <p>{viewDriver.first_name || "-"}</p>

                  <p className="font-semibold">Middle Initial:</p>
                  <p>{viewDriver.middle_initial || "-"}</p>

                  <p className="font-semibold">Occupation:</p>
                  <p>{viewDriver.occupation || "-"}</p>
                </div>
              </div>

              <div className="border-t border-gray-300" />

              {/* ADDRESS INFO */}
              <div>
                <h3 className="text-md font-bold text-blue-900 mb-4">
                  Address Information
                </h3>

                <div className="grid grid-cols-2 gap-y-4 text-gray-700 text-sm">
                  <p className="font-semibold">Zone:</p>
                  <p>{viewDriver.driver_addresses?.zone || "-"}</p>

                  <p className="font-semibold">Barangay:</p>
                  <p>{viewDriver.driver_addresses?.barangay || "-"}</p>

                  <p className="font-semibold">Municipal:</p>
                  <p>{viewDriver.driver_addresses?.municipal || "-"}</p>

                  <p className="font-semibold">Province:</p>
                  <p>{viewDriver.driver_addresses?.province || "-"}</p>
                </div>
              </div>

              <div className="border-t border-gray-300" />

              {/* APPLICATION INFO */}
              <div>
                <h3 className="text-md font-bold text-blue-900 mb-4">
                  Application Information
                </h3>

                <div className="grid grid-cols-2 gap-y-4 text-gray-700 text-sm">
                  <p className="font-semibold">Status:</p>
                  <p>{viewDriver.driver_applications?.[0]?.status || "-"}</p>

                  <p className="font-semibold">Ownership:</p>
                  <p>{viewDriver.driver_applications?.[0]?.ownership || "-"}</p>

                  <p className="font-semibold">SC No:</p>
                  <p>{viewDriver.driver_applications?.[0]?.sc_no || "-"}</p>

                  <p className="font-semibold">Units:</p>
                  <p>
                    {viewDriver.driver_applications?.[0]?.unit_count || "-"}
                  </p>

                  <p className="font-semibold">Date Applied:</p>
                  <p>
                    {viewDriver.driver_applications?.[0]?.date_applied
                      ? new Date(
                          viewDriver.driver_applications[0].date_applied,
                        ).toLocaleDateString()
                      : "-"}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-300" />

              {/* VEHICLE INFO */}
              <div>
                <h3 className="text-md font-bold text-blue-900 mb-4">
                  Vehicle Information
                </h3>

                {viewDriver.driver_vehicles &&
                viewDriver.driver_vehicles.length > 0 ? (
                  viewDriver.driver_vehicles.map(
                    (vehicle: any, index: number) => (
                      <div
                        key={index}
                        className="mb-6 border rounded-lg p-4 bg-gray-50"
                      >
                        <h4 className="font-semibold text-sm text-gray-600 mb-3">
                          Unit {index + 1}
                        </h4>

                        <div className="grid grid-cols-2 gap-y-4 text-gray-700 text-sm">
                          <p className="font-semibold">Make:</p>
                          <p>{vehicle.make || "-"}</p>

                          <p className="font-semibold">Model:</p>
                          <p>{vehicle.model || "-"}</p>

                          <p className="font-semibold">Motor No:</p>
                          <p>{vehicle.motor_no || "-"}</p>

                          <p className="font-semibold">Chassis No:</p>
                          <p>{vehicle.chassis_no || "-"}</p>

                          <p className="font-semibold">Plate No:</p>
                          <p>{vehicle.plate_no || "-"}</p>
                        </div>
                      </div>
                    ),
                  )
                ) : (
                  <p className="text-gray-500 text-sm">
                    No vehicle information available.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ADD / EDIT MODAL */}
      <AddDriverModal
        open={open}
        setOpen={setOpen}
        editingDriver={editingDriver}
      />
    </div>
  );
}
