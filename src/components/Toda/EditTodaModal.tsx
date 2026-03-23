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
    const { data: driverData } = await supabase
      .from("drivers")
      .select(`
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
      prev.includes(id)
        ? prev.filter((d) => d !== id)
        : [...prev, id]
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
    await supabase
      .from("toda_members")
      .delete()
      .eq("toda_id", todaId);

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
    <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl border">
      
      {/* HEADER */}
      <div className="px-6 py-4 border-b">
        <h2 className="text-xl font-bold">Edit TODA</h2>
      </div>

      {/* BODY */}
      <div className="p-6 space-y-4">

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border p-2 rounded"
          placeholder="TODA Name"
        />

        <input
          value={president}
          onChange={(e) => setPresident(e.target.value)}
          className="w-full border p-2 rounded"
          placeholder="President Name"
        />

        <input
          value={route}
          onChange={(e) => setRoute(e.target.value)}
          className="w-full border p-2 rounded"
          placeholder="Route"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border p-2 rounded"
          placeholder="Description"
        />

        {/* DRIVER SELECT */}
        <div className="border rounded p-2 max-h-40 overflow-y-auto">
          <p className="text-sm font-semibold mb-2">Drivers</p>

          {drivers.map((d) => (
            <label key={d.id} className="flex gap-2 text-sm mb-1">
              <input
                type="checkbox"
                checked={selectedDrivers.includes(d.id)}
                onChange={() => toggleDriver(d.id)}
              />
              {d.first_name} {d.last_name} ({d.franchise_no})
            </label>
          ))}
        </div>
      </div>

      {/* FOOTER */}
      <div className="flex justify-end gap-2 p-4 border-t">
        <button onClick={onClose} className="border px-4 py-2 rounded">
          Cancel
        </button>

        <button
          onClick={handleUpdate}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          {loading ? "Updating..." : "Update"}
        </button>
      </div>
    </div>
  );
}