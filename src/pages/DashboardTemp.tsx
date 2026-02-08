import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Users, FileText, PlusCircle, Activity } from 'lucide-react'

// UI Components
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

// Types
type Franchise = {
  id: number
  unit_no: string
  status: string
  created_at: string
  owners?: { full_name: string }[] | null
}

type Driver = {
  id: number
  full_name: string
  license_no: string
  created_at: string
}

export default function Dashboard() {
  const navigate = useNavigate()

  const [recentFranchises, setRecentFranchises] = useState<Franchise[]>([])
  const [recentDrivers, setRecentDrivers] = useState<Driver[]>([])
  const [stats, setStats] = useState({ drivers: 0, franchises: 0 })

  useEffect(() => {
    checkUser()
    loadDashboardData()
  }, [])

  async function checkUser() {
    const { data } = await supabase.auth.getUser()
    if (!data.user) navigate('/login')
  }

  async function loadDashboardData() {
    const { data: franchiseData, count: franchiseCount } = await supabase
      .from('franchises')
      .select(`id, unit_no, status, created_at, owners(full_name)`, { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(10)

    const { data: driverData, count: driverCount } = await supabase
      .from('drivers')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(10)

    if (franchiseData) setRecentFranchises(franchiseData)
    if (driverData) setRecentDrivers(driverData)
    setStats({ drivers: driverCount || 0, franchises: franchiseCount || 0 })
  }

  return (
    <main className="w-full min-h-screen bg-gray-50">

      {/* HEADER */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center w-full shadow-sm z-20">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-xs text-gray-500">System Activity & Records</p>
        </div>

        <Button
          size="sm"
          onClick={() => navigate('/drivers')}
          className="bg-blue-600 hover:bg-blue-700 shadow-sm gap-2"
        >
          <PlusCircle className="h-4 w-4" /> Add Driver
        </Button>
      </div>

      {/* BODY */}
      <div className="flex-1 overflow-y-auto p-4 w-full">
        <div className="w-full space-y-4 max-w-full">

          {/* STATS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
            <Card className="shadow-sm border-l-4 border-l-blue-500 bg-white">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Total Drivers</p>
                  <h3 className="text-2xl font-bold text-gray-900">{stats.drivers}</h3>
                </div>
                <div className="h-8 w-8 bg-blue-100 text-blue-600 rounded flex items-center justify-center">
                  <Users className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-l-4 border-l-green-500 bg-white">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Active Franchises</p>
                  <h3 className="text-2xl font-bold text-gray-900">{stats.franchises}</h3>
                </div>
                <div className="h-8 w-8 bg-green-100 text-green-600 rounded flex items-center justify-center">
                  <FileText className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm bg-gray-900 text-white border-0">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">System Status</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="h-2 w-2 bg-green-500 rounded-full"></span>
                    <span className="font-bold">Online</span>
                  </div>
                </div>
                <Activity className="h-4 w-4 text-gray-400" />
              </CardContent>
            </Card>
          </div>

          {/* MAIN GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

            {/* FRANCHISES */}
            <Card className="lg:col-span-8 shadow-sm border-gray-200 flex flex-col bg-white">
              <CardHeader className="py-3 px-5 border-b bg-gray-50/50 flex justify-between">
                <CardTitle className="text-sm font-bold text-gray-800">Franchise Activity</CardTitle>
                <Button variant="link" size="sm" className="text-blue-600 text-xs" onClick={() => navigate('/franchises')}>
                  View All
                </Button>
              </CardHeader>

              <div className="flex-1 overflow-auto">
                {recentFranchises.length === 0 ? (
                  <div className="h-32 flex items-center justify-center text-gray-400 text-sm">
                    No activity recorded.
                  </div>
                ) : (
                  <div className="divide-y">
                    {recentFranchises.map((f) => (
                      <div key={f.id} className="px-5 py-3 flex justify-between hover:bg-gray-50">
                        <div className="flex gap-3">
                          <div className="h-8 w-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold">
                            {f.owners?.[0]?.full_name?.charAt(0) || "U"}
                          </div>
                          <div>
                            <p className="text-xs font-semibold">{f.owners?.[0]?.full_name || "Unknown"}</p>
                            <p className="text-[11px] text-gray-500">Unit: {f.unit_no}</p>
                          </div>
                        </div>

                        <span className={`text-[10px] px-2 py-0.5 rounded border ${
                          f.status === 'Active'
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                        }`}>
                          {f.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* DRIVERS */}
            <Card className="lg:col-span-4 shadow-sm border-gray-200 flex flex-col bg-white">
              <CardHeader className="py-3 px-5 border-b bg-gray-50/50">
                <CardTitle className="text-sm font-bold text-gray-800">Newest Drivers</CardTitle>
              </CardHeader>

              <div className="flex-1 overflow-auto">
                {recentDrivers.length === 0 ? (
                  <div className="h-32 flex items-center justify-center text-gray-400 text-sm">
                    No drivers found.
                  </div>
                ) : (
                  <div className="divide-y">
                    {recentDrivers.map((d) => (
                      <div key={d.id} className="px-5 py-3 flex gap-3 hover:bg-gray-50">
                        <div className="h-8 w-8 bg-gray-100 flex items-center justify-center text-[10px] font-mono border">
                          {d.license_no.slice(-3)}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{d.full_name}</p>
                          <div className="flex justify-between text-[10px] text-gray-400">
                            <span>{d.license_no}</span>
                            <span>{new Date(d.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-3 border-t bg-gray-50/30">
                <Button variant="ghost" size="sm" className="w-full text-blue-600 text-xs" onClick={() => navigate('/drivers')}>
                  Open Directory →
                </Button>
              </div>
            </Card>

          </div>
        </div>
      </div>

    </main>
  )
}
