import { useEffect, useState } from "react"
import { supabase } from "../lib/supabaseClient"
import { Search, Plus, User, MapPin, Phone, FileText } from "lucide-react"
import DriversTable from "../components/drivers/DriversTable"
import AddDriverModal from "../components/AddDriverModal"

// UI Components
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"

// Types
type Rider = {
  id: number
  full_name: string
  license_no: string
  address: string
  contact_no: string
  created_at?: string
}

export default function Drivers() {

  const [drivers, setDrivers] = useState<Rider[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [open, setOpen] = useState(false)
  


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

  const filteredDrivers = drivers.filter((driver) =>
  (driver.full_name ?? "")
    .toLowerCase()
    .includes(searchTerm.toLowerCase()) ||
  (driver.license_no ?? "")
    .toLowerCase()
    .includes(searchTerm.toLowerCase())
)


  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900">

      <main className="flex-1 p-6 md:p-10 space-y-8 overflow-auto">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Drivers Directory</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              View and manage all registered tricycle drivers.
            </p>
          </div>

          {/* OPEN MODAL BUTTON */}
          <Button onClick={() => setOpen(true)} className="shadow-lg">
            <Plus className="mr-2 h-4 w-4" /> Add New Driver
          </Button>
        </div>

        {/* SEARCH BAR */}
        <div className="relative max-w-lg">
          <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <Input
            className="pl-10 h-11 bg-white shadow-sm border-gray-200"
            placeholder="Search by name or license number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* DRIVERS TABLE OR GRID */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading drivers...</div>
        ) : filteredDrivers.length > 0 ? (
          <div className="bg-white rounded-xl border border-dashed p-6">
            <DriversTable
  drivers={filteredDrivers}

  onEdit={(driver) => {
    setOpen(true)
    console.log("EDIT DRIVER:", driver)
  }}

  onDelete={async (id) => {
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
  }}
/>


          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDrivers.map((driver) => (
              <Card
                key={driver.id}
                className="group hover:shadow-xl transition-all duration-300 border-t-4 border-t-transparent hover:border-t-blue-600"
              >
                <CardHeader className="pb-2 flex flex-row items-start gap-4">
                  <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    <User className="h-6 w-6" />
                  </div>

                  <div className="space-y-1">
                    <CardTitle className="text-base font-bold leading-tight">
                      {driver.full_name}
                    </CardTitle>

                    <CardDescription className="flex items-center gap-1 text-xs bg-gray-100 w-fit px-2 py-0.5 rounded text-gray-600">
                      <FileText className="h-3 w-3" /> {driver.license_no}
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-2">
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <span className="line-clamp-2">{driver.address}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="h-4 w-4 text-gray-400 shrink-0" />
                    <span>{driver.contact_no}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* ADD DRIVER MODAL */}
        <AddDriverModal 
          open={open} 
          setOpen={setOpen} 
          onAdded={loadDrivers} 
        />

      </main>
    </div>
  )
}
