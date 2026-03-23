import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Props = {
  todaId: string;
  onClose: () => void;
};

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no: string;
};

type Toda = {
  id: string;
  name: string;
  president_name: string | null;
  route: string | null;
  description: string | null;
};

export default function ViewTodaModal({ todaId, onClose }: Props) {
  const [toda, setToda] = useState<Toda | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodaDetails();
  }, [todaId]);

  const fetchTodaDetails = async () => {
    setLoading(true);

    // 1️⃣ Get TODA info
    const { data: todaData } = await supabase
      .from("todas")
      .select("*")
      .eq("id", todaId)
      .single();

    // 2️⃣ Get drivers in TODA
    const { data: members } = await supabase
      .from("toda_members")
      .select(`
        driver_id,
        drivers (
          id,
          first_name,
          last_name,
          franchises (franchise_no)
        )
      `)
      .eq("toda_id", todaId);

    const formattedDrivers =
      members?.map((m: any) => ({
        id: m.drivers.id,
        first_name: m.drivers.first_name,
        last_name: m.drivers.last_name,
        franchise_no:
          m.drivers.franchises?.[0]?.franchise_no || "-",
      })) || [];

    setToda(todaData);
    setDrivers(formattedDrivers);
    setLoading(false);
  };

  return (
    <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border">
      
      {/* HEADER */}
      <div className="px-6 py-4 border-b">
        <h2 className="text-xl font-bold text-gray-800">
          TODA Details
        </h2>
      </div>

      {/* BODY */}
      {loading ? (
        <p className="p-6 text-gray-500">Loading...</p>
      ) : toda ? (
        <div className="p-6 space-y-4">
          
          {/* TODA INFO */}
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              {toda.name}
            </h3>
            <p className="text-sm text-gray-600">
              <strong>President:</strong>{" "}
              {toda.president_name || "-"}
            </p>
            <p className="text-sm text-gray-600">
              <strong>Route:</strong> {toda.route || "-"}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {toda.description || "No description"}
            </p>
          </div>

          {/* DRIVERS */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Drivers ({drivers.length})
            </h4>

            <div className="border rounded-xl max-h-48 overflow-y-auto">
              {drivers.length === 0 ? (
                <p className="p-3 text-sm text-gray-400">
                  No drivers assigned
                </p>
              ) : (
                drivers.map((d) => (
                  <div
                    key={d.id}
                    className="flex justify-between px-4 py-2 border-b text-sm"
                  >
                    <span>
                      {d.first_name} {d.last_name}
                    </span>
                    <span className="text-gray-400">
                      {d.franchise_no}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        <p className="p-6 text-red-500">TODA not found</p>
      )}

      {/* FOOTER */}
      <div className="flex justify-end px-6 py-4 border-t">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg border hover:bg-gray-100"
        >
          Close
        </button>
      </div>
    </div>
  );
}