import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Props = {
  federationId: string;
  onClose: () => void;
  onSuccess: () => void;
};

export default function EditFederationModal({
  federationId,
  onClose,
  onSuccess,
}: Props) {
  const [name, setName] = useState("");
  const [president, setPresident] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFederation();
  }, [federationId]);

  const fetchFederation = async () => {
    const { data } = await supabase
      .from("toda_federations")
      .select("*")
      .eq("id", federationId)
      .single();

    if (data) {
      setName(data.name || "");
      setPresident(data.president_name || "");
    }
  };

  const handleUpdate = async () => {
    setLoading(true);

    const { error } = await supabase
      .from("toda_federations")
      .update({
        name,
        president_name: president,
      })
      .eq("id", federationId);

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    setLoading(false);
    onSuccess();
    onClose();
  };

  return (
    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border">

      {/* HEADER */}
      <div className="px-4 py-1 text-xs bg-[#c0392b] text-white rounded hover:bg-[#a93226] transition disabled:opacity-60">
        <h2 className="text-sm font-bold">Edit Federation</h2>
      </div>

      {/* BODY */}
      <div className="p-5 space-y-3">

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Federation Name"
          className="w-full border rounded px-2 py-1 text-sm"
        />

        <input
          value={president}
          onChange={(e) => setPresident(e.target.value)}
          placeholder="President Name"
          className="w-full border rounded px-2 py-1 text-sm"
        />

      </div>

      {/* FOOTER */}
      <div className="flex justify-end gap-2 px-5 py-3 border-t">
        <button onClick={onClose} className="text-xs border px-3 py-1 rounded">
          Cancel
        </button>

        <button
          onClick={handleUpdate}
          className="text-xs bg-red-600 text-white px-4 py-1 rounded"
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}