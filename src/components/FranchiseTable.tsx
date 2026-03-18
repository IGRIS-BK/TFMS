import { useMemo, useState, type ReactNode } from "react";
import Modal from "@/components/ui/Modal";
import TablePagination from "@/components/ui/TablePagination";
import { generateFranchiseExcel } from "../components/item/generateFranchiseExcel";
import type { Franchise } from "../types/franchise";
import FranchiseCancelation from "@/components/cancelation/franchiseCancelation";

export type FranchiseRow = {
  [x: string]: any;
  id: string;
  driver_id: string | null;

  franchise_no: string;
  toda: string;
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

  vehicle: {
    [x: string]: ReactNode;
    id: string;
    make: string | null;
    model: string | null;
    motor_no: string | null;
    chassis_no: string | null;
    plate_no: string | null;
    unit_count?: number | null;
    sc_no: string | null;
  }[];
};

type Props = {
  franchises: FranchiseRow[];
  onEdit: (row: FranchiseRow) => void;
  onDelete: (id: string) => void | Promise<void>;
  onStatusChange?: (id: string, status: "New" | "Renew") => void;
  fetchFranchises: () => void;
};

function formatDateOnly(value: unknown) {
  if (!value) return "-";

  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(d.getTime())) return "-";

  return d.toISOString().slice(0, 10);
}

function getExpirationDate(createdAt: string | null): string {
  if (!createdAt) return "-";

  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "-";

  date.setFullYear(date.getFullYear() + 3);
  return date.toISOString().slice(0, 10);
}

function resolveExpiry(row: FranchiseRow): string | null {
  if (row.expires_at) {
    const d = new Date(row.expires_at);
    if (!Number.isNaN(d.getTime())) return row.expires_at;
  }

  const fallback = getExpirationDate(row.created_at);
  return fallback !== "-" ? fallback : null;
}

function isExpiredByDate(expiry: string | null): boolean {
  if (!expiry) return false;

  const d = new Date(expiry);
  if (Number.isNaN(d.getTime())) return false;

  return d.getTime() < Date.now();
}

function mapRowToFranchise(row: FranchiseRow): Franchise {
  const safeVehicles = Array.isArray(row.vehicle) ? row.vehicle : [];

  return {
    id: Number(row.id),
    franchiseNo: row.franchise_no ?? "",
    driverName:
      `${row.first_name ?? ""} ${row.middle_initial ?? ""} ${row.last_name ?? ""}`.trim(),
    driver: {
      fullAddress: `${row.zone ?? ""}, ${row.barangay ?? ""}, ${row.city ?? ""}, ${row.province ?? ""}`,
      driver_vehicles: safeVehicles,
    },
    plateNo: safeVehicles[0]?.plate_no ?? "",
    status: (row.status as "New" | "Renew") ?? "New",
    created_at: row.created_at ?? "",
    expires_at: row.expires_at ?? "",
    expiryDate: row.expires_at ?? "",
    unit_count: row.unit_count ?? 0,
  };
}

function renderVehicleCells(
  vehicles: FranchiseRow["vehicle"],
  field: "make" | "model" | "motor_no" | "chassis_no" | "plate_no" | "sc_no",
) {
  if (!vehicles.length) return "-";

  return (
    <div className="flex">
      {vehicles.map((v, i) => (
        <div
          key={`${field}-${v.id}-${i}`}
          className={`px-2 ${i > 0 ? "border-l border-gray-400" : ""}`}
        >
          {v[field] ?? "-"}
        </div>
      ))}
    </div>
  );
}

