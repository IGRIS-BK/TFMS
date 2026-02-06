import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Users, FileText, PlusCircle, LogOut, LayoutDashboard, Activity } from 'lucide-react'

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
    // 1. Fetch Franchises
    const { data: franchiseData, count: franchiseCount } = await supabase
      .from('franchises')
      .select(`id, unit_no, status, created_at, owners(full_name)`, { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(10)

    // 2. Fetch Drivers
    const { data: driverData, count: driverCount } = await supabase
      .from('drivers')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(10)

    if (franchiseData) setRecentFranchises(franchiseData)
    if (driverData) setRecentDrivers(driverData)
    setStats({ drivers: driverCount || 0, franchises: franchiseCount || 0 })
  }

  async function logout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    // OUTER WRAPPER: Ensures full viewport usage
    <div className="h-screen w-screen flex bg-gray-50 dark:bg-gray-900 font-sans overflow-hidden">
      
      {/* --- SIDEBAR (Fixed Width) --- */}
      <aside className="w-64 bg-white dark:bg-gray-800 shadow-xl border-r border-gray-100 flex flex-col shrink-0 z-30">
        <div className="p-6 pb-4">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-blue-600" />
            AdminPanel
          </h2>
        </div>
        
        <nav className="flex flex-col gap-1 px-3 flex-1 overflow-y-auto">
          <Button variant="secondary" className="justify-start w-full font-medium shadow-sm bg-blue-50 text-blue-700" onClick={() => navigate('/')}>
            Dashboard
          </Button>
          <Button variant="ghost" className="justify-start w-full text-gray-600 hover:bg-gray-100" onClick={() => navigate('/drivers')}>
            Drivers Directory
          </Button>
          <Button variant="ghost" className="justify-start w-full text-gray-600 hover:bg-gray-100" onClick={() => navigate('/franchises')}>
            Franchise Records
          </Button>
        </nav>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <Button variant="destructive" className="w-full justify-start gap-2 shadow-sm" onClick={logout}>
            <LogOut className="h-4 w-4" /> Logout
          </Button>
        </div>
      </aside>

      {/* --- MAIN CONTENT (Grow to fill remaining width) --- */}
      {/* 'flex-1' and 'w-0' is a CSS trick to force flex items to shrink/grow properly without overflowing */}
      <main className="flex-1 w-0 flex flex-col h-full bg-gray-50">
        
        {/* HEADER */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center w-full shadow-sm z-20">
          <div>
             <h1 className="text-xl font-bold text-gray-900">Dashboard Overview</h1>
             <p className="text-xs text-gray-500">System Activity & Records</p>
          </div>
          <Button size="sm" onClick={() => navigate('/drivers')} className="bg-blue-600 hover:bg-blue-700 shadow-sm gap-2">
             <PlusCircle className="h-4 w-4" /> Add Driver
          </Button>
        </div>

        {/* SCROLLABLE AREA - This must be w-full to hit the right edge */}
        <div className="flex-1 overflow-y-auto p-4 w-full">
          <div className="w-full space-y-4 max-w-full">
            
            {/* 1. STATS ROW */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
              <Card className="shadow-sm border-l-4 border-l-blue-500 bg-white">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Drivers</p>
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
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Franchises</p>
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
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">System Status</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span className="font-bold text-md">Online</span>
                      </div>
                    </div>
                    <Activity className="h-4 w-4 text-gray-400" />
                </CardContent>
              </Card>
            </div>

            {/* 2. SPLIT VIEW - Stretched to edges */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 w-full h-full pb-4">
              
              {/* LEFT COLUMN: 8/12 (66%) */}
              <Card className="lg:col-span-8 shadow-sm border-gray-200 flex flex-col bg-white">
                <CardHeader className="py-3 px-5 border-b border-gray-100 bg-gray-50/50 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-bold text-gray-800">Franchise Activity</CardTitle>
                  <Button variant="link" size="sm" className="h-auto p-0 text-blue-600 text-xs" onClick={() => navigate('/franchises')}>View All</Button>
                </CardHeader>
                <div className="flex-1 overflow-auto">
                  {recentFranchises.length === 0 ? (
                    <div className="h-32 flex items-center justify-center text-gray-400 text-sm">No activity recorded.</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {recentFranchises.map((f) => (
                        <div key={f.id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold border border-indigo-100 shrink-0">
                              {f.owners?.[0]?.full_name?.charAt(0) || "U"}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-xs text-gray-900 truncate">{f.owners?.[0]?.full_name || "Unknown"}</p>
                              <p className="text-[11px] text-gray-500">Unit: <span className="font-mono text-gray-700">{f.unit_no}</span></p>
                            </div>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase shrink-0 ${
                            f.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                          }`}>
                            {f.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>

              {/* RIGHT COLUMN: 4/12 (33%) - Fills the rest of the screen width */}
              <Card className="lg:col-span-4 shadow-sm border-gray-200 flex flex-col bg-white">
                <CardHeader className="py-3 px-5 border-b border-gray-100 bg-gray-50/50">
                  <CardTitle className="text-sm font-bold text-gray-800">Newest Drivers</CardTitle>
                </CardHeader>
                <div className="flex-1 overflow-auto">
                   {recentDrivers.length === 0 ? (
                      <div className="h-32 flex items-center justify-center text-gray-400 text-sm">No drivers found.</div>
                   ) : (
                     <div className="divide-y divide-gray-100">
                       {recentDrivers.map((d) => (
                         <div key={d.id} className="px-5 py-3 flex items-center gap-3 hover:bg-gray-50">
                            <div className="h-8 w-8 rounded bg-gray-100 flex items-center justify-center text-[10px] text-gray-500 font-mono border border-gray-200 shrink-0">
                              {d.license_no.slice(-3)}
                            </div>
                            <div className="min-w-0 flex-1">
                               <p className="text-sm font-medium text-gray-900 truncate">{d.full_name}</p>
                               <div className="flex justify-between items-center mt-0.5">
                                  <p className="text-[10px] text-gray-400 truncate">{d.license_no}</p>
                                  <p className="text-[10px] text-gray-300 whitespace-nowrap">{new Date(d.created_at).toLocaleDateString()}</p>
                               </div>
                            </div>
                         </div>
                       ))}
                     </div>
                   )}
                </div>
                <div className="p-3 border-t border-gray-100 bg-gray-50/30">
                   <Button variant="ghost" size="sm" className="w-full text-blue-600 text-xs h-8" onClick={() => navigate('/drivers')}>
                      Open Directory &rarr;
                   </Button>
                 </div>
              </Card>

            </div>
          </div>
        </div>
      </main>
    </div>
  )
}