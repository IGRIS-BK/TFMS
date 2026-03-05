import Driver from "../item/Driver";

type Props = {
  drivers: any[];
  onView: (driver: any) => void;
  startIndex?: number;
};

export default function DriversTable({
  drivers,
  onView,
  startIndex = 0,
}: Props) {
  const expandedDrivers = drivers.map((driver) => {
    const unitCount = Number(driver?.driver_applications?.[0]?.unit_count) || 1;

    return {
      ...driver,
      unit_count: unitCount,
      unique_row_id: driver.id,
    };
  });

  return (
    <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-max w-full text-sm table-auto border-separate border-spacing-0">
          <thead className="sticky top-0 z-10 bg-gray-50/90 backdrop-blur">
            <tr className="border-b border-gray-200">
              <th
                rowSpan={2}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap"
              >
                No.
              </th>

              <th
                rowSpan={2}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap"
              >
                Date Applied
              </th>

              <th
                colSpan={2}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center"
              >
                Status
              </th>

              <th
                colSpan={3}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center"
              >
                Name
              </th>

              <th
                colSpan={4}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center"
              >
                Address
              </th>

              <th
                colSpan={6}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center"
              >
                Motor
              </th>

              <th
                colSpan={2}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center"
              >
                Unit
              </th>

              <th
                colSpan={2}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center"
              >
                Occupation
              </th>

              <th
                colSpan={3}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-r border-gray-200 text-center"
              >
                Ownership
              </th>

              <th
                rowSpan={2}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-700 border-b border-gray-200 text-center w-[140px] whitespace-nowrap"
              >
                Actions
              </th>
            </tr>

            <tr className="border-b border-gray-200">
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap">
                New
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap">
                Renew
              </th>

              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Last
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                First
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Middle
              </th>

              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Zone
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Brgy
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Muni.
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Province
              </th>

              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Make
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Model
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Motor No.
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Chassis No.
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Plate No.
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                SC No.
              </th>

              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap">
                1
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap">
                2
              </th>

              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Operator
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 whitespace-nowrap">
                Driver
              </th>

              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap">
                Single
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-r border-gray-200 text-center whitespace-nowrap">
                Partnership
              </th>
              <th className="px-4 py-2 text-[11px] font-semibold tracking-wide text-gray-700 border-b border-gray-200 text-center whitespace-nowrap">
                Cooperative
              </th>
            </tr>
          </thead>

          <tbody className="[&>tr:nth-child(even)]:bg-gray-50/40">
            {expandedDrivers.length === 0 && (
              <tr>
                <td colSpan={26} className="py-10 text-center text-gray-400">
                  No drivers found.
                </td>
              </tr>
            )}

            {expandedDrivers.map((driver, index) => (
              <Driver
                key={driver.unique_row_id}
                driver={driver}
                index={startIndex + index}
                onView={onView}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
