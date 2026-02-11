import React, { useState, useEffect } from "react"
import { supabase } from "../lib/supabaseClient"
import { toast } from "sonner"
import { useQueryClient } from "@tanstack/react-query"

type AddDriverModalProps = {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  editingDriver?: any
}

const ZONES = {
  North: ["Bahi", "Dili"],
  Central: ["Brgy Uno", "Tiguion"],
  South: ["Mat Gasan", "Antipolo"]
} as const

type ZoneKey = keyof typeof ZONES | ""

type Unit = {
  make: string
  model: string
  motor_no: string
  chassis_no: string
  plate_no: string
}

type UnitField = keyof Unit

export default function AddDriverModal({
  open,
  setOpen,
  editingDriver
}: AddDriverModalProps) {

  const queryClient = useQueryClient()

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

  const [units, setUnits] = useState<Unit[]>([
    { make: "", model: "", motor_no: "", chassis_no: "", plate_no: "" }
  ])

  const barangayOptions = form.zone ? ZONES[form.zone] : []

  // Load edit data
  useEffect(() => {
    if (!editingDriver) return

    setForm({
      status: editingDriver.status || "New",
      last_name: editingDriver.last_name || "",
      first_name: editingDriver.first_name || "",
      middle_initial: editingDriver.middle_initial || "",
      zone: editingDriver.zone || "",
      barangay: editingDriver.barangay || "",
      sc_no: editingDriver.sc_no || "",
      unit_count: editingDriver.unit_count || 1,
      occupation: editingDriver.occupation || "Tric. Driver",
      ownership: editingDriver.ownership || "Single"
    })

    setUnits(
      editingDriver.vehicles?.length
        ? editingDriver.vehicles
        : [{ make: "", model: "", motor_no: "", chassis_no: "", plate_no: "" }]
    )
  }, [editingDriver])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target

    setForm(prev => ({
      ...prev,
      [name]: name === "unit_count" ? Number(value) : value
    }))
  }

  function updateUnit(index: number, field: UnitField, value: string) {
    setUnits(prev => {
      const updated = [...prev]
      updated[index] = { ...updated[index], [field]: value }
      return updated
    })
  }

