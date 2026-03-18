import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { Users, FileText, Activity } from "lucide-react";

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

  const [timeRange, setTimeRange] = useState("90d");
  const [recentFranchises, setRecentFranchises] = useState<Franchise[]>([]);

  const [totalDrivers, setTotalDrivers] = useState<number>(0);
  const [totalFranchises, setTotalFranchises] = useState<number>(0);

  useEffect(() => {
    checkUser();
    loadDashboardData();

    // 🔥 REALTIME SUBSCRIPTION
    const channel = supabase
      .channel("franchise-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "franchises",
        },
        (payload) => {
          console.log("REALTIME UPDATE:", payload);

          // reload data automatically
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
    // =====================
    // FRANCHISE COUNT
    // =====================
    const { count: franchiseCount, error: franchiseCountError } = await supabase
      .from("franchises")
      .select("*", { count: "exact", head: true });

    if (franchiseCountError) {
      console.error("Franchise count error:", franchiseCountError);
    }

    // =====================
    // RECENT FRANCHISES
    // =====================
    const { data: franchiseData, error: franchiseError } = await supabase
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
    console.log("FRANCHISE DATA:", JSON.stringify(franchiseData, null, 2));

    if (franchiseError) {
      console.error("Franchise fetch error:", franchiseError);
    }

    // ✅ FORMAT FRANCHISES PROPERLY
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

    // =====================
    // SET STATE
    // =====================
    setRecentFranchises(formattedFranchises); // ✅ FIXED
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
          {/* TOTAL DRIVERS */}
          <Card className="shadow-lg rounded-xl border border-gray-100 bg-white hover:shadow-xl transition">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">
                  Total Operators
                </p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {totalDrivers}
                </h3>
              </div>

              <div className="h-10 w-10 bg-red-100 text-red-600 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          {/* TOTAL FRANCHISES */}
          <Card className="shadow-lg rounded-xl border border-gray-100 bg-white hover:shadow-xl transition">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">
                  Active Franchises
                </p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {totalFranchises}
                </h3>
              </div>

              <div className="h-10 w-10 bg-red-100 text-red-600 rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          {/* SYSTEM STATUS */}
          <Card className="shadow-lg rounded-xl border border-white bg-gradient-to-r from-red-600 to-red-500 text-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-white/80 uppercase">
                  System Status
                </p>

                <div className="flex items-center gap-2 mt-1 font-bold">
                  <span className="h-2 w-2 bg-green-300 rounded-full"></span>
                  Online
                </div>
              </div>

              <Activity className="h-5 w-5 text-white/80" />
            </CardContent>
          </Card>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-8 shadow-lg rounded-xl border bg-white">
            <CardHeader className="flex flex-row items-center justify-between px-6 py-3 border-b bg-gray-50">
              <div>
                <CardTitle className="text-sm font-bold">
                  Franchise Activity
                </CardTitle>
                <p className="text-xs text-gray-500">
                  Trends of New, Renew, and Expired franchises
                </p>
              </div>

              {/* 🔥 FILTER */}
              <select
                className="text-xs border rounded-md px-2 py-1"
                onChange={(e) => setTimeRange(e.target.value)}
              >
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
        </div>
      </div>
    </main>
  );
}
