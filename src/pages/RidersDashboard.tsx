import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import supabase from '../lib/supabase'

// Rider type
type Rider = {
  id: number
  full_name: string
  license_no: string
  address?: string
  contact_no?: string
  created_at: string
}

// Franchise type
type Franchise = {
  id: number
  unit_no: string
  status: string
  Riders?: { full_name: string }[] | null // note: array from Supabase
}

export default function Dashboard() {
  const navigate = useNavigate()

  // States
  const [riders, setRiders] = useState<Rider[]>([])
  const [recentFranchises, setRecentFranchises] = useState<Franchise[]>([])
  const [loading, setLoading] = useState(true)

  const [fullName, setFullName] = useState('')
  const [licenseNo, setLicenseNo] = useState('')
  const [address, setAddress] = useState('')
  const [contactNo, setContactNo] = useState('')

  // On mount: check auth & load data
  useEffect(() => {
    const init = async () => {
      const user = await checkUser()
      if (!user) return

      await Promise.all([loadRiders(), loadRecentFranchises()])
      setLoading(false)
    }

    init()
  }, [])

  // -----------------------------
  // AUTH
  // -----------------------------
  async function checkUser() {
    const { data } = await supabase.auth.getUser()
    if (!data.user) {
      navigate('/login')
      return null
    }
    return data.user
  }

  async function logout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  // -----------------------------
  // LOAD DATA
  // -----------------------------
  async function loadRiders() {
    const { data, error } = await supabase
      .from('Riders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading riders:', error.message)
      return
    }

    setRiders(data ?? [])
  }

  async function loadRecentFranchises() {
    const { data, error } = await supabase
      .from('franchises')
      .select(`
        id,
        unit_no,
        status,
        Riders (full_name)
      `)
      .order('created_at', { ascending: false })
      .limit(5)

    if (error) {
      console.error('Error loading franchises:', error.message)
      return
    }

    // cast to Franchise[] (Riders is an array)
    setRecentFranchises((data ?? []) as unknown as Franchise[])
  }

  // -----------------------------
  // ADD RIDER
  // -----------------------------
  async function addRider(e: React.FormEvent) {
    e.preventDefault()

    const { error } = await supabase.from('Riders').insert({
      full_name: fullName,
      license_no: licenseNo,
      address: address || null,
      contact_no: contactNo || null,
    })

    if (error) {
      alert('Error adding rider: ' + error.message)
      return
    }

    // Reset form & reload
    setFullName('')
    setLicenseNo('')
    setAddress('')
    setContactNo('')
    loadRiders()
  }

  // -----------------------------
  // RENDER
  // -----------------------------
  if (loading) {
    return <p className="p-6 text-center">Loading dashboard...</p>
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Riders Dashboard</h1>
        <button
          onClick={logout}
          className="text-sm text-red-600 hover:underline"
        >
          Logout
        </button>
      </div>

      {/* Main grid: left = Add Rider, right = Riders + Franchises */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left column: Add Rider Form */}
        <div className="col-span-1">
          <form onSubmit={addRider} className="bg-white p-6 rounded-xl shadow space-y-4">
            <h2 className="text-lg font-semibold">Add New Rider</h2>
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              className="border p-2 w-full rounded"
              required
            />
            <input
              type="text"
              placeholder="License No"
              value={licenseNo}
              onChange={e => setLicenseNo(e.target.value)}
              className="border p-2 w-full rounded"
              required
            />
            <input
              type="text"
              placeholder="Address"
              value={address}
              onChange={e => setAddress(e.target.value)}
              className="border p-2 w-full rounded"
            />
            <input
              type="text"
              placeholder="Contact No"
              value={contactNo}
              onChange={e => setContactNo(e.target.value)}
              className="border p-2 w-full rounded"
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Add Rider
            </button>
          </form>
        </div>

        {/* Right column: Riders Table + Recent Franchises */}
        <div className="col-span-2 space-y-6">
          {/* Riders Table */}
          <div className="bg-white rounded-xl shadow p-6 overflow-x-auto">
            <h2 className="text-lg font-semibold mb-4">Riders List</h2>
            {riders.length === 0 ? (
              <p className="text-gray-500">No riders found.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left p-3">Name</th>
                    <th className="text-left p-3">License</th>
                    <th className="text-left p-3">Address</th>
                    <th className="text-left p-3">Contact</th>
                    <th className="text-left p-3">Created At</th>
                  </tr>
                </thead>
                <tbody>
                  {riders.map(r => (
                    <tr key={r.id} className="border-t">
                      <td className="p-3">{r.full_name}</td>
                      <td className="p-3">{r.license_no}</td>
                      <td className="p-3">{r.address ?? '—'}</td>
                      <td className="p-3">{r.contact_no ?? '—'}</td>
                      <td className="p-3">{new Date(r.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Recent Franchise Owners */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Recent Franchise Owners</h2>
            {recentFranchises.length === 0 ? (
              <p className="text-gray-500">No recent franchises found.</p>
            ) : (
              <div className="space-y-3 text-sm">
                {recentFranchises.map(f => (
                  <div
                    key={f.id}
                    className="flex justify-between border-b pb-2 last:border-0"
                  >
                    <div>
                      <p className="font-medium">{f.Riders?.[0]?.full_name ?? '—'}</p>
                      <p className="text-gray-500">Unit No: {f.unit_no}</p>
                    </div>
                    <span className="text-gray-500">{f.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
