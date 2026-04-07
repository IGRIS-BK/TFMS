import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no: string;
  isAssigned?: boolean;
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

  // ✅ FIXED: single federation only
  const [federationId, setFederationId] = useState<string | null>(null);

  const [search] = useState("");
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDrivers();
    fetchFederation();
  }, []);

  // ✅ GET SINGLE FEDERATION
  const fetchFederation = async () => {
    const { data, error } = await supabase
      .from("toda_federations")
      .select("id")
      .limit(1)
      .single();

    if (!error && data) {
      setFederationId(data.id);
    }
  };

  // ✅ FETCH DRIVERS + CHECK FRANCHISE TODA
  const fetchDrivers = async () => {
    const { data, error } = await supabase.from("drivers").select(`
      id,
      first_name,
      last_name,
      franchises (id, franchise_no, toda)
    `);

    if (error) {
      console.error("Fetch drivers error:", error);
      return;
    }

    const formatted =
      data
        ?.map((d: any) => ({
          id: d.id,
          first_name: d.first_name,
          last_name: d.last_name,
          franchise_no: d.franchises?.[0]?.franchise_no || "-",
          assignedToda: d.franchises?.[0]?.toda || null,
        }))
        // ✅ ONLY SHOW:
        // - no TODA yet
        .filter((d: any) => !d.assignedToda) || [];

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

    if (!federationId) {
      alert("Federation not found");
      return;
    }

    setLoading(true);

    // ✅ BACKEND SAFETY CHECK
    const { data: existing } = await supabase
      .from("franchises")
      .select("id")
      .in("driver_id", selectedDrivers)
      .not("toda", "is", null);

    if (existing && existing.length > 0) {
      alert("Some franchises are already assigned to another TODA");
      setLoading(false);
      return;
    }

    // ✅ INSERT TODA
    const { data: toda, error } = await supabase
      .from("todas")
      .insert({
        name,
        president_name: president,
        route,
        description,
        federation_id: federationId,
      })
      .select()
      .single();

    if (error || !toda) {
      console.error("Insert TODA error:", error);
      setLoading(false);
      return;
    }

    // ✅ LINK FRANCHISES
    if (selectedDrivers.length > 0) {
      const { data: franchises } = await supabase
        .from("franchises")
        .select("id, driver_id")
        .in("driver_id", selectedDrivers);

      if (franchises && franchises.length > 0) {
        const ids = franchises.map((f) => f.id);

        await supabase
          .from("franchises")
          .update({ toda: toda.id })
          .in("id", ids);

        await supabase.from("toda_members").insert(
          franchises.map((f) => ({
            toda_id: toda.id,
            driver_id: f.driver_id,
            franchise_id: f.id,
          })),
        );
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
      <div className="px-5 py-3 border-b bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white">
        <h2 className="text-base font-bold tracking-wide">Add TODA</h2>
        <p className="text-[10px] text-red-100">Gasan Federation TODA</p>
      </div>

      {/* BODY */}
      <div className="p-5 space-y-4">
        {/* ✅ FIXED FEDERATION DISPLAY */}
        <div>
          <label className="text-[10px] font-semibold text-gray-600 uppercase">
            Federation
          </label>
          <input
            value="Gasan Federation TODA"
            disabled
            className="w-full mt-1 bg-gray-100 border rounded-lg px-2.5 py-1.5 text-xs"
          />
        </div>

        {/* TODA NAME */}
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="TODA Name"
          className="w-full border rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-red-500"
        />

        {/* PRESIDENT */}
        <input
          value={president}
          onChange={(e) => setPresident(e.target.value)}
          placeholder="President"
          className="w-full border rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-red-500"
        />

        {/* ROUTE */}
        <input
          value={route}
          onChange={(e) => setRoute(e.target.value)}
          placeholder="Route"
          className="w-full border rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-red-500"
        />

        {/* DESCRIPTION */}
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="w-full border rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-red-500"
        />

        {/* DRIVER LIST */}
        <div className="border p-2 rounded-lg bg-gray-50 max-h-32 overflow-y-auto">
          {filteredDrivers.map((d) => (
            <label
              key={d.id}
              className="flex justify-between items-center text-xs p-1 rounded hover:bg-white"
            >
              <div className="flex gap-2">
                <input
                  type="checkbox"
                  checked={selectedDrivers.includes(d.id)}
                  onChange={() => toggleDriver(d.id)}
                  disabled={d.isAssigned}
                />
                <span
                  className={d.isAssigned ? "text-red-500 font-semibold" : ""}
                >
                  {d.first_name} {d.last_name}
                </span>
              </div>

              <span>
                {d.first_name} {d.last_name}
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
          onClick={handleSubmit}
          disabled={loading}
          className="px-4 py-1 text-xs bg-[#c0392b] text-white rounded hover:bg-[#a93226] transition disabled:opacity-60"
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}
