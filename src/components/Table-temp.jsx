<div className="bg-white rounded shadow overflow-x-auto">
  <table className="w-full">
    <thead className="bg-gray-100 text-left">
      <tr>
        <th className="p-4">Franchise No.</th>
        <th className="p-4">Driver</th>
        <th className="p-4">Plate No.</th>
        <th className="p-4">Expiry</th>
        <th className="p-4">Status</th>
        <th className="p-4">Action</th>
      </tr>
    </thead>
    <tbody>
      {data.map((item) => (
        <tr key={item.id} className="border-t hover:bg-gray-50">
          <td className="p-4">{item.franchiseNo}</td>
          <td className="p-4">{item.driverName}</td>
          <td className="p-4">{item.plateNo}</td>
          <td className="p-4">{item.expiryDate}</td>
          <td className="p-4">
            <span
              className={`px-3 py-1 rounded-full text-sm ${
                item.status === "Active"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {item.status}
            </span>
          </td>
          <td className="p-4 space-x-2">
            <button className="text-blue-600 hover:underline">Update</button>
            <button className="text-green-600 hover:underline">Renew</button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
