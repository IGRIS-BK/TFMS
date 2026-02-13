export default function FranchiseTable({
  franchises,
  onEdit,
  onDelete,
}: {
  franchises: any[];
  onEdit: (franchise: any) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto border rounded-lg shadow bg-white">
      <table className="min-w-max w-full text-sm border-collapse table-auto">
        <thead className="bg-gray-100 text-gray-800 sticky top-0">
          {/* HEADER ROW 1 */}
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

          {/* HEADER ROW 2 */}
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
          {/* EMPTY STATE */}
          {franchises.length === 0 && (
            <tr className="text-center text-gray-400">
              <td colSpan={15} className="border py-6">
                No franchise records found.
              </td>
            </tr>
          )}

          {/* TABLE ROWS */}
          {franchises.map((row, index) => (
            <tr key={row.id ?? index} className="hover:bg-gray-50">
              <td className="border px-2 py-1">{row.franchise_no ?? "-"}</td>
              <td className="border text-center">
                <input
                  type="checkbox"
                  checked={row.status === "New"}
                  readOnly
                />
              </td>

              <td className="border px-2">{row.last_name ?? "-"}</td>
              <td className="border px-2">{row.first_name ?? "-"}</td>
              <td className="border px-2">{row.middle_initial ?? "-"}</td>

              <td className="border px-2">{row.zone ?? "-"}</td>
              <td className="border px-2">{row.barangay ?? "-"}</td>
              <td className="border px-2">{row.city_province ?? "-"}</td>
              <td className="border px-2">(DEFAULT)</td>

              <td className="border px-2 text-center">{row.unit ?? "-"}</td>

              <td className="border px-2">{row.make ?? "-"}</td>
              <td className="border px-2">{row.model ?? "-"}</td>
              <td className="border px-2">{row.chassis_no ?? "-"}</td>
              <td className="border px-2">{row.plate_no ?? "-"}</td>

              {/* ACTION BUTTONS */}
              <td className="border px-2 py-1 text-center space-x-2">
                <button
                  onClick={() => onEdit(row)}
                  className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Edit
                </button>

                <button
                  onClick={() => onDelete(row.id)}
                  className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
