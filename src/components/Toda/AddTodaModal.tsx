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

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    const { data, error } = await supabase
      .from("drivers")
      .select(`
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
      prev.includes(id)
        ? prev.filter((d) => d !== id)
        : [...prev, id]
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

  return (
    <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl border border-gray-200">
      
      {/* HEADER */}
      <div className="px-6 py-4 border-b">
        <h2 className="text-xl font-bold text-gray-800">
          Add TODA
        </h2>
        <p className="text-xs text-gray-500">
          Create a TODA and assign drivers
        </p>
      </div>

      {/* BODY */}
      <div className="p-6 space-y-4">

        {/* TODA NAME */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            TODA Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 outline-none"
            placeholder="Enter TODA name"
          />
        </div>

        {/* PRESIDENT */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            President Name
          </label>
          <input
            value={president}
            onChange={(e) => setPresident(e.target.value)}
            className="w-full mt-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 outline-none"
            placeholder="Enter president name"
          />
        </div>

        {/* ROUTE */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            Route
          </label>
          <input
            value={route}
            onChange={(e) => setRoute(e.target.value)}
            className="w-full mt-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 outline-none"
            placeholder="e.g. Bahi–Dili / Dili–Bahi"
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full mt-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 outline-none"
            placeholder="Describe TODA routes or notes"
          />
        </div>

        {/* DRIVER SELECT */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            Assign Drivers
          </label>

          <div className="mt-2 border rounded-xl p-3 max-h-40 overflow-y-auto bg-gray-50">
            {drivers.length === 0 ? (
              <p className="text-sm text-gray-400">No drivers found</p>
            ) : (
              drivers.map((d) => (
                <label
                  key={d.id}
                  className="flex items-center gap-2 text-sm py-1 cursor-pointer hover:bg-white px-2 rounded"
                >
                  <input
                    type="checkbox"
                    checked={selectedDrivers.includes(d.id)}
                    onChange={() => toggleDriver(d.id)}
                  />
                  <span>
                    {d.first_name} {d.last_name}
                  </span>
                  <span className="text-gray-400 text-xs">
                    ({d.franchise_no})
                  </span>
                </label>
              ))
            )}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="flex justify-end gap-2 px-6 py-4 border-t">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-100"
        >
          Cancel
        </button>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save TODA"}
        </button>
      </div>
    </div>
  );
}