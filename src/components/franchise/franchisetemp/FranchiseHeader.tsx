type Props = {
  onAdd: () => void;
};

export default function FranchiseHeader({ onAdd }: Props) {
  return (
    <div className="flex items-center justify-between border-b pb-5">
      <div>
        <h1 className="text-3xl font-bold">Franchise Directory</h1>
        <p className="text-gray-500">
          View and manage all registered franchises.
        </p>
      </div>

      <button
        onClick={onAdd}
        className="bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white shadow-lg rounded-lg px-6 py-3"
      >
        Add Franchise
      </button>
    </div>
  );
}