async function handleSave() {
  try {
    let driverId = editingDriver?.id

    // 1️⃣ CREATE DRIVER IF NEW
    if (!editingDriver) {
      const { data, error } = await supabase
        .from("drivers")
        .insert({
          first_name: form.first_name,
          middle_initial: form.middle_initial,
          last_name: form.last_name,
          occupation: form.occupation,
          no: Date.now()
        })
        .select()
        .single()

      if (error) throw error
      driverId = data.id
    }

    if (!driverId) throw new Error("Driver ID missing")

    // 2️⃣ UPSERT ADDRESS (avoid duplicates)
    const { error: addressError } = await supabase
      .from("driver_addresses")
      .upsert({
        driver_id: driverId,
        zone: form.zone || null,
        barangay: form.barangay || null,
        municipal: "Bagabag",
        province: "Nueva Vizcaya"
      }, { onConflict: "driver_id" })

    if (addressError) throw addressError

    // 3️⃣ UPSERT APPLICATION
    const { error: applicationError } = await supabase
      .from("driver_applications")
      .upsert({
        driver_id: driverId,
        status: form.status,
        ownership: form.ownership,
        unit_count: Number(form.unit_count),
        sc_no: form.sc_no || null,
        date_applied: new Date().toISOString()
      }, { onConflict: "driver_id" })

    if (applicationError) throw applicationError

    // 4️⃣ DELETE OLD VEHICLES
    await supabase
      .from("driver_vehicles")
      .delete()
      .eq("driver_id", driverId)

    // 5️⃣ INSERT VEHICLES (SKIP EMPTY)
    for (const unit of units) {
      const isEmpty = !unit.make && !unit.model && !unit.motor_no && !unit.plate_no
      if (isEmpty) continue

      const { error: vehicleError } = await supabase
        .from("driver_vehicles")
        .insert({
          driver_id: driverId,
          make: unit.make || null,
          model: unit.model || null,
          motor_no: unit.motor_no || null,
          chassis_no: unit.chassis_no || null,
          plate_no: unit.plate_no || null
        })

      if (vehicleError) throw vehicleError
    }

    await queryClient.invalidateQueries({ queryKey: ["drivers"] })

    toast.success(editingDriver ? "Driver updated" : "Driver added")
    setOpen(false)

  } catch (err: any) {
    console.error("SAVE DRIVER ERROR FULL:", err)
    toast.error(err?.message || "Failed to save driver — check console")
  }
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
        </div>

        {/* BODY — UNCHANGED */}
        <div className="p-5 space-y-4 overflow-y-auto max-h-[75vh]">

          {/* STATUS */}
          <div className="grid grid-cols-2 gap-3">
            <select name="status" value={form.status} onChange={handleChange} className="border p-2 rounded">
              <option>New</option>
              <option>Renew</option>
            </select>

            <select name="unit_count" value={form.unit_count} onChange={handleChange} className="border p-2 rounded">
              <option value={1}>1 Unit</option>
              <option value={2}>2 Units</option>
            </select>
          </div>

          {/* NAME */}
          <div className="grid grid-cols-3 gap-3">
            <input name="last_name" placeholder="Last Name" value={form.last_name} onChange={handleChange} className="border p-2 rounded" />
            <input name="first_name" placeholder="First Name" value={form.first_name} onChange={handleChange} className="border p-2 rounded" />
            <input name="middle_initial" placeholder="Middle Initial" value={form.middle_initial} onChange={handleChange} className="border p-2 rounded" />
          </div>

          {/* ADDRESS */}
          <div className="grid grid-cols-2 gap-3">
            <select name="zone" value={form.zone} onChange={handleChange} className="border p-2 rounded">
              <option value="">Select Zone</option>
              <option value="North">North</option>
              <option value="Central">Central</option>
              <option value="South">South</option>
            </select>

            <select name="barangay" value={form.barangay} onChange={handleChange} className="border p-2 rounded">
              <option value="">Select Barangay</option>
              {barangayOptions.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          {/* VEHICLES */}
          {units.map((unit, index) => (
            <div key={index} className="border p-3 rounded space-y-2">
              <p className="font-semibold text-sm">Unit {index + 1}</p>

              <input placeholder="Make" value={unit.make} onChange={(e) => updateUnit(index, "make", e.target.value)} className="border p-2 w-full rounded" />
              <input placeholder="Model" value={unit.model} onChange={(e) => updateUnit(index, "model", e.target.value)} className="border p-2 w-full rounded" />
              <input placeholder="Motor No." value={unit.motor_no} onChange={(e) => updateUnit(index, "motor_no", e.target.value)} className="border p-2 w-full rounded" />
              <input placeholder="Chassis No." value={unit.chassis_no} onChange={(e) => updateUnit(index, "chassis_no", e.target.value)} className="border p-2 w-full rounded" />
              <input placeholder="Plate No." value={unit.plate_no} onChange={(e) => updateUnit(index, "plate_no", e.target.value)} className="border p-2 w-full rounded" />
            </div>
          ))}

          {/* EXTRA */}
          <input name="sc_no" placeholder="SC No." value={form.sc_no} onChange={handleChange} className="border p-2 w-full rounded" />

          <select name="occupation" value={form.occupation} onChange={handleChange} className="border p-2 w-full rounded">
            <option>Tric. Driver</option>
            <option>Tric. Operator</option>
          </select>

          <select name="ownership" value={form.ownership} onChange={handleChange} className="border p-2 w-full rounded">
            <option>Single</option>
            <option>Partnership</option>
            <option>Cooperative</option>
          </select>

        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-2 px-5 py-3 border-t">
          <button onClick={() => setOpen(false)} className="px-3 py-1 border rounded">
            Cancel
          </button>

          <button onClick={handleSave} className="px-4 py-1 bg-black text-white rounded">
            {editingDriver ? "Update" : "Save"}
          </button>
        </div>

      </div>
    </div>
  )
}
