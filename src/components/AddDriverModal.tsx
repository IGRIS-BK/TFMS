import React, { useState } from "react"
import { supabase } from "../lib/supabaseClient"

type AddDriverModalProps = {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  onAdded: () => void
}

const ZONES = {
  North: ["Bahi", "Dili"],
  Central: ["Brgy Uno", "Tiguion"],
  South: ["Mat Gasan", "Antipolo"]
} as const

type ZoneKey = keyof typeof ZONES | ""

export default function AddDriverModal({ open, setOpen, onAdded }: AddDriverModalProps) {
  const [form, setForm] = useState({
    status: "New",
    last_name: "",
    first_name: "",
    middle_initial: "",
    zone: "" as ZoneKey,
    barangay: "",
    model: "",
    motor_no: "",
    chassis_no: "",
    plate_no: "",
    sc_no: "",
    unit_count: 1,
    occupation: "Tric. Driver",
    ownership: "Single"
  })

  const barangayOptions = form.zone ? ZONES[form.zone] : []

  // ✅ Driver number generator (frontend)
  function generateDriverNo() {
    return Date.now()
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: name === "unit_count" ? Number(value) : value
    }))
  }

  async function handleSubmit() {
    const driver_no = generateDriverNo()

    const { error } = await supabase.from("drivers").insert([
      {
        no: driver_no,
        status: form.status,
        last_name: form.last_name,
        first_name: form.first_name,
        middle_initial: form.middle_initial || null,
        zone: form.zone,
        barangay: form.barangay,
        model: form.model,
        motor_no: form.motor_no,
        chassis_no: form.chassis_no,
        plate_no: form.plate_no,
        sc_no: form.sc_no,
        unit_count: Number(form.unit_count),
        occupation: form.occupation,
        ownership: form.ownership
      }
    ])

    if (error) {
      alert("Error saving driver: " + error.message)
      console.error(error)
      return
    }

    onAdded()
    setOpen(false)
  }

  if (!open) return null

  return (
  <div className="fixed inset-0 bg-black/40 z-50 flex justify-center items-center">
    <div className="bg-white w-full max-w-4xl rounded-lg shadow-lg overflow-hidden">

      {/* HEADER */}
      <div className="px-4 py-3 border-b bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-800">
          Add New Driver Application
        </h2>
        <p className="text-xs text-gray-500">
          Fill out all required driver information
        </p>
      </div>

      {/* BODY */}
      <div className="p-4 overflow-y-auto max-h-[70vh] space-y-5">

        {/* SECTION: STATUS */}
        <div>
          <h3 className="text-xs font-semibold text-gray-700 mb-2">
            Application Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium">Status</label>
              <select name="status" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option>New</option>
                <option>Renew</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium">Units (Max 2)</label>
              <select name="unit_count" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option value={1}>1 Unit</option>
                <option value={2}>2 Units</option>
              </select>
            </div>
          </div>
        </div>

        {/* SECTION: NAME */}
        <div>
          <h3 className="text-xs font-semibold text-gray-700 mb-2">
            Personal Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs">Last Name</label>
              <input name="last_name" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            <div>
              <label className="text-xs">First Name</label>
              <input name="first_name" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            <div>
              <label className="text-xs">Middle Initial</label>
              <input name="middle_initial" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
          </div>
        </div>

        {/* SECTION: ADDRESS */}
        <div>
          <h3 className="text-xs font-semibold text-gray-700 mb-2">
            Address Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs">Zone</label>
              <select name="zone" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option value="">Select Zone</option>
                <option value="North">North</option>
                <option value="Central">Central</option>
                <option value="South">South</option>
              </select>
            </div>

            <div>
              <label className="text-xs">Barangay</label>
              <select name="barangay" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option value="">Select Barangay</option>
                {barangayOptions.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* SECTION: MOTOR */}
        <div>
          <h3 className="text-xs font-semibold text-gray-700 mb-2">
            Motor & Registration Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs">Motor Model</label>
              <input name="model" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            <div>
              <label className="text-xs">Motor No.</label>
              <input name="motor_no" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            <div>
              <label className="text-xs">Chassis No.</label>
              <input name="chassis_no" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            <div>
              <label className="text-xs">Plate No.</label>
              <input name="plate_no" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs">SC No.</label>
              <input name="sc_no" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
          </div>
        </div>

        {/* SECTION: WORK */}
        <div>
          <h3 className="text-xs font-semibold text-gray-700 mb-2">
            Work & Ownership
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs">Occupation</label>
              <select name="occupation" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option>Tric. Driver</option>
                <option>Tric. Operator</option>
              </select>
            </div>

            <div>
              <label className="text-xs">Ownership Type</label>
              <select name="ownership" onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option>Single</option>
                <option>Partnership</option>
                <option>Cooperative</option>
              </select>
            </div>
          </div>
        </div>

      </div>

      {/* FOOTER */}
      <div className="flex justify-end gap-2 px-4 py-3 border-t bg-gray-50">
        <button 
          onClick={() => setOpen(false)} 
          className="px-4 py-1.5 text-sm border rounded hover:bg-gray-100"
        >
          Cancel
        </button>

        <button 
          onClick={handleSubmit} 
          className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Save Driver
        </button>
      </div>

    </div>
  </div>
)
}
