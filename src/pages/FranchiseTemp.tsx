import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import FranchiseTable from "../components/FranchiseTable"
import FranchiseFormModal from "../components/FranchiseFormModal"

export default function Franchise() {
  const [franchises, setFranchises] = useState<any[]>([])
  const [selected, setSelected] = useState<any | null>(null)
  const [open, setOpen] = useState(false)

  async function loadFranchises() {
    const { data, error } = await supabase.from("franchises").select("*")

    if (error) {
      console.error("Load error:", error)
      return
    }

    setFranchises(data || [])
  }

  useEffect(() => {
    loadFranchises()
  }, [])

  function handleEdit(row: any) {
    setSelected(row)
    setOpen(true)
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this franchise?")) return

    const { error } = await supabase.from("franchises").delete().eq("id", id)

    if (error) {
      alert("Delete failed")
      console.error(error)
      return
    }

    loadFranchises()
  }

  async function handleSave(updated: any) {
    let error

    if (updated.id) {
      const res = await supabase
        .from("franchises")
        .update(updated)
        .eq("id", updated.id)

      error = res.error
    } else {
      const res = await supabase
        .from("franchises")
        .insert(updated)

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

      {/* HEADER */}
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

      {/* TABLE */}
      <FranchiseTable
        franchises={franchises}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* MODAL */}
      {open && (
        <FranchiseFormModal
          data={selected}
          onClose={() => setOpen(false)}
          onSave={handleSave}
        />
      )}

    </div>
  )
}
