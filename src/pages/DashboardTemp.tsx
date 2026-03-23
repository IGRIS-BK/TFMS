import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { Users, FileText, Activity } from "lucide-react";
import ActivitySummary from "@/components/dashboard/ActivitySummary";

import DashboardChart from "@/components/dashboard/DashboardChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Types
type Franchise = {
  id: number;
  unit_no: string;
  status: string;
  created_at: string;
  owners?: { full_name: string }[] | null;
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [timeRange, setTimeRange] = useState("day"); // 🔥 fixed default
  const [recentFranchises, setRecentFranchises] = useState<Franchise[]>([]);

  const [totalDrivers, setTotalDrivers] = useState<number>(0);
  const [totalFranchises, setTotalFranchises] = useState<number>(0);

  useEffect(() => {
    checkUser();
    loadDashboardData();

    const channel = supabase
      .channel("franchise-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "franchises",
        },
        () => {
          loadDashboardData();
        },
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
      `,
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

    const { count: driverCount } = await supabase
      .from("drivers")
      .select("*", { count: "exact", head: true });

    setRecentFranchises(formattedFranchises);
    setTotalDrivers(driverCount || 0);
    setTotalFranchises(franchiseCount || 0);
  }

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* HEADER */}
      <div className="bg-white/90 backdrop-blur border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-20">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Dashboard Overview
          </h1>
          <p className="text-xs text-gray-500">System Activity & Records</p>
        </div>
      </div>

      {/* BODY */}
      <div className="p-6 space-y-6">
        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="shadow-lg rounded-xl border bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 uppercase">
                  Total Operators
                </p>
                <h3 className="text-3xl font-bold">{totalDrivers}</h3>
              </div>
              <Users className="text-red-500" />
            </CardContent>
          </Card>

          <Card className="shadow-lg rounded-xl border bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 uppercase">
                  Active Franchises
                </p>
                <h3 className="text-3xl font-bold">{totalFranchises}</h3>
              </div>
              <FileText className="text-red-500" />
            </CardContent>
          </Card>

          <Card className="shadow-lg rounded-xl bg-gradient-to-r from-red-600 to-red-500 text-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase">System Status</p>
                <div className="flex items-center gap-2 font-bold">
                  <span className="h-2 w-2 bg-green-300 rounded-full"></span>
                  Online
                </div>
              </div>
              <Activity />
            </CardContent>
          </Card>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 📊 LEFT - CHART */}
          <Card className="lg:col-span-8 shadow-lg rounded-xl border bg-white">
            <CardHeader className="flex flex-row items-start justify-between bg-gray-50 px-6 py-4 border-b">
              {/* LEFT SIDE */}
              <div className="flex flex-col">
                <CardTitle className="text-sm font-bold text-gray-800">
                  Franchise Activity
                </CardTitle>
                <p className="text-xs text-gray-500 mt-1">
                  Trends of New, Renew, and Expired franchises
                </p>
              </div>

              {/* RIGHT SIDE */}
              <select
                className="text-xs bg-white text-gray-700 border border-gray-300 rounded-lg px-3 py-1.5 shadow-sm
             hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500
             transition-all cursor-pointer"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
              >
                <option value="all">All</option>
                <option value="day">Day</option>
                <option value="week">Week</option>
                <option value="month">Month</option>
                <option value="year">Year</option>
              </select>
            </CardHeader>

            <CardContent className="p-4">
              <DashboardChart
                franchises={recentFranchises}
                timeRange={timeRange}
              />
            </CardContent>
          </Card>

          {/* 📊 RIGHT - ACTIVITY SUMMARY */}
          <div className="lg:col-span-4">
            <ActivitySummary />
          </div>
        </div>
      </div>
    </main>
  );
}
