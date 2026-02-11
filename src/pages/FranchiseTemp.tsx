import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import FranchiseTable from "../components/FranchiseTable"
import FranchiseFormModal from "../components/FranchiseFormModal"

type Driver = {
  id: string
  first_name: string
  last_name: string
  make: string | null
  model: string | null
  units: string | null
}

type FranchiseRow = {
  id?: string
  franchise_no?: string
  status?: string
  driver_id?: string
  drivers?: Driver[]
}

export default function Franchise() {
  const [franchises, setFranchises] = useState<FranchiseRow[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [selected, setSelected] = useState<FranchiseRow | null>(null)
  const [open, setOpen] = useState(false)

  // Load franchises WITH driver join
  async function loadFranchises() {
    const { data, error } = await supabase
      .from("franchise")
      .select(`
        id,
        franchise_no,
        status,
        driver_id,
        drivers (
          id,
          first_name,
          last_name,
          make,
          model,
          units
        )
      `)

    if (error) {
      console.error("Load error:", error)
      return
    }

    setFranchises(data ?? [])
  }

  // Load drivers for dropdown
  useEffect(() => {
    async function loadDrivers() {
      const { data, error } = await supabase
        .from("drivers")
        .select("id, first_name, last_name, make, model, units")
        .order("last_name")

      if (error) {
        console.error("Driver load error:", error)
        return
      }

      setDrivers(data ?? [])
    }

    loadDrivers()
    loadFranchises()
  }, [])

  function handleEdit(row: FranchiseRow) {
    setSelected(row)
    setOpen(true)
  }

  async function handleDelete(id: string) {
  if (!id) return
  if (!confirm("Delete this franchise?")) return

  const { error } = await supabase.from("franchise").delete().eq("id", id)

  if (error) {
    alert("Delete failed")
    console.error(error)
    return
  }

  loadFranchises()
}

  async function handleSave(updated: FranchiseRow) {
    if (!updated.driver_id) {
      alert("You must select a driver")
      return
    }

    let error

    if (updated.id) {
      const res = await supabase
        .from("franchise")
        .update({
          franchise_no: updated.franchise_no,
          status: updated.status,
          driver_id: updated.driver_id
        })
        .eq("id", updated.id)

      error = res.error
    } else {
      const res = await supabase
        .from("franchise")
        .insert({
          franchise_no: updated.franchise_no,
          status: updated.status,
          driver_id: updated.driver_id
        })

      error = res.error
    }

    if (error) {
      alert("Save failed")
      console.error(error)
      return
    }

    setOpen(false)
    setSelected(null)
    loadFranchises()
  }

  return (
    <div className="p-6 space-y-4">

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Franchise Directory</h1>
          <p className="text-gray-500 mt-1">
            View and manage all registered franchises.
          </p>
        </div>

        <button
          onClick={() => {
            setSelected(null)
            setOpen(true)
          }}
          className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 transition"
        >
          Add Franchise
        </button>
      </div>

      <FranchiseTable
        franchises={franchises}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {open && (
        <FranchiseFormModal
          data={selected}
          drivers={drivers}
          onClose={() => setOpen(false)}
          onSave={handleSave}
        />
      )}

    </div>
  )
}
