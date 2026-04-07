import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { MapPin } from "lucide-react";

import AddTodaModal from "@/components/Toda/AddTodaModal";
import ViewTodaModal from "@/components/Toda/ViewTodaModal";
import EditTodaModal from "@/components/Toda/EditTodaModal";
import EditFederationModal from "@/components/Toda/EditFederationModal";
type Toda = {
  id: string;
  name: string;
  president_name: string | null;
  route: string | null;
  description: string | null;
};

type Federation = {
  id: string;
  name: string;
  president_name: string | null;
  todas: Toda[];
};

export default function TodaPage() {
  const [federations, setFederations] = useState<Federation[]>([]);
  const [loading, setLoading] = useState(true);

  const [editFederationId, setEditFederationId] = useState<string | null>(null);

  const [openModal, setOpenModal] = useState(false);
  const [viewTodaId, setViewTodaId] = useState<string | null>(null);
  const [editTodaId, setEditTodaId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    const { data, error } = await supabase.from("toda_federations").select(`
        id,
        name,
        president_name,
        todas (
          id,
          name,
          president_name,
          route,
          description
        )
      `);

    if (error) {
      console.error("Fetch error:", error);
    } else {
      setFederations(data || []);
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
            Federation and TODA structure in Gasan
          </p>
        </div>

        {/* RIGHT BUTTONS */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              if (federations.length > 0) {
                setEditFederationId(federations[0].id);
              }
            }}
            className="bg-white border border-red-600 text-red-600 px-4 py-2 rounded-lg text-sm hover:bg-red-50 transition"
          >
            Edit Federation
          </button>

          <button
            onClick={() => setOpenModal(true)}
            className="flex items-center gap-2 bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white px-5 py-2.5 rounded-xl shadow-lg hover:bg-red-700 transition"
          >
            ＋ Add TODA
          </button>
        </div>
      </div>

      {/* CONTENT */}
      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : federations.length === 0 ? (
        <p className="text-gray-500">No Federation found</p>
      ) : (
        <div className="space-y-5">
          {federations.map((fed) => (
            <div
              key={fed.id}
              className="border rounded-2xl overflow-hidden shadow-sm bg-white"
            >
              {/* 🔴 FEDERATION HEADER (STATIC) */}
              <div className="px-5 py-4 bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white">
                <h2 className="text-sm font-bold tracking-wide">{fed.name}</h2>
                <p className="text-[10px] text-red-100">
                  President: {fed.president_name || "-"}
                </p>
              </div>

              {/* ✅ ALWAYS VISIBLE TODA */}
              <div className="p-5 bg-gray-50">
                {fed.todas?.length === 0 ? (
                  <p className="text-gray-400 text-sm">
                    No TODA under this federation
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {fed.todas.map((toda) => (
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
                          <strong>President:</strong>{" "}
                          {toda.president_name || "-"}
                        </p>

                        <p className="text-sm text-gray-600 mt-1">
                          <strong>Route:</strong> {toda.route || "-"}
                        </p>

                        <p className="text-xs text-gray-400 mt-2 line-clamp-2">
                          {toda.description || "No description"}
                        </p>

                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={() => setViewTodaId(toda.id)}
                            className="flex-1 bg-[#c0392b] text-white py-2 rounded-lg 
    hover:bg-[#a93226] transition text-sm shadow-sm"
                          >
                            View
                          </button>

                          <button
                            onClick={() => setEditTodaId(toda.id)}
                            className="flex-1 border border-gray-300 py-2 rounded-lg 
    hover:bg-gray-100 text-sm transition"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODALS */}
      {openModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <AddTodaModal
            onClose={() => setOpenModal(false)}
            onSuccess={fetchData}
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
            onSuccess={fetchData}
          />
        </div>
      )}

      {editFederationId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <EditFederationModal
            federationId={editFederationId}
            onClose={() => setEditFederationId(null)}
            onSuccess={fetchData}
          />
        </div>
      )}
    </div>
  );
}
