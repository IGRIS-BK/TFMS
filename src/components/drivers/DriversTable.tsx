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
  <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
    <div className="overflow-x-auto">
      <table className="min-w-max w-full text-sm table-auto border-collapse">
        
        {/* HEADER */}
        <thead className="sticky top-0 z-10 bg-gray-100">
          
          {/* TOP HEADER */}
          <tr className="border-b border-gray-300">
            <th rowSpan={2} className="px-4 py-3 text-xs font-semibold uppercase text-gray-700 border-r border-gray-200">
              No.
            </th>

            <th rowSpan={2} className="px-4 py-3 text-xs font-semibold uppercase text-gray-700 border-r border-gray-200">
              Date Applied
            </th>

            <th colSpan={2} className="px-4 py-3 text-xs font-semibold uppercase text-gray-700 border-r border-gray-200 text-center">
              Status
            </th>

            <th colSpan={3} className="px-4 py-3 text-xs font-semibold uppercase text-gray-700 border-r border-gray-200 text-center">
              Name
            </th>

            <th colSpan={4} className="px-4 py-3 text-xs font-semibold uppercase text-gray-700 border-r border-gray-200 text-center">
              Address
            </th>

            <th colSpan={6} className="px-4 py-3 text-xs font-semibold uppercase text-gray-700 border-r border-gray-200 text-center">
              Motor
            </th>

            <th colSpan={2} className="px-4 py-3 text-xs font-semibold uppercase text-gray-700 border-r border-gray-200 text-center">
              Unit
            </th>

            <th colSpan={2} className="px-4 py-3 text-xs font-semibold uppercase text-gray-700 border-r border-gray-200 text-center">
              Occupation
            </th>

            <th colSpan={3} className="px-4 py-3 text-xs font-semibold uppercase text-gray-700 border-r border-gray-200 text-center">
              Ownership
            </th>

            <th rowSpan={2} className="px-4 py-3 text-xs font-semibold uppercase text-gray-700 text-center w-[140px]">
              Actions
            </th>
          </tr>

          {/* SUB HEADER */}
          <tr className="border-b border-gray-300 bg-gray-50">
            {[
              "New", "Renew",
              "Last", "First", "Middle",
              "Zone", "Brgy", "Muni.", "Province",
              "Make", "Model", "Motor No.", "Chassis No.", "Plate No.", "SC No.",
              "1", "2",
              "Operator", "Driver",
              "Single", "Partnership", "Cooperative"
            ].map((label, i) => (
              <th
                key={i}
                className="px-4 py-2 text-[11px] font-semibold text-gray-600 border-r border-gray-200 text-center whitespace-nowrap"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>

        {/* BODY */}
        <tbody className="divide-y divide-gray-200">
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
