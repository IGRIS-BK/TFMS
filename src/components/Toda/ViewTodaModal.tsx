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
      .select(
        `
        driver_id,
        drivers (
          id,
          first_name,
          last_name,
          franchises (franchise_no)
        )
      `,
      )
      .eq("toda_id", todaId);

    const formattedDrivers =
      members?.map((m: any) => ({
        id: m.drivers.id,
        first_name: m.drivers.first_name,
        last_name: m.drivers.last_name,
        franchise_no: m.drivers.franchises?.[0]?.franchise_no || "-",
      })) || [];

    setToda(todaData);
    setDrivers(formattedDrivers);
    setLoading(false);
  };

  return (
    <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-red-500/20 overflow-hidden">
      {/* HEADER */}
      <div className="px-5 py-3 border-b bg-gradient-to-r from-red-600 to-red-500 text-white">
        <h2 className="text-base font-bold tracking-wide">TODA Details</h2>
        <p className="text-[10px] text-red-100">
          View TODA information and assigned drivers
        </p>
      </div>

      {/* BODY */}
      {loading ? (
        <p className="p-5 text-xs text-gray-500">Loading...</p>
      ) : toda ? (
        <div className="p-5 space-y-4">
          {/* TODA INFO */}
          <div className="border border-gray-200 rounded-xl p-3 bg-gray-50">
            <h3 className="text-sm font-bold text-gray-800 mb-2">
              {toda.name}
            </h3>

            <div className="space-y-1 text-xs text-gray-600">
              <p>
                <span className="font-semibold text-gray-700">President:</span>{" "}
                {toda.president_name || "-"}
              </p>

              <p>
                <span className="font-semibold text-gray-700">Route:</span>{" "}
                {toda.route || "-"}
              </p>

              <p className="text-gray-500 mt-1">
                {toda.description || "No description"}
              </p>
            </div>
          </div>

          {/* DRIVERS */}
          <div className="rounded-2xl border-2 border-red-500/30 bg-white shadow-md">
            {/* HEADER */}
            <div className="px-4 py-3 border-b bg-gradient-to-r from-red-600 to-red-500 text-white rounded-t-2xl flex justify-between items-center">
              <h4 className="text-xs font-semibold uppercase tracking-wide">
                Operators
              </h4>

              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded">
                {drivers.length}
              </span>
            </div>

            {/* LIST */}
            <div className="max-h-44 overflow-y-auto bg-gray-50">
              {drivers.length === 0 ? (
                <p className="p-4 text-xs text-gray-400 text-center">
                  No drivers assigned
                </p>
              ) : (
                drivers.map((d, index) => (
                  <div
                    key={d.id}
                    className={`flex justify-between items-center px-4 py-2 text-xs
            border-b last:border-none transition
            ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}
            hover:bg-red-50`}
                  >
                    {/* NAME */}
                    <span className="text-gray-800 font-medium">
                      {d.first_name} {d.last_name}
                    </span>

                    {/* FRANCHISE BADGE */}
                    <span className="text-[10px] bg-gray-200 text-gray-700 px-2 py-0.5 rounded">
                      {d.franchise_no || "-"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        <p className="p-5 text-xs text-red-500">TODA not found</p>
      )}

      {/* FOOTER */}
      <div className="flex justify-end px-5 py-3 border-t bg-gray-50">
        <button
          onClick={onClose}
          className="px-3 py-1.5 rounded-md border border-gray-300 bg-white text-gray-600 text-xs font-medium
                   hover:bg-gray-50 hover:border-gray-400 transition shadow-sm"
        >
          Close
        </button>
      </div>
    </div>
  );
}
