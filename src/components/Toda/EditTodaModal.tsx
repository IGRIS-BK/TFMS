"use client";

import { useEffect, useState } from "react";
import { getTodaEditData } from "@/lib/statement";
import { supabase } from "@/lib/supabase";

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no: string;
  franchise_id?: string;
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

  // ✅ NOW CLEAN (uses statement.ts)
  const fetchData = async () => {
    try {
      const { toda, drivers, selectedDrivers } = await getTodaEditData(todaId);

      if (toda) {
        setName(toda.name || "");
        setPresident(toda.president_name || "");
        setRoute(toda.route || "");
        setDescription(toda.description || "");
      }

      setDrivers(drivers);
      setSelectedDrivers(selectedDrivers);
    } catch (err) {
      console.error("Failed to fetch TODA:", err);
    }
  };

  const toggleDriver = (id: string) => {
    setSelectedDrivers((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id],
    );
  };

  // ✅ You can move this to statement.ts later if you want
  const handleUpdate = async () => {
    setLoading(true);

    try {
      // 1️⃣ Update TODA info
      const { error } = await supabase
        .from("todas")
        .update({
          name,
          president_name: president,
          route,
          description,
        })
        .eq("id", todaId);

      if (error) throw error;

      // 2️⃣ Get old members BEFORE deleting
      const { data: oldMembers } = await supabase
        .from("toda_members")
        .select("franchise_id")
        .eq("toda_id", todaId);

      const oldFranchiseIds =
        oldMembers
          ?.map((m) => m.franchise_id)
          .filter((id): id is string => !!id) || [];

      // 3️⃣ Remove old members
      await supabase.from("toda_members").delete().eq("toda_id", todaId);

      // 🔥 CLEAR TODA IN FRANCHISE (ONLY OLD MEMBERS)
      if (oldFranchiseIds.length > 0) {
        await supabase
          .from("franchises")
          .update({ toda: null })
          .in("id", oldFranchiseIds);
      }

      // 4️⃣ Insert new members
      if (selectedDrivers.length > 0) {
        const members = selectedDrivers
          .map((driver_id) => {
            const driver = drivers.find((d) => d.id === driver_id);

            if (!driver?.franchise_id) return null;

            return {
              toda_id: todaId,
              driver_id,
              franchise_id: driver.franchise_id,
            };
          })
          .filter(
            (
              m,
            ): m is {
              toda_id: string;
              driver_id: string;
              franchise_id: string;
            } => m !== null,
          );

        const { error: insertError } = await supabase
          .from("toda_members")
          .insert(members);

        if (insertError) throw insertError;

        // 🔥 UPDATE FRANCHISE TODA
        const franchiseIds = members.map((m) => m.franchise_id);

        if (franchiseIds.length > 0) {
          await supabase
            .from("franchises")
            .update({
              toda: name.trim(),
            })
            .in("id", franchiseIds);
        }
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error("Update TODA failed:", err);
      alert("Failed to update TODA");
    } finally {
      setLoading(false);
    }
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
