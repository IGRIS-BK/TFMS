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

function formatDateOnly(date: string | null): string {
  if (!date) return "-";
  return new Date(date).toISOString().split("T")[0];
}

function getExpirationDate(createdAt: string | null): string {
  if (!createdAt) return "-";
  const date = new Date(createdAt);
  date.setFullYear(date.getFullYear() + 3);
  return date.toISOString().split("T")[0];
}

function mapRowToFranchise(row: FranchiseRow): Franchise {
  return {
    id: parseInt(row.id),
    franchiseNo: row.franchise_no,
    driverName:
      `${row.first_name} ${row.middle_initial || ""} ${row.last_name}`.trim(),
    driver: {
      fullAddress: `${row.zone}, ${row.barangay}, ${row.city}, ${row.province}`,
      driver_vehicles: row.vehicle, // keep as array
    },
    plateNo: row.vehicle.length > 0 ? row.vehicle[0].plate_no ?? "" : "",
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
  const [pageSize, setPageSize] = useState(10);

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
      <div className="overflow-x-auto border border-gray-200 rounded-xl shadow-sm bg-white p-2">
        <table className="min-w-max w-full text-sm border-collapse table-auto">
          <thead className="bg-gray-100 text-gray-800 sticky top-0">
            <tr>
              <th rowSpan={2} className="border px-3 py-2">
                Franchise No.
              </th>
              <th rowSpan={2} className="border px-3 py-2 text-center">
                Date Created
              </th>
              <th rowSpan={2} className="border px-3 py-2 text-center">
                Expiration
              </th>
              <th rowSpan={2} className="border px-3 py-2">
                Stat (N/R/E)
              </th>
              <th colSpan={3} className="border px-3 py-2 text-center">
                Name
              </th>
              <th colSpan={4} className="border px-3 py-2 text-center">
                Address
              </th>
              <th rowSpan={2} className="border px-3 py-2 text-center">
                Unit
              </th>
              <th colSpan={5} className="border px-3 py-2 text-center">
                Motor
              </th>
              <th rowSpan={2} className="border px-3 py-2 text-center">
                Actions
              </th>
            </tr>

            <tr>
              <th className="border text-xs px-2">Last</th>
              <th className="border text-xs px-2">First</th>
              <th className="border text-xs px-2">Middle</th>

              <th className="border text-xs px-2">Zone</th>
              <th className="border text-xs px-2">Brgy</th>
              <th className="border text-xs px-2">City</th>
              <th className="border text-xs px-2">Province</th>

              <th className="border text-xs px-2">Make</th>
              <th className="border text-xs px-2">Model</th>
              <th className="border text-xs px-2">Motor no.</th>
              <th className="border text-xs px-2">Chassis No.</th>
              <th className="border text-xs px-2">Plate No.</th>
            </tr>
          </thead>

          <tbody>
            {paginatedData.length === 0 && (
              <tr className="text-center text-gray-400">
                <td colSpan={17} className="border py-6">
                  No franchise records found.
                </td>
              </tr>
            )}

            {paginatedData.map((row) => {
              return (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="border px-2 py-1">{row.franchise_no}</td>
                  <td className="border px-2 text-xs text-center">
                    {formatDateOnly(row.created_at)}
                  </td>
                  <td className="border px-2 text-xs text-center">
                    {formatDateOnly(
                      row.expires_at ?? getExpirationDate(row.created_at),
                    )}
                  </td>

                  <td className="border text-center space-x-3">
                    {(() => {
                      const expiry =
                        row.expires_at ?? getExpirationDate(row.created_at);
                      const isExpired =
                        !!expiry &&
                        new Date(expiry).getTime() < new Date().getTime();

                      return (
                        <>
                          <span
                            className={`inline-flex items-center justify-center w-4 h-4 border rounded 
            ${
              row.status === "New" && !isExpired
                ? "bg-green-600 border-green-600"
                : "border-gray-400"
            }`}
                          >
                            {row.status === "New" && !isExpired && (
                              <span className="text-white text-xs font-bold">
                                ✓
                              </span>
                            )}
                          </span>
                          <span>N</span>

                          <span
                            className={`inline-flex items-center justify-center w-4 h-4 border rounded
            ${
              row.status === "Renew" && !isExpired
                ? "bg-green-600 border-green-600"
                : "border-gray-400"
            }`}
                          >
                            {row.status === "Renew" && !isExpired && (
                              <span className="text-white text-xs font-bold">
                                ✓
                              </span>
                            )}
                          </span>
                          <span>R</span>

                          <span
                            className={`inline-flex items-center justify-center w-4 h-4 border rounded
            ${isExpired ? "bg-red-600 border-red-600" : "border-gray-400"}`}
                          >
                            {isExpired && (
                              <span className="text-white text-xs font-bold">
                                ✓
                              </span>
                            )}
                          </span>
                          <span>E</span>
                        </>
                      );
                    })()}
                  </td>

                  <td className="border px-2">{row.last_name}</td>
                  <td className="border px-2">{row.first_name}</td>
                  <td className="border px-2">{row.middle_initial}</td>

                  <td className="border px-2">{row.zone}</td>
                  <td className="border px-2">{row.barangay}</td>
                  <td className="border px-2">{row.city}</td>
                  <td className="border px-2">{row.province}</td>

                  <td className="border px-2 py-2 text-center text-xs">
                    {row.unit_no ?? "-"}
                  </td>

                  {/* ✅ Show all vehicles concatenated */}
                  <td className="border px-2 text-xs">
                    {row.vehicle.length > 0
                      ? row.vehicle.map((v) => v.make).join(", ")
                      : "-"}
                  </td>
                  <td className="border px-2 text-xs">
                    {row.vehicle.length > 0
                      ? row.vehicle.map((v) => v.model).join(", ")
                      : "-"}
                  </td>
                  <td className="border px-2 text-xs">
                    {row.vehicle.length > 0
                      ? row.vehicle.map((v) => v.motor_no).join(", ")
                      : "-"}
                  </td>
                  <td className="border px-2 text-xs">
                    {row.vehicle.length > 0
                      ? row.vehicle.map((v) => v.chassis_no).join(", ")
                      : "-"}
                  </td>
                  <td className="border px-2 text-xs">
                    {row.vehicle.length > 0
                      ? row.vehicle.map((v) => v.plate_no).join(", ")
                      : "-"}
                  </td>

                  <td className="border px-2 text-center space-x-2">
                    <button
                      onClick={() => handleView(row)}
                      className="bg-blue-500 text-white px-3 py-1 rounded text-xs"
                    >
                      View
                    </button>

                    <button
                      onClick={() => {
                        setFranchiseToDelete(row);
                        setDeleteModalOpen(true);
                      }}
                      className="bg-red-500 text-white px-3 py-1 rounded text-xs"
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
                  {formatDateOnly(selectedFranchise.expires_at)}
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

                {selectedFranchise.vehicle.length > 0 ? (
                  selectedFranchise.vehicle.map((v, idx) => (
                    <div
                      key={v.id || idx}
                      className="space-y-2 border-b border-gray-200 pb-2"
                    >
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