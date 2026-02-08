export default function DriversTable() {
  return (
    <div className="overflow-x-auto border rounded-lg shadow bg-white">

      <table className="min-w-full text-sm border-collapse">
        <thead className="bg-gray-100 text-gray-800">

          {/* HEADER ROW 1 */}
          <tr>
            <th rowSpan={2} className="border px-3 py-3">No.</th>
            <th rowSpan={2} className="border px-3 py-3">Date Applied</th>

            {/* STATUS */}
            <th colSpan={2} className="border px-3 py-2 text-center">
              Status
            </th>

            {/* NAME */}
            <th colSpan={3} className="border px-3 py-3 text-center">
              Name
            </th>

            {/* ADDRESS */}
            <th colSpan={4} className="border px-3 py-3 text-center">
              Address
            </th>

            {/* MOTOR */}
            <th colSpan={6} className="border px-3 py-3 text-center">
              Motor
            </th>

            {/* OCCUPATION */}
            <th colSpan={2} className="border px-3 py-3 text-center">
              Occupation
            </th>

            {/* OWNERSHIP */}
            <th colSpan={3} className="border px-3 py-3 text-center">
              Type of Ownership
            </th>
          </tr>

          {/* HEADER ROW 2 */}
          <tr>
            {/* STATUS */}
            <th className="border text-xs text-center py-1">New</th>
            <th className="border text-xs text-center py-1">Renew</th>

            {/* NAME */}
            <th className="border text-xs py-1">Last</th>
            <th className="border text-xs py-1">First</th>
            <th className="border text-xs py-1">Middle</th>

            {/* ADDRESS */}
            <th className="border text-xs py-1">Zone</th>
            <th className="border text-xs py-1">Brgy</th>
            <th className="border text-xs py-1">Muni.</th>
            <th className="border text-xs py-1">Province</th>

            {/* MOTOR */}
            <th className="border text-xs py-1">Make</th>
            <th className="border text-xs py-1">Model</th>
            <th className="border text-xs py-1">Motor No.</th>
            <th className="border text-xs py-1">Chassis No.</th>
            <th className="border text-xs py-1">Plate No.</th>
            <th className="border text-xs py-1">SC No.</th>

            {/* OCCUPATION */}
            <th className="border text-xs py-1">Tric. Operator</th>
            <th className="border text-xs py-1">Tric. Driver</th>

            {/* OWNERSHIP */}
            <th className="border text-xs py-1 text-center">Single</th>
            <th className="border text-xs py-1 text-center">Partnership</th>
            <th className="border text-xs py-1 text-center">Cooperative</th>
          </tr>

        </thead>

        <tbody>

          {/* EMPTY STATE */}
          <tr className="text-center text-gray-400">

            <td className="border py-5">—</td>
            <td className="border py-5">—</td>

            {/* STATUS */}
            <td className="border py-5">
              <input type="checkbox" className="h-4 w-4 accent-black mx-auto" />
            </td>
            <td className="border py-5">
              <input type="checkbox" className="h-4 w-4 accent-black mx-auto" />
            </td>

            {/* NAME */}
            <td className="border py-5">—</td>
            <td className="border py-5">—</td>
            <td className="border py-5">—</td>

            {/* ADDRESS */}
            <td className="border py-3">
              <select className="w-full border rounded px-2 py-1 text-xs">
                <option>Zone</option>
              </select>
            </td>

            <td className="border py-3">
              <select className="w-full border rounded px-2 py-1 text-xs">
                <option>Brgy</option>
              </select>
            </td>

            <td className="border py-3">
              <select className="w-full border rounded px-2 py-1 text-xs">
                <option>Muni.</option>
              </select>
            </td>

            <td className="border py-3">
              <select className="w-full border rounded px-2 py-1 text-xs">
                <option>Province</option>
              </select>
            </td>

            {/* MOTOR INPUTS */}
            <td className="border py-3"><input className="w-full border px-1 py-1 text-xs" /></td>
            <td className="border py-3"><input className="w-full border px-1 py-1 text-xs" /></td>
            <td className="border py-3"><input className="w-full border px-1 py-1 text-xs" /></td>
            <td className="border py-3"><input className="w-full border px-1 py-1 text-xs" /></td>
            <td className="border py-3"><input className="w-full border px-1 py-1 text-xs" /></td>
            <td className="border py-3"><input className="w-full border px-1 py-1 text-xs" /></td>

            {/* OCCUPATION */}
            <td className="border py-5">
              <input type="checkbox" className="h-4 w-4 accent-black mx-auto" />
            </td>
            <td className="border py-5">
              <input type="checkbox" className="h-4 w-4 accent-black mx-auto" />
            </td>

            {/* OWNERSHIP */}
            <td className="border py-3 text-center">
              <div className="flex flex-col items-center gap-2">
                <input type="checkbox" className="h-4 w-4 accent-black" />
                <input type="checkbox" className="h-4 w-4 accent-black" />
              </div>
            </td>

            <td className="border py-3 text-center">
              <div className="flex flex-col items-center gap-2">
                <input type="checkbox" className="h-4 w-4 accent-black" />
                <input type="checkbox" className="h-4 w-4 accent-black" />
              </div>
            </td>

            <td className="border py-3 text-center">
              <div className="flex flex-col items-center gap-2">
                <input type="checkbox" className="h-4 w-4 accent-black" />
                <input type="checkbox" className="h-4 w-4 accent-black" />
              </div>
            </td>

          </tr>

        </tbody>
      </table>

    </div>
  )
}
