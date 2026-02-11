import Driver from "../item/Driver"

type Props = {
  drivers: any[]
  index: number
  onEdit: (driver: any) => void
}

export default function DriversTable({ drivers, onEdit }: Props) {

  const expandedDrivers = drivers.flatMap(driver => {
    const count = Number(driver.driver_applications?.unit_count || 1)

    return Array.from({ length: count }).map((_, index) => ({
      ...driver,
      unit_number: index + 1,
      unique_row_id: `${driver.id}-${index + 1}`
    }))
  })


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

            <th colSpan={2} className="border px-3 py-3 text-center">Unit</th>

            <th colSpan={2} className="border px-3 py-3 text-center">Occupation</th>
            <th colSpan={3} className="border px-3 py-3 text-center">Type of Ownership</th>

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
          {expandedDrivers.length === 0 && (
            <tr>
              <td colSpan={26} className="text-center text-gray-400">
                No drivers found.
              </td>
            </tr>
          )}

          {/* DRIVER ROWS */}
          {expandedDrivers.map((driver, index) => (
            <Driver 
              key={driver.unique_row_id}
              driver={driver} 
              index={index}
              onEdit={onEdit}
            />
          ))}

        </tbody>
      </table>

    </div>
  )
}
