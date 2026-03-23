import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { MapPin } from "lucide-react";
import AddTodaModal from "@/components/Toda/AddTodaModal";
import ViewTodaModal from "@/components/Toda/ViewTodaModal";
import EditTodaModal from "@/components/Toda/EditTodaModal";

type Toda = {
  id: string;
  name: string;
  president_name: string | null;
  route: string | null;
  description: string | null;
};

export default function TodaPage() {
  const [todas, setTodas] = useState<Toda[]>([]);
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [viewTodaId, setViewTodaId] = useState<string | null>(null);
  const [editTodaId, setEditTodaId] = useState<string | null>(null);

  useEffect(() => {
    fetchTodas();
  }, []);

  const fetchTodas = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("todas")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch TODAs error:", error);
    } else {
      setTodas(data || []);
    }

    setLoading(false);
  };

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-gray-200">
        {/* LEFT */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
            TODA Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage TODA groups, routes, and assigned drivers
          </p>
        </div>

        {/* RIGHT */}
        <button
          onClick={() => setOpenModal(true)}
          className="flex items-center justify-center gap-2
    bg-red-600 text-white px-5 py-2.5 rounded-xl
    shadow-[0_6px_18px_rgba(220,38,38,0.25)]
    hover:bg-red-700 hover:shadow-[0_8px_22px_rgba(220,38,38,0.35)]
    active:scale-[0.98]
    transition-all duration-200 font-medium"
        >
          <span className="text-lg leading-none">＋</span>
          Add TODA
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : todas.length === 0 ? (
        <p className="text-gray-500">No TODA found</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {todas.map((toda) => (
            <div
              key={toda.id}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all p-5 relative"
            >
              <div className="absolute top-4 right-4 bg-red-100 text-red-600 p-2 rounded-full">
                <MapPin size={18} />
              </div>

              <h2 className="text-lg font-bold text-gray-800 mb-2">
                {toda.name}
              </h2>

              <p className="text-sm text-gray-600">
                <strong>President:</strong> {toda.president_name || "-"}
              </p>

              <p className="text-sm text-gray-600 mt-1">
                <strong>Route:</strong> {toda.route || "-"}
              </p>

              <p className="text-xs text-gray-400 mt-2 line-clamp-2">
                {toda.description || "No description"}
              </p>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setViewTodaId(toda.id)}
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition text-sm cursor-pointer"
                >
                  View
                </button>

                <button
                  type="button"
                  onClick={() => setEditTodaId(toda.id)}
                  className="flex-1 border border-gray-300 py-2 rounded-lg hover:bg-gray-100 transition text-sm cursor-pointer"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {openModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <AddTodaModal
            onClose={() => setOpenModal(false)}
            onSuccess={fetchTodas}
          />
        </div>
      )}

      {viewTodaId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <ViewTodaModal
            todaId={viewTodaId}
            onClose={() => setViewTodaId(null)}
          />
        </div>
      )}

      {editTodaId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <EditTodaModal
            todaId={editTodaId}
            onClose={() => setEditTodaId(null)}
            onSuccess={fetchTodas}
          />
        </div>
      )}
    </div>
  );
}
