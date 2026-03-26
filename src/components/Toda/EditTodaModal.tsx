import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no: string;
  isAssigned?: boolean;
  assignedToda?: string | null;
};

type Props = {
  todaId: string;
  onClose: () => void;
  onSuccess: () => void;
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
    // 1️⃣ TODA info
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

    // 2️⃣ Drivers + franchise TODA
    const { data: driverData } = await supabase.from("drivers").select(`
      id,
      first_name,
      last_name,
      franchises (id, franchise_no, toda)
    `);

    const formattedDrivers =
      driverData
        ?.map((d: any) => ({
          id: d.id,
          first_name: d.first_name,
          last_name: d.last_name,
          franchise_no: d.franchises?.[0]?.franchise_no || "-",
          assignedToda: d.franchises?.[0]?.toda || null,
        }))
        // ✅ ONLY SHOW:
        // - no TODA
        // - OR same TODA
        .filter((d: any) => !d.assignedToda || d.assignedToda === todaId) || [];

    // ✅ THIS WAS MISSING
    setDrivers(formattedDrivers);

    // 3️⃣ Current members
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

    // ❗ SAFETY CHECK
    const { data: existing } = await supabase
      .from("franchises")
      .select("driver_id, toda")
      .in("driver_id", selectedDrivers)
      .not("toda", "is", null);

    const conflict = existing?.find((f) => f.toda !== todaId);

    if (conflict) {
      alert("Some franchises already belong to another TODA");
      setLoading(false);
      return;
    }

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

    // 2️⃣ Remove old
    await supabase.from("toda_members").delete().eq("toda_id", todaId);

    // 3️⃣ Insert new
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
        <p className="text-[10px] text-red-100">Update TODA and drivers</p>
      </div>

      {/* BODY */}
      <div className="p-5 space-y-4">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="TODA Name"
          className="w-full border rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-red-500"
        />

        <input
          value={president}
          onChange={(e) => setPresident(e.target.value)}
          placeholder="President"
          className="w-full border rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-red-500"
        />

        <input
          value={route}
          onChange={(e) => setRoute(e.target.value)}
          placeholder="Route"
          className="w-full border rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-red-500"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="w-full border rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-red-500"
        />

        {/* DRIVER LIST */}
        <div className="border p-2 rounded-lg bg-gray-50 max-h-36 overflow-y-auto">
          {drivers.map((d) => (
            <label
              key={d.id}
              className="flex justify-between items-center text-xs p-1 hover:bg-white rounded"
            >
              <div className="flex gap-2">
                <input
                  type="checkbox"
                  checked={selectedDrivers.includes(d.id)}
                  onChange={() => toggleDriver(d.id)}
                />

                <span>
                  {d.first_name} {d.last_name}
                </span>
              </div>

              <span className="text-gray-400 text-[10px]">
                {d.franchise_no}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* FOOTER */}
      <div className="flex justify-end gap-2 px-5 py-3 border-t bg-gray-50">
        <button onClick={onClose} className="px-3 py-1 text-xs border rounded">
          Cancel
        </button>

        <button
          onClick={handleUpdate}
          className="px-4 py-1 text-xs bg-red-600 text-white rounded"
        >
          {loading ? "Updating..." : "Update"}
        </button>
      </div>
    </div>
  );
}
