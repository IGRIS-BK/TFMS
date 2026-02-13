import { useState, useEffect } from "react";

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  unit_no?: string;
};

export default function FranchiseFormModal({
  data,
  drivers,
  onClose,
  onSave,
}: any) {
  const [form, setForm] = useState({
    franchise_no: "",
    status: "ACTIVE",
    driver_id: "",
  });

  useEffect(() => {
    if (data) {
      setForm({
        franchise_no: data.franchise_no || "",
        status: data.status || "ACTIVE",
        driver_id: data.driver_id || "",
      });
    }
  }, [data]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  const inputClass =
    "w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400";

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center p-3">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center px-4 py-3 border-b">
          <div>
            <h2 className="text-base font-semibold">
              {data ? "Edit Franchise" : "Add Franchise"}
            </h2>
            <p className="text-xs text-gray-500">Franchise information</p>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-lg"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {/* Franchise Number */}
          <div>
            <label className="text-sm font-semibold">Franchise No.</label>
            <input
              name="franchise_no"
              value={form.franchise_no}
              onChange={handleChange}
              placeholder="Franchise Number"
              className={inputClass}
            />
          </div>

          {/* Driver Select */}
          <div>
            <label className="text-sm font-semibold">Assign Driver</label>

            <select
              name="driver_id"
              value={form.driver_id}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Select Driver</option>

              {drivers?.map((driver: Driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.first_name} {driver.last_name} — Unit{" "}
                  {driver.unit_no || "N/A"}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="text-sm font-semibold">Status</label>

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-4 py-3 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-sm rounded border hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            onClick={() => onSave(form)}
            className="px-4 py-1.5 text-sm rounded bg-blue-600 text-white font-medium hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
