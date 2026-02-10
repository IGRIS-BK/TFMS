import { useState, useEffect } from "react"

export default function FranchiseFormModal({ data, onClose, onSave }: any) {
  const [form, setForm] = useState({
    franchise_no: "",
    last_name: "",
    first_name: "",
    middle_name: "",
    zone: "",
    barangay: "",
    city_province: "",
    unit: "",
    make: "",
    model: "",
    chassis_no: "",
    plate_no: "",
  })

  useEffect(() => {
    if (data) setForm(data)
  }, [data])

  function handleChange(e: any) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const inputClass =
    "w-full bg-blue-50 border border-blue-300 px-2 h-8 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center p-3">

      <div className="bg-white rounded-xl shadow-xl w-full max-w-xl overflow-hidden">

        {/* Header */}
        <div className="flex justify-between items-center px-4 py-3 border-b">
          <div>
            <h2 className="text-base font-semibold">
              {data ? "Edit Franchise" : "Add Franchise"}
            </h2>
            <p className="text-xs text-gray-500">
              Franchise information
            </p>
          </div>

          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-lg">
            ×
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-5">

          {/* Franchise */}
          <div>
            <h3 className="text-sm font-semibold mb-2">Franchise</h3>
            <input
              name="franchise_no"
              value={form.franchise_no}
              onChange={handleChange}
              placeholder="Franchise Number"
              className={inputClass}
            />
          </div>

          {/* Owner */}
          <div>
            <h3 className="text-sm font-semibold mb-2">Owner</h3>

            <div className="grid grid-cols-3 gap-2">
              <input name="last_name" value={form.last_name} onChange={handleChange} placeholder="Last Name" className={inputClass} />
              <input name="first_name" value={form.first_name} onChange={handleChange} placeholder="First Name" className={inputClass} />
              <input name="middle_name" value={form.middle_name} onChange={handleChange} placeholder="Middle Name" className={inputClass} />
            </div>
          </div>

          {/* Location */}
          <div>
            <h3 className="text-sm font-semibold mb-2">Location</h3>

            <div className="grid grid-cols-2 gap-2">
              <input name="zone" value={form.zone} onChange={handleChange} placeholder="Zone" className={inputClass} />
              <input name="barangay" value={form.barangay} onChange={handleChange} placeholder="Barangay" className={inputClass} />
              <input name="city_province" value={form.city_province} onChange={handleChange} placeholder="City / Province" className={`${inputClass} col-span-2`} />
            </div>
          </div>

          {/* Vehicle */}
          <div>
            <h3 className="text-sm font-semibold mb-2">Vehicle</h3>

            <div className="grid grid-cols-2 gap-2">
              <input name="unit" value={form.unit} onChange={handleChange} placeholder="Unit" className={inputClass} />
              <input name="make" value={form.make} onChange={handleChange} placeholder="Make" className={inputClass} />
              <input name="model" value={form.model} onChange={handleChange} placeholder="Model" className={inputClass} />
              <input name="plate_no" value={form.plate_no} onChange={handleChange} placeholder="Plate No." className={inputClass} />
              <input name="chassis_no" value={form.chassis_no} onChange={handleChange} placeholder="Chassis No." className={`${inputClass} col-span-2`} />
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-4 py-3 border-t bg-gray-50">
          <button onClick={onClose} className="px-3 py-1.5 text-sm rounded border hover:bg-gray-100">
            Cancel
          </button>

          <button onClick={() => onSave(form)} className="px-4 py-1.5 text-sm rounded bg-blue-600 text-white font-medium hover:bg-blue-700">
            Save
          </button>
        </div>

      </div>
    </div>
  )
}
