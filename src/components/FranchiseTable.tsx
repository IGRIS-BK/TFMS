import { useState } from "react";
import Modal from "@/components/ui/Modal";

export type FranchiseRow = {
  unit_no: any;
  unit_count: any;
  id: string;
  driver_id: string | null; // ✅ ADD THIS

  franchise_no: string;
  status: string;

  last_name: string;
  first_name: string;
  middle_initial: string;

  zone: string;
  barangay: string;
  city_province: string;

  unit: string;

  vehicles: {
    make: string;
    model: string;
    chassis_no: string;
    plate_no: string;
  }[];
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
              <th className="border text-xs px-2">City/Province</th>
              <th className="border text-xs px-2">(DEFAULT)</th>

              <th className="border text-xs px-2">Make</th>
              <th className="border text-xs px-2">Model</th>
              <th className="border text-xs px-2">Chassis No.</th>
              <th className="border text-xs px-2">Plate No.</th>
            </tr>
          </thead>

          <tbody>
            {franchises.length === 0 && (
              <tr className="text-center text-gray-400">
                <td colSpan={15} className="border py-6">
                  No franchise records found.
                </td>
              </tr>
            )}

            {franchises.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50">
                <td className="border px-2 py-1">{row.franchise_no}</td>

                <td className="border text-center space-x-3">
                  {/* NEW */}
                  <span
                    className={`inline-flex items-center justify-center w-4 h-4 border rounded 
      ${row.status === "New" ? "bg-green-600 border-green-600" : "border-gray-400"}
    `}
                  >
                    {row.status === "New" && (
                      <span className="text-white text-xs font-bold">✓</span>
                    )}
                  </span>
                  <span>N</span>

                  {/* RENEW */}
                  <span
                    className={`inline-flex items-center justify-center w-4 h-4 border rounded
      ${row.status === "Renew" ? "bg-green-600 border-green-600" : "border-gray-400"}
    `}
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
                <td className="border px-2">{row.city_province}</td>
                <td className="border px-2">(DEFAULT)</td>

                <td className="border px-2 py-2 align-top text-xs text-center">
                  {row.vehicles?.length ? (
                    <div className="font-semibold">
                      {row.vehicles.map((_, i: number) => (
                        <div key={i}>Unit {i + 1}</div>
                      ))}
                    </div>
                  ) : (
                    "-"
                  )}
                </td>
                <td className="border px-2 py-2 align-top text-xs">
                  {row.vehicles?.length ? (
                    <div className="space-y-1">
                      {row.vehicles.map((v: any, i: number) => (
                        <div key={i}>
                          {v.make || "-"}
                        </div>
                      ))}
                    </div>
                  ) : (
                    "-"
                  )}
                </td>

                <td className="border px-2 py-2 align-top text-xs">
                  {row.vehicles?.length ? (
                    <div className="space-y-1">
                      {row.vehicles.map((v: any, i: number) => (
                        <div key={i}>{v.model || "-"}</div>
                      ))}
                    </div>
                  ) : (
                    "-"
                  )}
                </td>

                <td className="border px-2 py-2 align-top text-xs">
                  {row.vehicles?.length ? (
                    <div className="space-y-1">
                      {row.vehicles.map((v: any, i: number) => (
                        <div key={i}>{v.chassis_no || "-"}</div>
                      ))}
                    </div>
                  ) : (
                    "-"
                  )}
                </td>

                <td className="border px-2 py-2 align-top text-xs">
                  {row.vehicles?.length ? (
                    <div className="space-y-1">
                      {row.vehicles.map((v: any, i: number) => (
                        <div key={i}>{v.plate_no || "-"}</div>
                      ))}
                    </div>
                  ) : (
                    "-"
                  )}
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

      <Modal isopen={isModalOpen} setonOpen={setIsModalOpen}>
        {selectedFranchise && (
          <div className="max-h-[80vh] overflow-y-auto rounded-xl">
            {/* BLUE HEADER */}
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
              {/* DRIVER INFORMATION */}
              <div>
                <h3 className="text-blue-800 font-semibold text-lg mb-3">
                  Driver Information
                </h3>

                <div className="space-y-2">
                  <p>
                    <strong>Last Name:</strong> {selectedFranchise.last_name}
                  </p>
                  <p>
                    <strong>First Name:</strong> {selectedFranchise.first_name}
                  </p>
                  <p>
                    <strong>Middle Initial:</strong>{" "}
                    {selectedFranchise.middle_initial}
                  </p>
                </div>
              </div>

              <hr />

              {/* ADDRESS INFORMATION */}
              <div>
                <h3 className="text-blue-800 font-semibold text-lg mb-3">
                  Address Information
                </h3>

                <div className="space-y-2">
                  <p>
                    <strong>Zone:</strong> {selectedFranchise.zone}
                  </p>
                  <p>
                    <strong>Barangay:</strong> {selectedFranchise.barangay}
                  </p>
                  <p>
                    <strong>City / Province:</strong>{" "}
                    {selectedFranchise.city_province}
                  </p>
                </div>
              </div>

              <hr />

              {/* VEHICLE INFORMATION */}
              <div>
                <h3 className="text-blue-800 font-semibold text-lg mb-3">
                  Vehicle Information
                </h3>

                <div className="space-y-2">
                  {selectedFranchise.vehicles?.length ? (
                    selectedFranchise.vehicles.map((v, i) => (
                      <div key={i} className="mb-3">
                        <p>
                          <strong>Make:</strong> {v.make}
                        </p>
                        <p>
                          <strong>Model:</strong> {v.model}
                        </p>
                        <p>
                          <strong>Plate No:</strong> {v.plate_no}
                        </p>
                        <p>
                          <strong>Chassis No:</strong> {v.chassis_no}
                        </p>
                        {i !== selectedFranchise.vehicles.length - 1 && (
                          <hr className="my-2" />
                        )}
                      </div>
                    ))
                  ) : (
                    <p>-</p>
                  )}
                </div>
              </div>

              <hr />

              {/* FRANCHISE INFO */}
              <div>
                <h3 className="text-blue-800 font-semibold text-lg mb-3">
                  Franchise Information
                </h3>

                <div className="space-y-2">
                  <p>
                    <strong>Franchise No:</strong>{" "}
                    {selectedFranchise.franchise_no}
                  </p>
                  <p>
                    <strong>Status:</strong> {selectedFranchise.status}
                  </p>
                  <p>
                    <strong>Unit:</strong> {selectedFranchise.unit}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
