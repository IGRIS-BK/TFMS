import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

import LoginTemp from "./pages/LoginTemp";
import Dashboard from "./pages/DashboardTemp";
import Drivers from "./pages/Drivers";
import FranchiseTemp from "./pages/FranchiseTemp";
import DashboardLayout from "./layouts/DashboardLayout";
import ResetPassword from "./pages/ResetPassword";
import Archives from "./pages/Archives";
import TodaPage from "./pages/TodaPage";

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);
    };

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      },
    );

    init();

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  if (loading) return <p className="p-6">Loading...</p>;

  const isRecovery = window.location.hash.includes("type=recovery");
  return (
    <Routes>
      {/* LOGIN */}
      <Route
        path="/login"
        element={
          session && !isRecovery ? <Navigate to="/dashboard" /> : <LoginTemp />
        }
      />

      <Route path="/reset-password" element={<ResetPassword />} />

      {/* PROTECTED DASHBOARD AREA */}
      {session && (
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/drivers" element={<Drivers />} />

          <Route path="/franchises" element={<FranchiseTemp />} />

          <Route path="/archives" element={<Archives />} />

          <Route path="/toda" element={<TodaPage />} />
        </Route>
      )}

      {/* FALLBACK */}
      <Route
        path="*"
        element={
          isRecovery ? (
            <Navigate to="/reset-password" />
          ) : (
            <Navigate to={session ? "/dashboard" : "/login"} />
          )
        }
      />
    </Routes>
  );
}
