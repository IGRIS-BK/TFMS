import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Archives() {
  const [archives, setArchives] = useState<any[]>([]);

  async function loadArchives() {
    const { data, error } = await supabase
      .from("franchise_cancellations")
      .select("*")
      .order("cancelled_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setArchives(data || []);
  }

  useEffect(() => {
    loadArchives();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Archived Franchises</h1>

      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Franchise No</th>
              <th className="p-3 text-left">Driver</th>
              <th className="p-3 text-left">Reason</th>
              <th className="p-3 text-left">Date Cancelled</th>
            </tr>
          </thead>

          <tbody>
            {archives.map((a) => (
              <tr key={a.id} className="border-t">
                <td className="p-3">{a.franchise_no}</td>
                <td className="p-3">{a.driver_name}</td>
                <td className="p-3">{a.cancellation_reason}</td>
                <td className="p-3">
                  {new Date(a.cancelled_at).toLocaleDateString()}
                </td>
              </tr>
            ))}

            {archives.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center p-6 text-gray-400">
                  No archived records
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}