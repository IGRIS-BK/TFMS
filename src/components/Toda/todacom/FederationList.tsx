import TodaCard from "./TodaCard";

export default function FederationList({
  federations,
  setViewTodaId,
  setEditTodaId,
}: any) {
  return (
    <div className="space-y-5">
      {federations.map((fed: any) => (
        <div key={fed.id} className="border rounded-2xl bg-white">
          
          <div className="px-5 py-4 bg-gradient-to-b from-[#d94a4a] to-[#8e1b1b] text-white">
            <h2 className="text-sm font-bold">{fed.name}</h2>
            <p className="text-xs">
              President: {fed.president_name || "-"}
            </p>
          </div>

          <div className="p-5 bg-gray-50">
            {fed.todas?.length === 0 ? (
              <p>No TODA</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {fed.todas.map((toda: any) => (
                  <TodaCard
                    key={toda.id}
                    toda={toda}
                    onView={setViewTodaId}
                    onEdit={setEditTodaId}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}