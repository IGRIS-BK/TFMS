import { useState, useMemo } from "react";
import { Search, Plus } from "lucide-react";
import DriversTable from "../components/drivers/DriversTable";
import AddDriverModal from "../components/drivers/AddDriverModal";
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

      {/* VIEW MODAL */}
      <Modal isopen={!!viewDriver} setonOpen={() => setViewDriver(null)}>
        {viewDriver && (
          <div className="max-h-[85vh] overflow-y-auto rounded-2xl bg-gray-50">
            {/* HEADER */}
            <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-900 to-blue-700 px-6 py-4 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Operator Details
                  </h2>
                  <p className="text-sm text-blue-100">
                    Complete Operator, application, and vehicle record
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Print PDF */}
                  {viewDriver && (
                    <button
                      onClick={() => generateDriverExcel(viewDriver)}
                      className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-blue-900 shadow hover:bg-gray-100 transition"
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
                    className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white shadow hover:bg-blue-600 transition"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>

            {/* BODY */}
            <div
              id="print-area"
              className="space-y-6 bg-gray-50 px-6 py-6 text-sm"
            >
              {/* DRIVER INFORMATION */}
              <div className="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
                <div className="border-b border-gray-300 bg-gray-100 px-5 py-3">
                  <h3 className="text-lg font-semibold text-blue-900">
                    Operators Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="border-b border-r border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Last Name
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.last_name || "-"}
                    </p>
                  </div>

                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      First Name
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.first_name || "-"}
                    </p>
                  </div>

                  <div className="border-b border-r border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Middle Initial
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.middle_initial || "-"}
                    </p>
                  </div>

                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Occupation
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.occupation || "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* ADDRESS INFORMATION */}
              <div className="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
                <div className="border-b border-gray-300 bg-gray-100 px-5 py-3">
                  <h3 className="text-lg font-semibold text-blue-900">
                    Address Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="border-b border-r border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Zone
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.driver_addresses?.zone || "-"}
                    </p>
                  </div>

                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Barangay
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.driver_addresses?.barangay || "-"}
                    </p>
                  </div>

                  <div className="border-b border-r border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Municipal
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.driver_addresses?.municipal || "-"}
                    </p>
                  </div>

                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Province
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.driver_addresses?.province || "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* APPLICATION INFORMATION */}
              <div className="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
                <div className="border-b border-gray-300 bg-gray-100 px-5 py-3">
                  <h3 className="text-lg font-semibold text-blue-900">
                    Application Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2">
                  {/* Status */}
                  <div className="border-b border-r border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status
                    </p>
                    <div className="mt-1">
                      <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                        {viewDriver.driver_applications?.[0]?.status || "-"}
                      </span>
                    </div>
                  </div>

                  {/* Ownership */}
                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Ownership
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.driver_applications?.[0]?.ownership || "-"}
                    </p>
                  </div>

                  {/* Units */}
                  <div className="border-b border-r border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Units
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.driver_applications?.[0]?.unit_count || "-"}
                    </p>
                  </div>

                  {/* Date Applied */}
                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Date Applied
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {viewDriver.driver_applications?.[0]?.date_applied
                        ? new Date(
                            viewDriver.driver_applications[0].date_applied,
                          ).toLocaleDateString()
                        : "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* VEHICLE INFORMATION */}
              <div className="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
                <div className="border-b border-gray-300 bg-gray-100 px-5 py-3">
                  <h3 className="text-lg font-semibold text-blue-900">
                    Vehicle Information
                  </h3>
                </div>

                <div className="p-5">
                  {viewDriver.driver_vehicles &&
                  viewDriver.driver_vehicles.length > 0 ? (
                    <div className="space-y-4">
                      {viewDriver.driver_vehicles.map(
                        (vehicle: any, index: number) => (
                          <div
                            key={index}
                            className="overflow-hidden rounded-xl border border-gray-300 bg-gray-50"
                          >
                            <div className="border-b border-gray-300 bg-blue-50 px-4 py-3">
                              <h4 className="font-semibold text-blue-700">
                                Unit {index + 1}
                              </h4>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2">
                              <div className="border-b border-r border-gray-300 px-4 py-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                  Make
                                </p>
                                <p className="mt-1 font-medium text-gray-900">
                                  {vehicle.make || "-"}
                                </p>
                              </div>

                              <div className="border-b border-gray-300 px-4 py-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                  Model
                                </p>
                                <p className="mt-1 font-medium text-gray-900">
                                  {vehicle.model || "-"}
                                </p>
                              </div>

                              <div className="border-b border-r border-gray-300 px-4 py-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                  Motor No.
                                </p>
                                <p className="mt-1 font-medium text-gray-900">
                                  {vehicle.motor_no || "-"}
                                </p>
                              </div>

                              <div className="border-b border-gray-300 px-4 py-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                  Chassis No.
                                </p>
                                <p className="mt-1 font-medium text-gray-900">
                                  {vehicle.chassis_no || "-"}
                                </p>
                              </div>

                              <div className="border-b border-r border-gray-300 px-4 py-3 md:col-span-2">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                  Plate No.
                                </p>
                                <p className="mt-1 font-medium text-gray-900">
                                  {vehicle.plate_no || "-"}
                                </p>
                              </div>
                              <div className="border-b border-gray-300 px-4 py-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                  SC No.
                                </p>
                                <p className="mt-1 font-medium text-gray-900">
                                  {vehicle.sc_no ?? "-"}
                                </p>
                              </div>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center text-gray-500">
                      No vehicle information available.
                    </div>
                  )}
                </div>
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
