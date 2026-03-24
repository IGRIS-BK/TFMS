import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no: string;
};

type Props = {
  onClose: () => void;
  onSuccess: () => void;
};

export default function AddTodaModal({ onClose, onSuccess }: Props) {
  const [name, setName] = useState("");
  const [president, setPresident] = useState("");
  const [route, setRoute] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    const { data, error } = await supabase.from("drivers").select(`
        id,
        first_name,
        last_name,
        franchises (franchise_no)
      `);

    if (error) {
      console.error("Fetch drivers error:", error);
      return;
    }

    const formatted =
      data?.map((d: any) => ({
        id: d.id,
        first_name: d.first_name,
        last_name: d.last_name,
        franchise_no: d.franchises?.[0]?.franchise_no || "-",
      })) || [];

    setDrivers(formatted);
  };

  const toggleDriver = (id: string) => {
    setSelectedDrivers((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id],
    );
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      alert("TODA name is required");
      return;
    }

    setLoading(true);

    // 1️⃣ Insert TODA
    const { data: toda, error } = await supabase
      .from("todas")
      .insert({
        name,
        president_name: president,
        route,
        description,
      })
      .select()
      .single();

    if (error || !toda) {
      console.error("Insert TODA error:", error);
      setLoading(false);
      return;
    }

    // 2️⃣ Insert members
    if (selectedDrivers.length > 0) {
      const members = selectedDrivers.map((driver_id) => ({
        toda_id: toda.id,
        driver_id,
      }));

      const { error: memberError } = await supabase
        .from("toda_members")
        .insert(members);

      if (memberError) {
        console.error("Insert members error:", memberError);
      }
    }

    setLoading(false);
    onSuccess();
    onClose();
  };

  const filteredDrivers = drivers.filter((d) => {
    const fullName = `${d.first_name} ${d.last_name}`.toLowerCase();
    const franchise = (d.franchise_no || "").toLowerCase();
    const query = search.toLowerCase();

    return fullName.includes(query) || franchise.includes(query);
  });

  return (
    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-red-500/20 overflow-hidden">
      {/* HEADER */}
      <div className="px-5 py-3 border-b bg-gradient-to-r from-red-600 to-red-500 text-white">
        <h2 className="text-base font-bold tracking-wide">Add TODA</h2>
        <p className="text-[10px] text-red-100">
          Create a TODA and assign drivers
        </p>
      </div>

      {/* BODY */}
      <div className="p-5 space-y-4">
        {/* TODA NAME */}
        <div>
          <label className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">
            TODA Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-xs
           focus:ring-2 focus:ring-red-500 focus:border-red-500
           outline-none transition resize-none shadow-sm"
            placeholder="Enter TODA name"
          />
        </div>

        {/* PRESIDENT */}
        <div>
          <label className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">
            President Name
          </label>
          <input
            value={president}
            onChange={(e) => setPresident(e.target.value)}
            className="w-full mt-1 border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-xs
           focus:ring-2 focus:ring-red-500 focus:border-red-500
           outline-none transition resize-none shadow-sm"
            placeholder="Enter president name"
          />
        </div>

        {/* ROUTE */}
        <div>
          <label className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">
            Route
          </label>
          <input
            value={route}
            onChange={(e) => setRoute(e.target.value)}
            className="w-full mt-1 border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-xs
           focus:ring-2 focus:ring-red-500 focus:border-red-500
           outline-none transition resize-none shadow-sm"
            placeholder="e.g. Bahi–Dili"
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full mt-1 border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-xs
           focus:ring-2 focus:ring-red-500 focus:border-red-500
           outline-none transition resize-none shadow-sm"
            placeholder="Notes..."
          />
        </div>

        {/* DRIVER SELECT */}
        <div>
          <label className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">
            Assign Drivers
          </label>

          <div className="mt-2 border rounded-lg p-2.5 bg-gray-50">
            {/* 🔍 SEARCH BAR */}
            <div className="mb-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search driver or franchise..."
                className="w-full border bg-white rounded-md px-2.5 py-1.5 text-xs
                 focus:ring-2 focus:ring-red-500 focus:border-red-500
                 outline-none shadow-sm"
              />
            </div>

            {/* DRIVER LIST */}
            <div className="max-h-32 overflow-y-auto space-y-1">
              {filteredDrivers.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-2">
                  No drivers found
                </p>
              ) : (
                filteredDrivers.map((d) => (
                  <label
                    key={d.id}
                    className="flex items-center justify-between text-xs py-1.5 px-2 rounded
                     cursor-pointer hover:bg-white transition"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedDrivers.includes(d.id)}
                        onChange={() => toggleDriver(d.id)}
                        className="accent-red-600 scale-90"
                      />
                      <span className="text-gray-700">
                        {d.first_name} {d.last_name}
                      </span>
                    </div>

                    <span className="text-gray-400 text-[10px]">
                      {d.franchise_no ? `(${d.franchise_no})` : ""}
                    </span>
                  </label>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="flex justify-end gap-2 px-5 py-3 border-t bg-gray-50">
        <button
          onClick={onClose}
          className="px-3 py-1.5 rounded-md border border-gray-300 bg-white text-gray-600 text-xs font-medium
           hover:bg-gray-50 hover:border-gray-400 transition shadow-sm"
        >
          Cancel
        </button>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="px-4 py-1.5 rounded-md bg-red-600 text-white text-xs font-semibold
                   hover:bg-red-700 transition disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}
