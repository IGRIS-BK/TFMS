import { useState, type ReactNode } from "react";
import Modal from "@/components/ui/Modal";
import TablePagination from "@/components/ui/TablePagination";
import { generateFranchiseExcel } from "../components/item/generateFranchiseExcel";
import type { Franchise } from "../types/franchise";

export type FranchiseRow = {
  [x: string]: any;
  id: string;
  driver_id: string | null;

  franchise_no: string;
  status: string;

  created_at: string | null;
  expires_at: string | null;

  unit_no: string | null;
  unit_count: number | null;

  last_name: string;
  first_name: string;
  middle_initial: string;

  zone: string;
  barangay: string;
  city: string;
  province: string;

  unit: string;

  // ✅ Change to array for multiple vehicles
  vehicle: {
    [x: string]: ReactNode;
    id: string;
    make: string | null;
    model: string | null;
    motor_no: string | null;
    chassis_no: string | null;
    plate_no: string | null;
    unit_count?: number | null;
    sc_no: string;
  }[];
};

type Props = {
  franchises: FranchiseRow[];
  onEdit: (row: FranchiseRow) => void;
  onDelete: (id: string) => void | Promise<void>;
  onStatusChange: (id: string, status: "New" | "Renew") => void;
};

function formatDateOnly(value: unknown) {
  if (!value) return "-";

  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(d.getTime())) return "-";

  // YYYY-MM-DD
  return d.toISOString().slice(0, 10);
}

function getExpirationDate(createdAt: string | null): string {
  if (!createdAt) return "-";

  const date = new Date(String(createdAt));
  if (Number.isNaN(date.getTime())) return "-"; // ✅ prevent crash

  date.setFullYear(date.getFullYear() + 3);
  return date.toISOString().split("T")[0];
}

/** ✅ NEW: resolve expiry safely (never returns "-" for date math usage) */
function resolveExpiry(row: FranchiseRow): string | null {
  // Prefer expires_at if valid
  if (row.expires_at) {
    const d = new Date(String(row.expires_at));
    if (!Number.isNaN(d.getTime())) return String(row.expires_at);
  }

  // Fallback to created_at + 3 years if valid
  const fallback = getExpirationDate(row.created_at);
  if (fallback !== "-") return fallback;

  return null;
}

/** ✅ NEW: safe expired check */
function isExpiredByDate(expiry: string | null): boolean {
  if (!expiry) return false;
  const d = new Date(expiry);
  if (Number.isNaN(d.getTime())) return false;
  return d.getTime() < Date.now();
}

function mapRowToFranchise(row: FranchiseRow): Franchise {
  const safeVehicles = Array.isArray(row.vehicle) ? row.vehicle : [];

  return {
    id: parseInt(row.id),
    franchiseNo: row.franchise_no,
    sc_no: row.sc_no ?? "",
    unit_count: row.unit_count ?? 0,
    driverName:
      `${row.first_name} ${row.middle_initial || ""} ${row.last_name}`.trim(),
    driver: {
      fullAddress: `${row.zone}, ${row.barangay}, ${row.city}, ${row.province}`,
      driver_vehicles: safeVehicles, // ✅ always array
    },
    plateNo: safeVehicles.length > 0 ? (safeVehicles[0].plate_no ?? "") : "",
    status: row.status as "New" | "Renew",
    created_at: row.created_at ?? "",
    expires_at: row.expires_at ?? "",
    expiryDate: row.expires_at ?? "",
  };
}

