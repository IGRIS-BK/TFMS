import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Props = {
  todaId: string;
  onClose: () => void;
  onSuccess: () => void;
};

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no: string;
};

export default function EditTodaModal({ todaId, onClose, onSuccess }: Props) {
  const [name, setName] = useState("");
  const [president, setPresident] = useState("");
  const [route, setRoute] = useState("");
  const [description, setDescription] = useState("");

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [todaId]);

  const fetchData = async () => {
    // 1️⃣ Get TODA info
    const { data: toda } = await supabase
      .from("todas")
      .select("*")
      .eq("id", todaId)
      .single();

    if (toda) {
      setName(toda.name || "");
      setPresident(toda.president_name || "");
      setRoute(toda.route || "");
      setDescription(toda.description || "");
    }

    // 2️⃣ Get all drivers
    const { data: driverData } = await supabase.from("drivers").select(`
        id,
        first_name,
        last_name,
        franchises (franchise_no)
      `);

    const formattedDrivers =
      driverData?.map((d: any) => ({
        id: d.id,
        first_name: d.first_name,
        last_name: d.last_name,
        franchise_no: d.franchises?.[0]?.franchise_no || "-",
      })) || [];

    setDrivers(formattedDrivers);

    // 3️⃣ Get current members
    const { data: members } = await supabase
      .from("toda_members")
      .select("driver_id")
      .eq("toda_id", todaId);

    setSelectedDrivers(members?.map((m) => m.driver_id) || []);
  };

  const toggleDriver = (id: string) => {
    setSelectedDrivers((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id],
    );
  };

  const handleUpdate = async () => {
    setLoading(true);

    // 1️⃣ Update TODA
    const { error } = await supabase
      .from("todas")
      .update({
        name,
        president_name: president,
        route,
        description,
      })
      .eq("id", todaId);

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    // 2️⃣ Delete old members
    await supabase.from("toda_members").delete().eq("toda_id", todaId);

    // 3️⃣ Insert new members
    if (selectedDrivers.length > 0) {
      const members = selectedDrivers.map((driver_id) => ({
        toda_id: todaId,
        driver_id,
      }));

      await supabase.from("toda_members").insert(members);
    }

    setLoading(false);
    onSuccess();
    onClose();
  };

  return (
    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-red-500/20 overflow-hidden">
      {/* HEADER */}
      <div className="px-5 py-3 border-b bg-gradient-to-r from-red-600 to-red-500 text-white">
        <h2 className="text-base font-bold tracking-wide">Edit TODA</h2>
        <p className="text-[10px] text-red-100">
          Update TODA information and assigned drivers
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
                     outline-none transition"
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
                     outline-none transition"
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
                     outline-none transition"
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
            Drivers
          </label>

          <div className="mt-2 border rounded-lg p-2.5 max-h-36 overflow-y-auto bg-gray-50 space-y-1">
            {drivers.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-2">
                No drivers found
              </p>
            ) : (
              drivers.map((d) => (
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
          onClick={handleUpdate}
          className="px-4 py-1.5 rounded-md bg-red-600 text-white text-xs font-semibold
                   hover:bg-red-700 transition shadow-md"
        >
          {loading ? "Updating..." : "Update"}
        </button>
      </div>
    </div>
  );
}
