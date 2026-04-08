type Props = {
  federations: any[];
  setEditFederationId: (id: string | null) => void;
  setOpenModal: (v: boolean) => void;
};

export default function TodaHeader({
  federations,
  setEditFederationId,
  setOpenModal,
}: Props) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          TODA Management
        </h1>
        <p className="text-sm text-gray-500">
          Federation and TODA structure in Gasan
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => {
            if (federations.length > 0) {
              setEditFederationId(federations[0].id);
            }
          }}
          className="bg-white border border-red-600 text-red-600 px-4 py-2 rounded-lg text-sm hover:bg-red-50"
        >
          Edit Federation
        </button>

        <button
          onClick={() => setOpenModal(true)}
          className="bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white px-5 py-2.5 rounded-xl"
        >
          ＋ Add TODA
        </button>
      </div>
    </div>
  );
}