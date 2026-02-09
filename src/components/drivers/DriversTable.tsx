export default function DriversTable({
  drivers,
  onEdit,
  onDelete,
}: {
  drivers: any[]
  onEdit: (driver: any) => void
  onDelete: (id: number) => void
}) {

  return (
    <div className="overflow-x-auto border rounded-lg shadow bg-white">

      <table className="min-w-max w-full text-sm border-collapse table-auto">
        <thead className="bg-gray-100 text-gray-800 sticky top-0">

  {/* HEADER ROW 1 */}
  <tr>
    <th rowSpan={2} className="border px-3 py-3 whitespace-nowrap">No.</th>
    <th rowSpan={2} className="border px-3 py-3 whitespace-nowrap">Date Applied</th>

    <th colSpan={2} className="border px-3 py-2 text-center">Status</th>
    <th colSpan={3} className="border px-3 py-3 text-center">Name</th>
    <th colSpan={4} className="border px-3 py-3 text-center">Address</th>
    <th colSpan={6} className="border px-3 py-3 text-center">Motor</th>

    {/* UNIT */}
    <th colSpan={2} className="border px-3 py-3 text-center">Unit</th>

    <th colSpan={2} className="border px-3 py-3 text-center">Occupation</th>
    <th colSpan={3} className="border px-3 py-3 text-center">Type of Ownership</th>

    {/* ACTIONS */}
    <th rowSpan={2} className="border px-3 py-3 text-center whitespace-nowrap w-[140px]">
      Actions
    </th>
  </tr>

  {/* HEADER ROW 2 */}
  <tr>
    <th className="border text-xs text-center py-1">New</th>
    <th className="border text-xs text-center py-1">Renew</th>

    <th className="border text-xs py-1">Last</th>
    <th className="border text-xs py-1">First</th>
    <th className="border text-xs py-1">Middle</th>

    <th className="border text-xs py-1">Zone</th>
    <th className="border text-xs py-1">Brgy</th>
    <th className="border text-xs py-1">Muni.</th>
    <th className="border text-xs py-1">Province</th>

    <th className="border text-xs py-1">Make</th>
    <th className="border text-xs py-1">Model</th>
    <th className="border text-xs py-1">Motor No.</th>
    <th className="border text-xs py-1">Chassis No.</th>
    <th className="border text-xs py-1">Plate No.</th>
    <th className="border text-xs py-1">SC No.</th>

    <th className="border text-xs text-center py-1">1</th>
    <th className="border text-xs text-center py-1">2</th>

    <th className="border text-xs py-1">Tric. Operator</th>
    <th className="border text-xs py-1">Tric. Driver</th>

    <th className="border text-xs text-center py-1">Single</th>
    <th className="border text-xs text-center py-1">Partnership</th>
    <th className="border text-xs text-center py-1">Cooperative</th>
  </tr>

</thead>


        <tbody>

          {/* EMPTY STATE */}
          {drivers.length === 0 && (
            <tr className="text-center text-gray-400">
              <td colSpan={26} className="border py-8">
                No drivers found.
              </td>
            </tr>
          )}

          {/* DRIVER ROWS */}
          {drivers.map((driver, index) => (
            <tr key={driver.id ?? index} className="hover:bg-gray-50">

              <td className="border px-2 py-2 whitespace-nowrap">
                {driver.no ?? index + 1}
              </td>

              <td className="border px-2 py-2 whitespace-nowrap">
                {driver.created_at ? new Date(driver.created_at).toLocaleDateString() : "-"}
              </td>

              <td className="border text-center">
                <input type="checkbox" checked={driver.status === "New"} readOnly />
              </td>
              <td className="border text-center">
                <input type="checkbox" checked={driver.status === "Renew"} readOnly />
              </td>

              <td className="border px-2 whitespace-nowrap">{driver.last_name ?? "-"}</td>
              <td className="border px-2 whitespace-nowrap">{driver.first_name ?? "-"}</td>
              <td className="border px-2 whitespace-nowrap">{driver.middle_initial ?? "-"}</td>

              <td className="border px-2 whitespace-nowrap">{driver.zone ?? "-"}</td>
              <td className="border px-2 whitespace-nowrap">{driver.barangay ?? "-"}</td>
              <td className="border px-2 whitespace-nowrap">Gasan</td>
              <td className="border px-2 whitespace-nowrap">Marinduque</td>

              <td className="border px-2 whitespace-nowrap">{driver.make ?? "-"}</td>
              <td className="border px-2 whitespace-nowrap">{driver.model ?? "-"}</td>
              <td className="border px-2 whitespace-nowrap">{driver.motor_no ?? "-"}</td>
              <td className="border px-2 whitespace-nowrap">{driver.chassis_no ?? "-"}</td>
              <td className="border px-2 whitespace-nowrap">{driver.plate_no ?? "-"}</td>
              <td className="border px-2 whitespace-nowrap">{driver.sc_no ?? "-"}</td>

              {/* UNIT */}
              <td className="border text-center">
                <input type="checkbox" checked={driver.unit === "1"} readOnly />
              </td>

              <td className="border text-center">
                <input type="checkbox" checked={driver.unit === "2"} readOnly />
              </td>

              {/* OCCUPATION */}
              <td className="border text-center">
                <input type="checkbox" checked={driver.occupation === "Tric. Operator"} readOnly />
              </td>
              <td className="border text-center">
                <input type="checkbox" checked={driver.occupation === "Tric. Driver"} readOnly />
              </td>

              {/* OWNERSHIP */}
              <td className="border text-center">
                <input type="checkbox" checked={driver.ownership === "Single"} readOnly />
              </td>
              <td className="border text-center">
                <input type="checkbox" checked={driver.ownership === "Partnership"} readOnly />
              </td>
              <td className="border text-center">
                <input type="checkbox" checked={driver.ownership === "Cooperative"} readOnly />
              </td>

              {/* ✅ ACTION BUTTONS */}
              <td className="border px-2 py-2 text-center space-x-2">

              <button
              onClick={() => onEdit(driver)}
              className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
              >
               Edit
             </button>

              <button
              onClick={() => onDelete(driver.id)}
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
  )
}
