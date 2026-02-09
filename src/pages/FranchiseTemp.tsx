import { useEffect, useState } from "react"
import  supabase  from "../lib/supabase"
import FranchiseTable from "../components/FranchiseTable"
import FranchiseFormModal from "../components/FranchiseFormModal"

export default function Franchise() {
  const [franchises, setFranchises] = useState<any[]>([])
  const [selected, setSelected] = useState<any | null>(null)
  const [open, setOpen] = useState(false)

  async function loadFranchises() {
    const { data } = await supabase.from("franchises").select("*")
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

    await supabase.from("franchises").delete().eq("id", id)
    loadFranchises()
  }

  async function handleSave(updated: any) {
    if (updated.id) {
      await supabase.from("franchises").update(updated).eq("id", updated.id)
    } else {
      await supabase.from("franchises").insert(updated)
    }

    setOpen(false)
    setSelected(null)
    loadFranchises()
  }

  return (
    <div className="p-4">

      <button
        onClick={() => { setSelected(null); setOpen(true) }}
        className="mb-4 px-4 py-2 bg-black text-white rounded"
      >
        Add Franchise
      </button>

      <FranchiseTable
        franchises={franchises}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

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
