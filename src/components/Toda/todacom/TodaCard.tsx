import { MapPin } from "lucide-react";

export default function TodaCard({ toda, onView, onEdit }: any) {
  return (
    <div className="bg-white rounded-2xl border shadow-sm hover:shadow-lg p-5 relative">
      <div className="absolute top-4 right-4 bg-red-100 text-red-600 p-2 rounded-full">
        <MapPin size={18} />
      </div>

      <h2 className="text-lg font-bold">{toda.name}</h2>

      <p className="text-sm">
        <strong>President:</strong> {toda.president_name || "-"}
      </p>

      <p className="text-sm mt-1">
        <strong>Route:</strong> {toda.route || "-"}
      </p>

      <p className="text-xs text-gray-400 mt-2">
        {toda.description || "No description"}
      </p>

      <div className="mt-4 flex gap-2">
        <button
          onClick={() => onView(toda.id)}
          className="flex-1 bg-[#c0392b] text-white py-2 rounded-lg"
        >
          View
        </button>

        <button
          onClick={() => onEdit(toda.id)}
          className="flex-1 border py-2 rounded-lg"
        >
          Edit
        </button>
      </div>
    </div>
  );
}