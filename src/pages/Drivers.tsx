import { useEffect, useState } from "react"
import { supabase } from "../lib/supabaseClient"
import { Search, Plus } from "lucide-react"
import DriversTable from "../components/drivers/DriversTable"
import AddDriverModal from "../components/AddDriverModal"

import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"

type Rider = {
  id: number
  full_name?: string
  license_no?: string
  address?: string
  contact_no?: string
  created_at?: string
}

export default function Drivers() {
  const [drivers, setDrivers] = useState<Rider[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [open, setOpen] = useState(false)
  const [editingDriver, setEditingDriver] = useState<any | null>(null)

  useEffect(() => {
    loadDrivers()
  }, [])

  async function loadDrivers() {
    setLoading(true)

    const { data, error } = await supabase
      .from("drivers")
      .select("*")

    if (!error && data) setDrivers(data)
    setLoading(false)
  }

  // ✅ EDIT DRIVER
  function handleEdit(driver: any) {
    setEditingDriver(driver)
    setOpen(true)
  }

  // ✅ DELETE DRIVER
  async function handleDelete(id: number) {
    const confirmDelete = confirm("Delete this driver?")
    if (!confirmDelete) return

    const { error } = await supabase
      .from("drivers")
      .delete()
      .eq("id", id)

    if (!error) {
      loadDrivers()
    } else {
      alert("Delete failed")
      console.error(error)
    }
  }

  const filteredDrivers = drivers.filter((driver) =>
    (driver.full_name ?? "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (driver.license_no ?? "").toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10 space-y-6">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Drivers Directory</h1>
          <p className="text-gray-500 mt-1">
            View and manage all registered tricycle drivers.
          </p>
        </div>

        <Button 
          onClick={() => {
            setEditingDriver(null)
            setOpen(true)
          }}
          className="shadow-lg"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New Driver
        </Button>
      </div>

      {/* SEARCH */}
      <div className="relative max-w-lg">
        <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
        <Input
          className="pl-10 h-11 bg-white shadow-sm border-gray-200"
          placeholder="Search by name or license number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* TABLE */}
      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading drivers...</div>
      ) : filteredDrivers.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          No drivers found.
        </div>
      ) : (
        <div className="bg-white rounded-xl border p-4 shadow-sm">
          <DriversTable
            drivers={filteredDrivers}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      )}

      {/* MODAL */}
      <AddDriverModal
        open={open}
        setOpen={setOpen}
        onAdded={loadDrivers}
        editingDriver={editingDriver}
      />
    </div>
  )
}