export default function FranchiseTable({
  franchises,
  onEdit,
  onDelete,
  fetchFranchises,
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

  const paginatedData = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return franchises.slice(startIndex, startIndex + pageSize);
  }, [franchises, page, pageSize]);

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
        setPage((prev) => prev - 1);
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
      <div className="relative overflow-hidden rounded-2xl border-2 border-gray-300 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-max w-full table-auto border-separate border-spacing-0 text-sm">
            <thead className="sticky top-0 z-10 bg-gray-100/95 text-gray-800 backdrop-blur">
              <tr>
                <th
                  rowSpan={2}
                  className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-3 text-xs font-semibold uppercase tracking-wide"
                >
                  Franchise No.
                </th>
                <th
                  rowSpan={2}
                  className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-3 text-xs font-semibold uppercase tracking-wide"
                >
                  TODA
                </th>
                <th
                  rowSpan={2}
                  className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide"
                >
                  Date Created
                </th>
                <th
                  rowSpan={2}
                  className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide"
                >
                  Expiration
                </th>
                <th
                  rowSpan={2}
                  className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-3 text-xs font-semibold uppercase tracking-wide"
                >
                  Stat (N/R/E)
                </th>
                <th
                  colSpan={3}
                  className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide"
                >
                  Name
                </th>
                <th
                  colSpan={4}
                  className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide"
                >
                  Address
                </th>
                <th
                  rowSpan={2}
                  className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide"
                >
                  Unit
                </th>
                <th
                  colSpan={6}
                  className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide"
                >
                  Motor
                </th>
                <th
                  rowSpan={2}
                  className="whitespace-nowrap border-b-2 border-gray-300 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide"
                >
                  Actions
                </th>
              </tr>

              <tr>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  Last
                </th>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  First
                </th>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  Middle
                </th>

                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  Zone
                </th>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  Brgy
                </th>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  City
                </th>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  Province
                </th>

                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  Make
                </th>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  Model
                </th>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  Motor no.
                </th>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  Chassis No.
                </th>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  Plate No.
                </th>
                <th className="whitespace-nowrap border-b-2 border-r border-gray-300 px-4 py-2 text-[11px] font-semibold tracking-wide">
                  SC No.
                </th>
              </tr>
            </thead>

            <tbody className="[&>tr:nth-child(even)]:bg-gray-50/50">
              {paginatedData.length === 0 && (
                <tr className="text-center text-gray-400">
                  <td colSpan={19} className="border-b border-gray-300 py-10">
                    No franchise records found.
                  </td>
                </tr>
              )}

              {paginatedData.map((row) => {
                const vehicles = Array.isArray(row.vehicle) ? row.vehicle : [];
                const expiry = resolveExpiry(row);
                const isExpired = isExpiredByDate(expiry);

                return (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-gray-50/80"
                  >
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3">
                      {row.franchise_no}
                    </td>

                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3">
                      {row.toda ?? "-"}
                    </td>

                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3 text-center text-xs">
                      {formatDateOnly(row.created_at)}
                    </td>

                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3 text-center text-xs">
                      {formatDateOnly(expiry)}
                    </td>

                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3 text-center">
                      <div className="inline-flex items-center gap-3">
                        <div className="inline-flex items-center gap-1">
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-md border ${
                              row.status === "New" && !isExpired
                                ? "border-emerald-600 bg-emerald-600"
                                : "border-gray-400 bg-white"
                            }`}
                          >
                            {row.status === "New" && !isExpired && (
                              <span className="text-xs font-bold text-white">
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
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-md border ${
                              row.status === "Renew" && !isExpired
                                ? "border-emerald-600 bg-emerald-600"
                                : "border-gray-400 bg-white"
                            }`}
                          >
                            {row.status === "Renew" && !isExpired && (
                              <span className="text-xs font-bold text-white">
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
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-md border ${
                              isExpired
                                ? "border-red-600 bg-red-600"
                                : "border-gray-400 bg-white"
                            }`}
                          >
                            {isExpired && (
                              <span className="text-xs font-bold text-white">
                                ✓
                              </span>
                            )}
                          </span>
                          <span className="text-xs font-medium text-gray-700">
                            E
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3">
                      {row.last_name}
                    </td>
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3">
                      {row.first_name}
                    </td>
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3">
                      {row.middle_initial}
                    </td>

                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3">
                      {row.zone}
                    </td>
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3">
                      {row.barangay}
                    </td>
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3">
                      {row.city}
                    </td>
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3">
                      {row.province}
                    </td>

                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3 text-center text-xs">
                      {row.unit_no ?? "-"}
                    </td>

                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3 text-xs">
                      {renderVehicleCells(vehicles, "make")}
                    </td>
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3 text-xs">
                      {renderVehicleCells(vehicles, "model")}
                    </td>
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3 text-xs">
                      {renderVehicleCells(vehicles, "motor_no")}
                    </td>
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3 text-xs">
                      {renderVehicleCells(vehicles, "chassis_no")}
                    </td>
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3 text-xs">
                      {renderVehicleCells(vehicles, "plate_no")}
                    </td>
                    <td className="whitespace-nowrap border-b border-r border-gray-300 px-4 py-3 text-xs">
                      {renderVehicleCells(vehicles, "sc_no")}
                    </td>

                    <td className="whitespace-nowrap border-b border-gray-300 px-4 py-3 text-center">
                      <div className="flex justify-center gap-2">
                        {/* VIEW */}
                        <button
                          onClick={() => handleView(row)}
                          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                        >
                          View
                        </button>

                        {/* DELETE */}
                        <button
                          onClick={() => {
                            setFranchiseToDelete(row);
                            setDeleteModalOpen(true);
                          }}
                          className="inline-flex items-center justify-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700"
                        >
                          Delete
                        </button>

                        {/* ✅ CANCEL */}
                        <FranchiseCancelation
                          franchise={row}
                          onSuccess={fetchFranchises}
                        />
                      </div>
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
                    className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white shadow transition hover:bg-blue-700"
                  >
                    Print Franchise
                  </button>

                  <button
                    onClick={() => {
                      onEdit(selectedFranchise);
                      setIsModalOpen(false);
                    }}
                    className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow transition hover:bg-blue-50"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>

            <div id="print-area" className="space-y-6 px-6 py-6 text-sm">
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
                      TODA
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {selectedFranchise.toda ?? "-"}
                    </p>
                  </div>

                  <div className="border-b border-r border-gray-300 px-5 py-4">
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

                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Date Created
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {formatDateOnly(selectedFranchise.created_at)}
                    </p>
                  </div>

                  <div className="border-b border-r border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Expiration
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {formatDateOnly(resolveExpiry(selectedFranchise))}
                    </p>
                  </div>

                  <div className="border-b border-gray-300 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Name
                    </p>
                    <p className="mt-1 text-base font-medium text-gray-900">
                      {selectedFranchise.last_name},{" "}
                      {selectedFranchise.first_name}{" "}
                      {selectedFranchise.middle_initial}
                    </p>
                  </div>

                  <div className="border-b border-r border-gray-300 px-5 py-4 md:col-span-2">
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
            className="rounded border px-4 py-2 text-sm hover:bg-gray-100"
            disabled={isDeleting}
          >
            Cancel
          </button>

          <button
            onClick={confirmDelete}
            className="rounded bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>
    </>
  );
}