export default function FranchiseTable({
  franchises,
  onEdit,
  onDelete,
}: Props) {
  const [selectedFranchise, setSelectedFranchise] =
    useState<FranchiseRow | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [franchiseToDelete, setFranchiseToDelete] =
    useState<FranchiseRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(7);

  const total = franchises.length;
  const totalPages = Math.ceil(total / pageSize);

  const startIndex = (page - 1) * pageSize;
  const paginatedData = franchises.slice(startIndex, startIndex + pageSize);

  const handleView = (franchise: FranchiseRow) => {
    setSelectedFranchise(franchise);
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!franchiseToDelete) return;
    setIsDeleting(true);

    try {
      await onDelete(franchiseToDelete.id);
      setDeleteModalOpen(false);
      setFranchiseToDelete(null);

      if (paginatedData.length === 1 && page > 1) {
        setPage(page - 1);
      }
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const franchiseDetailStatus =
    selectedFranchise && isExpiredByDate(resolveExpiry(selectedFranchise))
      ? "Expired"
      : (selectedFranchise?.status ?? "-");

  return (
    <>
      {/* ✅ Modern container (same design style) */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-gray-300 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-max w-full text-sm table-auto border-separate border-spacing-0">
            {/* ✅ Sticky modern header */}
            <thead className="sticky top-0 z-10 bg-gray-100/95 backdrop-blur text-gray-800">
              <tr>
                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap"
                >
                  Franchise No.
                </th>

                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-800 border-b-2 border-r border-gray-300 text-center whitespace-nowrap"
                >
                  Date Created
                </th>

                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-800 border-b-2 border-r border-gray-300 text-center whitespace-nowrap"
                >
                  Expiration
                </th>

                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap"
                >
                  Stat (N/R/E)
                </th>

                <th
                  colSpan={3}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-800 border-b-2 border-r border-gray-300 text-center whitespace-nowrap"
                >
                  Name
                </th>

                <th
                  colSpan={4}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-800 border-b-2 border-r border-gray-300 text-center whitespace-nowrap"
                >
                  Address
                </th>

                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-800 border-b-2 border-r border-gray-300 text-center whitespace-nowrap"
                >
                  Unit
                </th>

                <th
                  colSpan={6}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-800 border-b-2 border-r border-gray-300 text-center whitespace-nowrap"
                >
                  Motor
                </th>

                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-800 border-b-2 border-gray-300 text-center whitespace-nowrap"
                >
                  Actions
                </th>
              </tr>

              <tr>
                {/* Name */}
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Last
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  First
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Middle
                </th>

                {/* Address */}
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Zone
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Brgy
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  City
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Province
                </th>

                {/* Motor */}
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Make
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Model
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Motor no.
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Chassis No.
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Plate No.
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-800 border-b-2 border-r border-gray-300 whitespace-nowrap">
                  Sc No.
                </th>
              </tr>
            </thead>

            {/* ✅ Zebra rows like modern tables */}
            <tbody className="[&>tr:nth-child(even)]:bg-gray-50/50">
              {paginatedData.length === 0 && (
                <tr className="text-center text-gray-400">
                  <td colSpan={18} className="py-10 border-b border-gray-300">
                    No franchise records found.
                  </td>
                </tr>
              )}

              {paginatedData.map((row) => {
                const vehicles = Array.isArray(row.vehicle) ? row.vehicle : [];

                return (
                  <tr
                    key={row.id}
                    className="hover:bg-gray-50/80 transition-colors"
                  >
                    <td className="px-4 py-3 border-b border-r border-gray-300 whitespace-nowrap">
                      {row.franchise_no}
                    </td>

                    <td className="px-4 py-3 text-xs text-center border-b border-r border-gray-300 whitespace-nowrap">
                      {formatDateOnly(row.created_at)}
                    </td>

                    <td className="px-4 py-3 text-xs text-center border-b border-r border-gray-300 whitespace-nowrap">
                      {formatDateOnly(resolveExpiry(row))}
                    </td>

                    <td className="px-4 py-3 text-center border-b border-r border-gray-300 whitespace-nowrap">
                      {(() => {
                        const expiry = resolveExpiry(row);
                        const isExpired = isExpiredByDate(expiry);

                        return (
                          <div className="inline-flex items-center gap-3">
                            <div className="inline-flex items-center gap-1">
                              <span
                                className={`inline-flex items-center justify-center w-5 h-5 border rounded-md ${
                                  row.status === "New" && !isExpired
                                    ? "bg-emerald-600 border-emerald-600"
                                    : "border-gray-400 bg-white"
                                }`}
                              >
                                {row.status === "New" && !isExpired && (
                                  <span className="text-white text-xs font-bold">
                                    ✓
                                  </span>
                                )}
                              </span>
                              <span className="text-xs font-medium text-gray-700">
                                N
                              </span>
                            </div>

                            <div className="inline-flex items-center gap-1">
                              <span
                                className={`inline-flex items-center justify-center w-5 h-5 border rounded-md ${
                                  row.status === "Renew" && !isExpired
                                    ? "bg-emerald-600 border-emerald-600"
                                    : "border-gray-400 bg-white"
                                }`}
                              >
                                {row.status === "Renew" && !isExpired && (
                                  <span className="text-white text-xs font-bold">
                                    ✓
                                  </span>
                                )}
                              </span>
                              <span className="text-xs font-medium text-gray-700">
                                R
                              </span>
                            </div>

                            <div className="inline-flex items-center gap-1">
                              <span
                                className={`inline-flex items-center justify-center w-5 h-5 border rounded-md ${
                                  isExpired
                                    ? "bg-red-600 border-red-600"
                                    : "border-gray-400 bg-white"
                                }`}
                              >
                                {isExpired && (
                                  <span className="text-white text-xs font-bold">
                                    ✓
                                  </span>
                                )}
                              </span>
                              <span className="text-xs font-medium text-gray-700">
                                E
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </td>

                    <td className="px-4 py-3 border-b border-r border-gray-300 whitespace-nowrap">
                      {row.last_name}
                    </td>
                    <td className="px-4 py-3 border-b border-r border-gray-300 whitespace-nowrap">
                      {row.first_name}
                    </td>
                    <td className="px-4 py-3 border-b border-r border-gray-300 whitespace-nowrap">
                      {row.middle_initial}
                    </td>

                    <td className="px-4 py-3 border-b border-r border-gray-300 whitespace-nowrap">
                      {row.zone}
                    </td>
                    <td className="px-4 py-3 border-b border-r border-gray-300 whitespace-nowrap">
                      {row.barangay}
                    </td>
                    <td className="px-4 py-3 border-b border-r border-gray-300 whitespace-nowrap">
                      {row.city}
                    </td>
                    <td className="px-4 py-3 border-b border-r border-gray-300 whitespace-nowrap">
                      {row.province}
                    </td>

                    <td className="px-4 py-3 text-center text-xs border-b border-r border-gray-300 whitespace-nowrap">
                      {row.unit_no ?? "-"}
                    </td>

                    {/* ✅ Vehicles with stronger divider */}
                    <td className="px-4 py-3 text-xs border-b border-r border-gray-300 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${
                                i > 0 ? "border-l border-gray-400" : ""
                              }`}
                            >
                              {v.make ?? "-"}
                            </div>
                          ))}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-4 py-3 text-xs border-b border-r border-gray-300 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${
                                i > 0 ? "border-l border-gray-400" : ""
                              }`}
                            >
                              {v.model ?? "-"}
                            </div>
                          ))}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-4 py-3 text-xs border-b border-r border-gray-300 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${
                                i > 0 ? "border-l border-gray-400" : ""
                              }`}
                            >
                              {v.motor_no ?? "-"}
                            </div>
                          ))}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-4 py-3 text-xs border-b border-r border-gray-300 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${
                                i > 0 ? "border-l border-gray-400" : ""
                              }`}
                            >
                              {v.chassis_no ?? "-"}
                            </div>
                          ))}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-4 py-3 text-xs border-b border-r border-gray-300 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${
                                i > 0 ? "border-l border-gray-400" : ""
                              }`}
                            >
                              {v.plate_no ?? "-"}
                            </div>
                          ))}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-4 py-3 text-xs border-b border-r border-gray-300 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${i > 0 ? "border-l border-gray-400" : ""}`}
                            >
                              {v.sc_no ?? "-"}
                            </div>
                          ))}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-4 py-3 text-center border-b border-gray-300 whitespace-nowrap">
                      <button
                        onClick={() => handleView(row)}
                        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition"
                      >
                        View
                      </button>

                      <button
                        onClick={() => {
                          setFranchiseToDelete(row);
                          setDeleteModalOpen(true);
                        }}
                        className="ml-2 inline-flex items-center justify-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 0 && (
        <div className="mt-4">
          <TablePagination
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={setPage}
            onPageSizeChange={(size: number) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </div>
      )}

      <Modal isopen={isModalOpen} setonOpen={setIsModalOpen}>
        {selectedFranchise && (
          <div className="max-h-[85vh] overflow-y-auto rounded-2xl bg-gray-50">
            {/* Header */}
            <div className="sticky top-0 z-10 rounded-t-2xl bg-gradient-to-r from-blue-800 to-blue-600 px-6 py-4 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Franchise Details
                  </h2>
                  <p className="text-sm text-blue-100">
                    Complete franchise and vehicle record
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      generateFranchiseExcel(
                        mapRowToFranchise(selectedFranchise),
                      )
                    }
                    className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white shadow hover:bg-blue-700 transition"
                  >
                    Print Franchise
                  </button>

                  <button
                    onClick={() => {
                      onEdit(selectedFranchise);
                      setIsModalOpen(false);
                    }}
                    className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow hover:bg-blue-50 transition"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>

            {/* Body */}
            <div id="print-area" className="space-y-6 px-6 py-6 text-sm">
              {/* Franchise Information Card */}
              <div className="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
                <div className="border-b border-gray-300 bg-gray-100 px-5 py-3">
                  <h3 className="text-lg font-semibold text-blue-800">
                    Franchise Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-0 md:grid-cols-2">
                  <div className="border-b border-r border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Franchise No.
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {selectedFranchise.franchise_no}
                    </p>
                  </div>

                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status
                    </p>
                    <div className="mt-1">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                          franchiseDetailStatus === "Expired"
                            ? "bg-red-100 text-red-700"
                            : franchiseDetailStatus === "Renew"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {franchiseDetailStatus}
                      </span>
                    </div>
                  </div>

                  <div className="border-b border-r border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Date Created
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {formatDateOnly(selectedFranchise.created_at)}
                    </p>
                  </div>

                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Expiration
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {formatDateOnly(resolveExpiry(selectedFranchise))}
                    </p>
                  </div>

                  <div className="border-b border-r border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Name
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {selectedFranchise.last_name},{" "}
                      {selectedFranchise.first_name}{" "}
                      {selectedFranchise.middle_initial}
                    </p>
                  </div>

                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Address
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {selectedFranchise.zone}, {selectedFranchise.barangay},{" "}
                      {selectedFranchise.city}, {selectedFranchise.province}
                    </p>
                  </div>
                </div>
              </div>

              {/* Vehicle Information Card */}
              <div className="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
                <div className="border-b border-gray-300 bg-gray-100 px-5 py-3">
                  <h3 className="text-lg font-semibold text-blue-800">
                    Vehicle Information
                  </h3>
                </div>

                <div className="p-5">
                  {(Array.isArray(selectedFranchise.vehicle)
                    ? selectedFranchise.vehicle
                    : []
                  ).length > 0 ? (
                    <div className="space-y-4">
                      {(Array.isArray(selectedFranchise.vehicle)
                        ? selectedFranchise.vehicle
                        : []
                      ).map((v, idx) => (
                        <div
                          key={v.id || idx}
                          className="overflow-hidden rounded-xl border border-gray-300 bg-gray-50"
                        >
                          <div className="border-b border-gray-300 bg-blue-50 px-4 py-3">
                            <h4 className="font-semibold text-blue-700">
                              Unit {idx + 1}
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2">
                            <div className="border-b border-r border-gray-300 px-4 py-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                Make
                              </p>
                              <p className="mt-1 font-medium text-gray-900">
                                {v.make ?? "-"}
                              </p>
                            </div>

                            <div className="border-b border-gray-300 px-4 py-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                Model
                              </p>
                              <p className="mt-1 font-medium text-gray-900">
                                {v.model ?? "-"}
                              </p>
                            </div>

                            <div className="border-b border-r border-gray-300 px-4 py-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                Motor No.
                              </p>
                              <p className="mt-1 font-medium text-gray-900">
                                {v.motor_no ?? "-"}
                              </p>
                            </div>

                            <div className="border-b border-gray-300 px-4 py-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                Plate No.
                              </p>
                              <p className="mt-1 font-medium text-gray-900">
                                {v.plate_no ?? "-"}
                              </p>
                            </div>

                            <div className="border-b border-r border-gray-300 px-4 py-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                Chassis No.
                              </p>
                              <p className="mt-1 font-medium text-gray-900">
                                {v.chassis_no ?? "-"}
                              </p>
                            </div>

                            <div className="border-b border-gray-300 px-4 py-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                SC No.
                              </p>
                              <p className="mt-1 font-medium text-gray-900">
                                {v.sc_no ?? "-"}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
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

      <Modal
        isopen={deleteModalOpen}
        setonOpen={() => !isDeleting && setDeleteModalOpen(false)}
        title="This action cannot be undone."
      >
        <div className="flex justify-end gap-3 pt-6">
          <button
            onClick={() => setDeleteModalOpen(false)}
            className="px-4 py-2 text-sm border rounded hover:bg-gray-100"
            disabled={isDeleting}
          >
            Cancel
          </button>

          <button
            onClick={confirmDelete}
            className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700"
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>
    </>
  );
}
