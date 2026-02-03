import { useState } from "react";
import type { Franchise } from "../types/franchise";

// Extended Mock Data
const allData: Franchise[] = [
  { id: 1, franchiseNo: "FR-001", driverName: "Juan Dela Cruz", plateNo: "TR-1234", expiryDate: "2026-01-15", status: "Active" },
  { id: 2, franchiseNo: "FR-002", driverName: "Pedro Santos", plateNo: "TR-5678", expiryDate: "2025-02-01", status: "Expired" },
  { id: 3, franchiseNo: "FR-003", driverName: "Maria Clara", plateNo: "TR-9012", expiryDate: "2026-03-10", status: "Active" },
  { id: 4, franchiseNo: "FR-004", driverName: "Jose Rizal", plateNo: "TR-3456", expiryDate: "2024-12-01", status: "Expired" },
  { id: 5, franchiseNo: "FR-005", driverName: "Andres Boni", plateNo: "TR-7890", expiryDate: "2026-06-20", status: "Active" },
];

const FranchiseRecords: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage] = useState(1);

  // Filter Logic
  const filteredData = allData.filter((item) => {
    const matchesSearch =
      item.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.franchiseNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.plateNo.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === "All" || item.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex min-h-screen bg-[#1a1a1a] text-white font-sans">

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-auto">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-100">Franchise Records</h2>
            <p className="text-gray-400 mt-1">Manage and view all registered tricycles.</p>
          </div>
          <button className="bg-white text-black px-6 py-3 rounded-md font-semibold hover:bg-gray-200 transition-all flex items-center gap-2">
            <span>+</span> Add New Franchise
          </button>
        </div>

        {/* Toolbar: Search & Filter */}
        <div className="bg-[#222] p-4 rounded-lg border border-gray-800 mb-6 flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <input 
              type="text" 
              placeholder="Search driver, plate no, or franchise ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#1a1a1a] text-white border border-gray-700 rounded-md py-3 pl-10 pr-4 focus:outline-none focus:border-gray-500 placeholder-gray-500"
            />
            {/* Search Icon SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Status Dropdown */}
          <div className="w-full md:w-48">
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-[#1a1a1a] text-white border border-gray-700 rounded-md py-3 px-4 focus:outline-none focus:border-gray-500 appearance-none"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>

        {/* Table Section */}
        <div className="border border-gray-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse bg-[#1a1a1a]">
              <thead className="bg-[#222]">
                <tr>
                  <th className="py-4 px-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Franchise No.</th>
                  <th className="py-4 px-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Driver Name</th>
                  <th className="py-4 px-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Plate No.</th>
                  <th className="py-4 px-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Registration Date</th>
                  <th className="py-4 px-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Expiry</th>
                  <th className="py-4 px-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Status</th>
                  <th className="py-4 px-6 text-right text-gray-400 font-semibold text-sm uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {filteredData.length > 0 ? (
                  filteredData.map((item) => (
                    <tr key={item.id} className="hover:bg-[#222] transition-colors group">
                      <td className="py-5 px-6 text-white font-medium">{item.franchiseNo}</td>
                      <td className="py-5 px-6 text-gray-300">{item.driverName}</td>
                      <td className="py-5 px-6 text-gray-300 font-mono">{item.plateNo}</td>
                      <td className="py-5 px-6 text-gray-400">2023-01-15</td> {/* Mock Reg Date */}
                      <td className="py-5 px-6 text-gray-300">{item.expiryDate}</td>
                      <td className="py-5 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          item.status === 'Active' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-5 px-6 text-right">
                        <button className="text-gray-500 hover:text-white transition-colors text-sm font-medium">
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-gray-500">
                      No records found matching your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between mt-6">
          <p className="text-sm text-gray-500">
            Showing <span className="text-white font-medium">{filteredData.length}</span> results
          </p>
          <div className="flex gap-2">
            <button 
              className="px-4 py-2 border border-gray-700 rounded text-gray-400 hover:text-white hover:border-gray-500 disabled:opacity-50"
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <button 
              className="px-4 py-2 border border-gray-700 rounded text-gray-400 hover:text-white hover:border-gray-500"
            >
              Next
            </button>
          </div>
        </div>

      </main>
    </div>
  );
};

export default FranchiseRecords;