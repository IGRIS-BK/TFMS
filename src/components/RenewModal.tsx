import type { Franchise } from "../types/franchise";

interface Props {
  franchise: Franchise | null;
  onClose: () => void;
}

const RenewModal: React.FC<Props> = ({ franchise, onClose }) => {
  if (!franchise) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg w-[420px] p-6">

        <h2 className="text-lg font-semibold mb-4">
          Renew Franchise
        </h2>

        <label className="text-sm text-gray-600">
          Driver Name
        </label>
        <input
          className="w-full border rounded p-2 mb-3 bg-gray-100"
          value={franchise.driverName}
          disabled
        />

        <label className="text-sm text-gray-600">
          New Expiry Date
        </label>
        <input
          type="date"
          className="w-full border rounded p-2 mb-4"
        />

        <div className="flex justify-end gap-3">
          <button
            className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700">
            Confirm Renewal
          </button>
        </div>

      </div>
    </div>
  );
};

export default RenewModal;
