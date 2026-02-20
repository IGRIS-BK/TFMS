import { useState, type ReactNode } from "react";
import Modal from "@/components/ui/Modal";
import TablePagination from "@/components/ui/TablePagination";

export type FranchiseRow = {
  city: ReactNode;
  province: ReactNode;
  unit_no: any;
  unit_count: any;
  id: string;
  driver_id: string | null;

  franchise_no: string;
  status: string;

  last_name: string;
  first_name: string;
  middle_initial: string;

  zone: string;
  barangay: string;

  unit: string;

  vehicle?: {
    make: string | null;
    model: string | null;
    chassis_no: string | null;
    plate_no: string | null;
  } | null;
};

type Props = {
  franchises: FranchiseRow[];
  onEdit: (row: FranchiseRow) => void;
  onDelete: (id: string) => void | Promise<void>;
  onStatusChange: (id: string, status: "New" | "Renew") => void;
};

export default function FranchiseTable({
  franchises,
  onEdit,
  onDelete,
}: Props) {
  const [selectedFranchise, setSelectedFranchise] =
    useState<FranchiseRow | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ✅ PAGINATION STATE (UPDATED)
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15); // dynamic now

  const total = franchises.length;
  const totalPages = Math.ceil(total / pageSize);

  const startIndex = (page - 1) * pageSize;
  const paginatedData = franchises.slice(startIndex, startIndex + pageSize);

  const handleView = (franchise: FranchiseRow) => {
    setSelectedFranchise(franchise);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="overflow-x-auto border rounded-lg shadow bg-white">
        <table className="min-w-max w-full text-sm border-collapse table-auto">
          <thead className="bg-gray-100 text-gray-800 sticky top-0">
            <tr>
              <th rowSpan={2} className="border px-3 py-2">
                Franchise No.
              </th>
              <th rowSpan={2} className="border px-3 py-2">
                Stat (N/R)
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
              <th colSpan={4} className="border px-3 py-2 text-center">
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
              <th className="border text-xs px-2">Chassis No.</th>
              <th className="border text-xs px-2">Plate No.</th>
            </tr>
          </thead>

          <tbody>
            {paginatedData.length === 0 && (
              <tr className="text-center text-gray-400">
                <td colSpan={15} className="border py-6">
                  No franchise records found.
                </td>
              </tr>
            )}

            {paginatedData.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50">
                <td className="border px-2 py-1">{row.franchise_no}</td>

                <td className="border text-center space-x-3">
                  <span
                    className={`inline-flex items-center justify-center w-4 h-4 border rounded 
                      ${
                        row.status === "New"
                          ? "bg-green-600 border-green-600"
                          : "border-gray-400"
                      }`}
                  >
                    {row.status === "New" && (
                      <span className="text-white text-xs font-bold">✓</span>
                    )}
                  </span>
                  <span>N</span>

                  <span
                    className={`inline-flex items-center justify-center w-4 h-4 border rounded
                      ${
                        row.status === "Renew"
                          ? "bg-green-600 border-green-600"
                          : "border-gray-400"
                      }`}
                  >
                    {row.status === "Renew" && (
                      <span className="text-white text-xs font-bold">✓</span>
                    )}
                  </span>
                  <span>R</span>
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

                <td className="border px-2 text-xs">
                  {row.vehicle?.make ?? "-"}
                </td>
                <td className="border px-2 text-xs">
                  {row.vehicle?.model ?? "-"}
                </td>
                <td className="border px-2 text-xs">
                  {row.vehicle?.chassis_no ?? "-"}
                </td>
                <td className="border px-2 text-xs">
                  {row.vehicle?.plate_no ?? "-"}
                </td>

                <td className="border px-2 text-center space-x-2">
                  <button
                    onClick={() => handleView(row)}
                    className="bg-blue-500 text-white px-3 py-1 rounded text-xs"
                  >
                    View
                  </button>

                  <button
                    onClick={() => onDelete(row.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded text-xs"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ PAGINATION UI */}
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
                onClick={() => {
                  onEdit(selectedFranchise);
                  setIsModalOpen(false);
                }}
                className="bg-white text-blue-700 px-4 py-1 rounded shadow text-sm font-medium"
              >
                Edit
              </button>
            </div>

            <div className="px-6 py-6 space-y-6 text-sm">
              <div>
                <h3 className="text-blue-800 font-semibold text-lg mb-3">
                  Vehicle Information
                </h3>

                {selectedFranchise.vehicle ? (
                  <div className="space-y-2">
                    <p>
                      <strong>Make:</strong> {selectedFranchise.vehicle.make}
                    </p>
                    <p>
                      <strong>Model:</strong> {selectedFranchise.vehicle.model}
                    </p>
                    <p>
                      <strong>Plate No:</strong>{" "}
                      {selectedFranchise.vehicle.plate_no}
                    </p>
                    <p>
                      <strong>Chassis No:</strong>{" "}
                      {selectedFranchise.vehicle.chassis_no}
                    </p>
                  </div>
                ) : (
                  <p>-</p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
