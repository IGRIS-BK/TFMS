import { useState, type ReactNode } from "react";
import Modal from "@/components/ui/Modal";
import TablePagination from "@/components/ui/TablePagination";
import { generateFranchiseExcel } from "../components/item/generateFranchiseExcel";
import type { Franchise } from "../types/franchise";

export type FranchiseRow = {
  [x: string]: any;
  id: string;
  driver_id: string | null;

  sc_no: string;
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

  return (
    <>
      {/* ✅ Modern container (same design style) */}
      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-max w-full text-sm table-auto border-separate border-spacing-0">
            {/* ✅ Sticky modern header */}
            <thead className="sticky top-0 z-10 bg-gray-50/90 backdrop-blur text-gray-800">
              <tr>
                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap"
                >
                  Franchise No.
                </th>

                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap"
                >
                  Date Created
                </th>

                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap"
                >
                  Expiration
                </th>

                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap"
                >
                  Stat (N/R/E)
                </th>

                <th
                  colSpan={3}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap"
                >
                  Name
                </th>

                <th
                  colSpan={4}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap"
                >
                  Address
                </th>

                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap"
                >
                  Unit
                </th>

                <th
                  colSpan={6}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-gray-200 text-center whitespace-nowrap"
                >
                  Motor
                </th>

                <th
                  rowSpan={2}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-gray-200 text-center whitespace-nowrap"
                >
                  Actions
                </th>
              </tr>

              <tr>
                {/* Name */}
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  Last
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  First
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  Middle
                </th>

                {/* Address */}
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  Zone
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  Brgy
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  City
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  Province
                </th>

                {/* Motor */}
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  Make
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  Model
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  Motor no.
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  Chassis No.
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                  Plate No.
                </th>
                <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-gray-200 whitespace-nowrap">
                  Sc No.
                </th>
              </tr>
            </thead>

            {/* ✅ Zebra rows like modern tables */}
            <tbody className="[&>tr:nth-child(even)]:bg-gray-50/40">
              {paginatedData.length === 0 && (
                <tr className="text-center text-gray-400">
                  <td colSpan={17} className="py-10">
                    No franchise records found.
                  </td>
                </tr>
              )}

              {paginatedData.map((row) => {
                const vehicles = Array.isArray(row.vehicle) ? row.vehicle : [];

                return (
                  <tr
                    key={row.id}
                    className="border-b border-gray-100 hover:bg-gray-50/70 transition-colors"
                  >
                    <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                      {row.franchise_no}
                    </td>

                    <td className="px-4 py-3 text-xs text-center border-r border-gray-100 whitespace-nowrap">
                      {formatDateOnly(row.created_at)}
                    </td>

                    <td className="px-4 py-3 text-xs text-center border-r border-gray-100 whitespace-nowrap">
                      {formatDateOnly(resolveExpiry(row))}
                    </td>

                    <td className="px-4 py-3 text-center border-r border-gray-100 whitespace-nowrap">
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
                                    : "border-gray-300 bg-white"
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
                                    : "border-gray-300 bg-white"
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
                                    : "border-gray-300 bg-white"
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

                    <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                      {row.last_name}
                    </td>
                    <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                      {row.first_name}
                    </td>
                    <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                      {row.middle_initial}
                    </td>

                    <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                      {row.zone}
                    </td>
                    <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                      {row.barangay}
                    </td>
                    <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                      {row.city}
                    </td>
                    <td className="px-4 py-3 border-r border-gray-100 whitespace-nowrap">
                      {row.province}
                    </td>

                    <td className="px-4 py-3 text-center text-xs border-r border-gray-100 whitespace-nowrap">
                      {row.unit_no ?? "-"}
                    </td>

                    {/* ✅ Vehicles with real divider */}
                    <td className="px-4 py-3 text-xs border-r border-gray-100 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${
                                i > 0 ? "border-l border-gray-300" : ""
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

                    <td className="px-4 py-3 text-xs border-r border-gray-100 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${
                                i > 0 ? "border-l border-gray-300" : ""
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

                    <td className="px-4 py-3 text-xs border-r border-gray-100 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${
                                i > 0 ? "border-l border-gray-300" : ""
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

                    <td className="px-4 py-3 text-xs border-r border-gray-100 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${
                                i > 0 ? "border-l border-gray-300" : ""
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

                    <td className="px-4 py-3 text-xs border-r border-gray-100 whitespace-nowrap">
                      {vehicles.length > 0 ? (
                        <div className="flex">
                          {vehicles.map((v, i) => (
                            <div
                              key={i}
                              className={`px-2 ${
                                i > 0 ? "border-l border-gray-300" : ""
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

                    <td className="px-4 py-3 text-xs border-r border-gray-100 whitespace-nowrap">
                      {row.sc_no ?? "-"}
                    </td>

                    <td className="px-4 py-3 text-center whitespace-nowrap">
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
          <div className="max-h-[80vh] overflow-y-auto rounded-xl">
            <div className="bg-gradient-to-r from-blue-800 to-blue-600 text-white px-6 py-4 flex justify-between items-center rounded-t-xl">
              <h2 className="text-xl font-semibold">Franchise Details</h2>

              <button
                onClick={() =>
                  generateFranchiseExcel(mapRowToFranchise(selectedFranchise))
                }
                className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Print Franchise
              </button>

              <button
                onClick={() => {
                  onEdit(selectedFranchise);
                  setIsModalOpen(false);
                }}
                className="bg-white text-blue-700 px-4 py-1 rounded shadow text-sm font-medium"
              >
                Edit
              </button>
            </div>

            <div id="print-area" className="px-6 py-6 space-y-6 text-sm">
              <div>
                <h3 className="text-blue-800 font-semibold text-lg mb-3">
                  Franchise Information
                </h3>
                <p>
                  <strong>Franchise No:</strong>{" "}
                  {selectedFranchise.franchise_no}
                </p>
                <p>
                  <strong>Date Created:</strong>{" "}
                  {formatDateOnly(selectedFranchise.created_at)}
                </p>
                <p>
                  <strong>Expiration:</strong>{" "}
                  {formatDateOnly(resolveExpiry(selectedFranchise))}
                </p>
                <p>
                  <strong>Status:</strong> {selectedFranchise.status}
                </p>
                <p>
                  <strong>Name:</strong> {selectedFranchise.last_name},{" "}
                  {selectedFranchise.first_name}{" "}
                  {selectedFranchise.middle_initial}
                </p>

                <p>
                  <strong>Address:</strong> {selectedFranchise.zone},{" "}
                  {selectedFranchise.barangay}, {selectedFranchise.city},{" "}
                  {selectedFranchise.province}
                </p>
              </div>

              <div>
                <h3 className="text-blue-800 font-semibold text-lg mb-3">
                  Vehicle Information
                </h3>

                {(Array.isArray(selectedFranchise.vehicle)
                  ? selectedFranchise.vehicle
                  : []
                ).length > 0 ? (
                  (Array.isArray(selectedFranchise.vehicle)
                    ? selectedFranchise.vehicle
                    : []
                  ).map((v, idx) => (
                    <div
                      key={v.id || idx}
                      className="space-y-2 border-b border-gray-200 pb-3 mb-3"
                    >
                      <p className="font-semibold text-blue-700">
                        Unit {idx + 1}
                      </p>

                      <p>
                        <strong>Make:</strong> {v.make ?? "-"}
                      </p>
                      <p>
                        <strong>Model:</strong> {v.model ?? "-"}
                      </p>
                      <p>
                        <strong>Motor No:</strong> {v.motor_no ?? "-"}
                      </p>
                      <p>
                        <strong>Plate No:</strong> {v.plate_no ?? "-"}
                      </p>
                      <p>
                        <strong>Chassis No:</strong> {v.chassis_no ?? "-"}
                      </p>
                      <p>
                        <strong>SC No:</strong> {selectedFranchise.sc_no ?? "-"}
                      </p>
                    </div>
                  ))
                ) : (
                  <p>-</p>
                )}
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
