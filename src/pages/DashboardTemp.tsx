import { useState } from "react";
import RenewModal from "../components/RenewModal";
import type { Franchise } from "../types/franchise";
import { AiOutlineCheckCircle, AiOutlineCloseCircle } from "react-icons/ai";

// Mock Data matching the screenshot structure
const data: Franchise[] = [
  {
    id: 1,
    franchiseNo: "FR-001",
    driverName: "Juan Dela Cruz",
    plateNo: "TR-1234",
    expiryDate: "2026-01-15",
    status: "Active",
  },
  {
    id: 2,
    franchiseNo: "FR-002",
    driverName: "Pedro Santos",
    plateNo: "TR-5678",
    expiryDate: "2025-02-01",
    status: "Expired",
  },
];

// Updated status styles: removed background pills, kept text colors
const statusStyle = (status: string) => {
  switch (status) {
    case "Active":
      return "text-green-400"; // Bright green for dark mode
    case "Expired":
      return "text-red-400"; // Bright red for dark mode
    case "Expiring Soon":
      return "text-yellow-400";
    default:
      return "text-gray-400";
  }
};

const Dashboard: React.FC = () => {
  const [selected, setSelected] = useState<Franchise | null>(null);

  return (
    <div className="flex min-h-screen bg-[#1a1a1a] text-white font-sans">
      

      {/* Main Content */}
      <main className="flex-1 p-8 bg-[#1a1a1a] text-white flex flex-col min-h-screen">
    <h1 className="text-3xl font-bold mb-6">Tricycle Franchise Dashboard</h1>
    
        {/* Stats Section (Card style) */}
<div className="flex gap-6 mb-12">
  {/* Active Franchises Card */}
  <div className="flex-1 bg-green-600 text-white rounded-xl shadow-lg p-6 flex items-center gap-4">
    <div className="text-4xl">
      {/* Optional Icon */}
      <AiOutlineCheckCircle />
    </div>
    <div>
      <p className="text-gray-200 text-lg mb-1">Active Franchises</p>
      <h3 className="text-4xl font-extrabold">120</h3>
    </div>
  </div>

  {/* Expired Franchises Card */}
  <div className="flex-1 bg-red-600 text-white rounded-xl shadow-lg p-6 flex items-center gap-4">
    <div className="text-4xl">
      {/* Optional Icon */}
      <AiOutlineCloseCircle />
    </div>
    <div>
      <p className="text-gray-200 text-lg mb-1">Expired</p>
      <h3 className="text-4xl font-extrabold">18</h3>
    </div>
  </div>
</div>

        {/* Table Section */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="py-4 pr-4 text-gray-300 font-bold text-lg">Franchise No.</th>
                <th className="py-4 px-4 text-gray-300 font-bold text-lg">Driver</th>
                <th className="py-4 px-4 text-gray-300 font-bold text-lg">Plate No.</th>
                <th className="py-4 px-4 text-gray-300 font-bold text-lg">Expiry</th>
                <th className="py-4 px-4 text-gray-300 font-bold text-lg">Status</th>
                <th className="py-4 px-4 text-gray-300 font-bold text-lg text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {data.map((item) => (
                <tr key={item.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-6 pr-4 text-gray-300">{item.franchiseNo}</td>
                  <td className="py-6 px-4 text-gray-300">{item.driverName}</td>
                  <td className="py-6 px-4 text-gray-300">{item.plateNo}</td>
                  <td className="py-6 px-4 text-gray-300">{item.expiryDate}</td>
                  <td className={`py-6 px-4 font-medium ${statusStyle(item.status)}`}>
                    {item.status}
                  </td>
                  <td className="py-6 px-4">
                    <div className="flex justify-center gap-3">
                      {/* Update Button (Outline) */}
                      <button className="px-5 py-2 rounded-md border border-gray-500 text-white font-medium hover:bg-white hover:text-black transition-all">
                        Update
                      </button>
                      
                      {/* Renew Button (Solid Dark) */}
                      <button
                        onClick={() => setSelected(item)}
                        className="px-5 py-2 rounded-md bg-[#222] border border-gray-700 text-white font-medium hover:bg-gray-700 transition-all"
                      >
                        Renew
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal Logic */}
        {selected && (
          <RenewModal
            franchise={selected}
            onClose={() => setSelected(null)}
          />
        )}
      </main>
    </div>
  );
};

export default Dashboard;