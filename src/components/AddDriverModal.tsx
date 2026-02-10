import React, { useState, useEffect } from "react"
import { supabase } from "../lib/supabaseClient"

type AddDriverModalProps = {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  onAdded: () => void
  editingDriver?: any
}

const ZONES = {
  North: ["Bahi", "Dili"],
  Central: ["Brgy Uno", "Tiguion"],
  South: ["Mat Gasan", "Antipolo"]
} as const

type ZoneKey = keyof typeof ZONES | ""

export default function AddDriverModal({
  open,
  setOpen,
  onAdded,
  editingDriver
}: AddDriverModalProps) {

  const [form, setForm] = useState({
    status: "New",
    last_name: "",
    first_name: "",
    middle_initial: "",
    zone: "" as ZoneKey,
    barangay: "",
    sc_no: "",
    unit_count: 1,
    occupation: "Tric. Driver",
    ownership: "Single"
  })

  const [units, setUnits] = useState([
    { model: "", motor_no: "", chassis_no: "", plate_no: "" }
  ])

  useEffect(() => {
  if (!editingDriver) return

  const hasSecondUnit = !!editingDriver.model_2

  setForm({
    status: editingDriver.status || "New",
    last_name: editingDriver.last_name || "",
    first_name: editingDriver.first_name || "",
    middle_initial: editingDriver.middle_initial || "",
    zone: editingDriver.zone || "",
    barangay: editingDriver.barangay || "",
    sc_no: editingDriver.sc_no || "",
    unit_count: hasSecondUnit ? 2 : 1,
    occupation: editingDriver.occupation || "Tric. Driver",
    ownership: editingDriver.ownership || "Single"
  })

  setUnits([
    {
      model: editingDriver.model || "",
      motor_no: editingDriver.motor_no || "",
      chassis_no: editingDriver.chassis_no || "",
      plate_no: editingDriver.plate_no || ""
    },
    ...(hasSecondUnit
      ? [
          {
            model: editingDriver.model_2 || "",
            motor_no: editingDriver.motor_no_2 || "",
            chassis_no: editingDriver.chassis_no_2 || "",
            plate_no: editingDriver.plate_no_2 || ""
          }
        ]
      : [])
  ])
}, [editingDriver])



  const barangayOptions = form.zone ? ZONES[form.zone] : []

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

  function updateUnit(index: number, field: string, value: string) {
    const updated = [...units]
    updated[index][field as keyof typeof updated[0]] = value
    setUnits(updated)
  }

  useEffect(() => {
  if (form.unit_count === 2 && units.length === 1) {
    setUnits(prev => [
      ...prev,
      { model: "", motor_no: "", chassis_no: "", plate_no: "" }
    ])
  }

  if (form.unit_count === 1 && units.length === 2) {
    setUnits(prev => [prev[0]])
  }
}, [form.unit_count])


async function handleSubmit() {

  const payload = {
    ...form,

    date_applied: editingDriver?.date_applied || new Date().toISOString(),

    // UNIT 1
    model: units[0]?.model || "",
    motor_no: units[0]?.motor_no || "",
    chassis_no: units[0]?.chassis_no || "",
    plate_no: units[0]?.plate_no || "",

    // UNIT 2 (optional)
    model_2: units[1]?.model || "",
    motor_no_2: units[1]?.motor_no || "",
    chassis_no_2: units[1]?.chassis_no || "",
    plate_no_2: units[1]?.plate_no || ""
  }

  // UPDATE
  if (editingDriver?.id) {
    const { error } = await supabase
      .from("drivers")
      .update(payload)
      .eq("id", editingDriver.id)

    if (error) {
      alert("Update failed: " + error.message)
      console.error(error)
      return
    }
  }

  // INSERT
  else {
    const driver_no = generateDriverNo()

    const { error } = await supabase.from("drivers").insert([
      {
        no: driver_no,
        ...payload
      }
    ])

    if (error) {
      alert("Insert failed: " + error.message)
      console.error(error)
      return
    }
  }

  onAdded()
  setOpen(false)
}

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex justify-center items-center">

      <div className="bg-white w-[520px] rounded shadow-lg overflow-hidden">

        {/* HEADER */}
        <div className="px-5 py-3 border-b">
          <h2 className="text-lg font-bold">
            {editingDriver ? "Edit Driver" : "Add Driver"}
          </h2>
          <p className="text-xs text-gray-500">
            Fill out driver information
          </p>
        </div>

        {/* BODY */}
        <div className="p-5 space-y-4 overflow-y-auto max-h-[75vh]">

          {/* STATUS */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option>New</option>
                <option>Renew</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium">Units</label>
              <select name="unit_count" value={form.unit_count} onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option value={1}>1 Unit</option>
                <option value={2}>2 Units</option>
              </select>
            </div>
          </div>

          {/* NAME */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs">Last Name</label>
              <input name="last_name" value={form.last_name} onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            <div>
              <label className="text-xs">First Name</label>
              <input name="first_name" value={form.first_name} onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            <div>
              <label className="text-xs">Middle Initial</label>
              <input name="middle_initial" value={form.middle_initial} onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
          </div>

          {/* ADDRESS */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs">Zone</label>
              <select name="zone" value={form.zone} onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option value="">Select Zone</option>
                <option value="North">North</option>
                <option value="Central">Central</option>
                <option value="South">South</option>
              </select>
            </div>

            <div>
              <label className="text-xs">Barangay</label>
              <select name="barangay" value={form.barangay} onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option value="">Select Barangay</option>
                {barangayOptions.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          {/* MOTOR UNITS */}
          <div className="space-y-4">
            {units.map((unit, index) => (
              <div key={index} className="border rounded p-3 space-y-3">

                <h3 className="text-sm font-semibold text-gray-700">
                  Unit {index + 1}
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs">Motor Model</label>
                    <input 
                      value={unit.model} 
                      onChange={(e) => updateUnit(index, "model", e.target.value)} 
                      className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:ring-2 focus:ring-blue-400"
                    />
                  </div>

                  <div>
                    <label className="text-xs">Motor No.</label>
                    <input 
                      value={unit.motor_no} 
                      onChange={(e) => updateUnit(index, "motor_no", e.target.value)} 
                      className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:ring-2 focus:ring-blue-400"
                    />
                  </div>

                  <div>
                    <label className="text-xs">Chassis No.</label>
                    <input 
                      value={unit.chassis_no} 
                      onChange={(e) => updateUnit(index, "chassis_no", e.target.value)} 
                      className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:ring-2 focus:ring-blue-400"
                    />
                  </div>

                  <div>
                    <label className="text-xs">Plate No.</label>
                    <input 
                      value={unit.plate_no} 
                      onChange={(e) => updateUnit(index, "plate_no", e.target.value)} 
                      className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                </div>

              </div>
            ))}
          </div>

          {/* SC NO */}
          <div>
            <label className="text-xs">SC No.</label>
            <input name="sc_no" value={form.sc_no} onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400" />
          </div>

          {/* WORK */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs">Occupation</label>
              <select name="occupation" value={form.occupation} onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option>Tric. Driver</option>
                <option>Tric. Operator</option>
              </select>
            </div>

            <div>
              <label className="text-xs">Ownership</label>
              <select name="ownership" value={form.ownership} onChange={handleChange} className="w-full bg-blue-50 border border-blue-300 px-2 h-9 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option>Single</option>
                <option>Partnership</option>
                <option>Cooperative</option>
              </select>
            </div>
          </div>

        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-2 px-5 py-3 border-t">
          <button 
            onClick={() => setOpen(false)} 
            className="px-3 py-1 border rounded text-sm"
          >
            Cancel
          </button>

          <button 
            onClick={handleSubmit} 
            className="px-4 py-1 bg-black text-white rounded text-sm"
          >
            {editingDriver ? "Update" : "Save"}
          </button>
        </div>

      </div>
    </div>
  )
}
