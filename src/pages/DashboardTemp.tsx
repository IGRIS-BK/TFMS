import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

import DashboardMainGrid from "@/components/dashboard/DashboardMainGrid";
import DashboardBottomGrid from "@/components/dashboard/DashboardBottomGrid";
import DashboardStats from "@/components/dashboard/DashboardStats";

type Franchise = {
  id: number;
  unit_no: string;
  status: string;
  created_at: string;
  owners?: { full_name: string }[] | null;
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [cancellations, setCancellations] = useState<any[]>([]);
  const [recentFranchises, setRecentFranchises] = useState<Franchise[]>([]);

  const [totalDrivers, setTotalDrivers] = useState<number>(0);
  const [totalFranchises, setTotalFranchises] = useState<number>(0);
  const [todaCount, setTodaCount] = useState(0);

  useEffect(() => {
    checkUser();
    loadDashboardData();

    const channel = supabase
      .channel("franchise-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "franchises" },
        () => { loadDashboardData(); }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function checkUser() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) navigate("/login");
  }

  async function loadDashboardData() {
    const { count: franchiseCount } = await supabase
      .from("franchises")
      .select("*", { count: "exact", head: true });

    const { data: franchiseData } = await supabase
      .from("franchises")
      .select(
        `
        id,
        unit_no,
        status,
        created_at,
        expires_at,
        driver:drivers!franchises_driver_id_fkey (
          id,
          last_name,
          first_name,
          middle_initial
        )
      `
      )
      .order("created_at", { ascending: false });

    const formattedFranchises = (franchiseData || []).map((f: any) => ({
      ...f,
      owners: [
        {
          full_name: f.driver
            ? `${f.driver.last_name}, ${f.driver.first_name} ${f.driver.middle_initial || ""}`.trim()
            : "Unknown",
        },
      ],
    }));

    const { count } = await supabase
      .from("todas")
      .select("*", { count: "exact", head: true });

    setTodaCount(count || 0);

    const { count: driverCount } = await supabase
      .from("drivers")
      .select("*", { count: "exact", head: true });

    const { data: cancellationData } = await supabase
      .from("franchise_cancellations")
      .select("*");

    setRecentFranchises(formattedFranchises);
    setTotalDrivers(driverCount || 0);
    setTotalFranchises(franchiseCount || 0);
    setCancellations(cancellationData || []);
  }

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">

      {/* HEADER */}
      <div className="bg-white/90 backdrop-blur border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-20">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-xs text-gray-500">System Activity & Records</p>
        </div>
      </div>

      {/* BODY */}
      <div className="p-6 space-y-6">
        <DashboardStats
          totalDrivers={totalDrivers}
          totalFranchises={totalFranchises}
          todaCount={todaCount}
        />

        <DashboardMainGrid
          filteredFranchises={recentFranchises}
          filteredCancellations={cancellations}
        />

        {/* NEW BOTTOM SECTION */}
        <DashboardBottomGrid />
      </div>

    </main>
  );
}