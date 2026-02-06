// src/App.tsx
import { Routes, Route, Navigate } from 'react-router-dom'
import LoginTemp from './pages/LoginTemp'
import Dashboard from './pages/DashboardTemp'
import { useEffect, useState } from 'react'
import supabase from './lib/supabase'

export default function App() {
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Check auth session on mount
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession()
      setSession(data.session)
      setLoading(false)
    }

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    init()

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  if (loading) return <p>Loading...</p>

  return (
    <Routes>
      <Route
        path="/login"
        element={session ? <Navigate to="/dashboard" /> : <LoginTemp />}
      />
      <Route
        path="/dashboard"
        element={session ? <Dashboard /> : <Navigate to="/login" />}
      />
      <Route path="*" element={<Navigate to={session ? "/dashboard" : "/login"} />} />
    </Routes>
  )
}
