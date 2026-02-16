import { useEffect, useState } from "react";
import supabase from "@/lib/supabase";

export default function FranchiseTable() {
  const [franchises, setFranchises] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
 


  useEffect(() => {
    const fetchFranchises = async () => {
      const { data, error } = await supabase
        .from("franchises")
        .select(`
          id,
          franchise_no,
          status,
          drivers (
            first_name,
            last_name,
            middle_initial,
            driver_addresses (
              zone,
              barangay,
              municipal,
              province
            ),
            driver_vehicles (
              make,
              model,
              chassis_no,
              plate_no
            )
          )
        `);

      if (error) {
        console.error("FETCH ERROR:", error);
        setLoading(false);
        return;
      }

      const formatted = (data ?? []).map((row: any) => {
        const driver = row.drivers?.[0];
        const address = driver?.driver_addresses?.[0];
        const vehicle = driver?.driver_vehicles?.[0];

        return {
          id: row.id,
          franchise_no: row.franchise_no ?? "-",
          status: row.status ?? "-",

          last_name: driver?.last_name ?? "-",
          first_name: driver?.first_name ?? "-",
          middle_initial: driver?.middle_initial ?? "-",

          zone: address?.zone ?? "-",
          barangay: address?.barangay ?? "-",
          city_province:
            address?.municipal && address?.province
              ? `${address.municipal}, ${address.province}`
              : "-",

          make: vehicle?.make ?? "-",
          model: vehicle?.model ?? "-",
          chassis_no: vehicle?.chassis_no ?? "-",
          plate_no: vehicle?.plate_no ?? "-",

          unit: row.franchise_no ?? "-",
        };
      });

      setFranchises(formatted);
      setLoading(false);
    };

    fetchFranchises();
  }, []);

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  return (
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
              <td colSpan={14} className="border py-6">
                No franchise records found.
              </td>
            </tr>
          )}

          {franchises.map((row, index) => (
            <tr key={row.id ?? index} className="hover:bg-gray-50">
              <td className="border px-2 py-1">{row.franchise_no}</td>

              <td className="border text-center">
                <input
                  type="checkbox"
                  checked={row.status === "New"}
                  readOnly
                />
              </td>

              <td className="border px-2">{row.last_name}</td>
              <td className="border px-2">{row.first_name}</td>
              <td className="border px-2">{row.middle_initial}</td>

              <td className="border px-2">{row.zone}</td>
              <td className="border px-2">{row.barangay}</td>
              <td className="border px-2">{row.city_province}</td>
              <td className="border px-2">(DEFAULT)</td>

              <td className="border px-2 text-center">{row.unit}</td>

              <td className="border px-2">{row.make}</td>
              <td className="border px-2">{row.model}</td>
              <td className="border px-2">{row.chassis_no}</td>
              <td className="border px-2">{row.plate_no}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
