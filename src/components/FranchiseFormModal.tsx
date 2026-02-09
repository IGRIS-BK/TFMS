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

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center">

      <div className="bg-white p-6 rounded w-[500px] space-y-3">

        <h2 className="font-bold text-lg">
          {data ? "Edit Franchise" : "Add Franchise"}
        </h2>

        {Object.keys(form).map((key) => (
          <input
            key={key}
            name={key}
            value={(form as any)[key]}
            onChange={handleChange}
            placeholder={key.replace("_", " ")}
            className="w-full border px-2 py-1 rounded"
          />
        ))}

        <div className="flex justify-end gap-2 pt-3">
          <button onClick={onClose} className="px-3 py-1 border rounded">
            Cancel
          </button>

          <button
            onClick={() => onSave(form)}
            className="px-4 py-1 bg-black text-white rounded"
          >
            Save
          </button>
        </div>

      </div>

    </div>
  )
}
