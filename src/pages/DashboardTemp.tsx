import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { Users, FileText, Activity } from "lucide-react";

import { Button } from "@/components/ui/button";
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

  const [recentFranchises, setRecentFranchises] = useState<Franchise[]>([]);
  const [recentDrivers, setRecentDrivers] = useState<
    { id: string; full_name: string; date_applied: string }[]
  >([]);
  const [totalDrivers, setTotalDrivers] = useState<number>(0);
  const [totalFranchises, setTotalFranchises] = useState<number>(0);

  useEffect(() => {
    checkUser();
    loadDashboardData();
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
    driver:drivers!franchises_driver_id_fkey (
      id,
      first_name,
      last_name,
      middle_initial
    )
  `,
      )
      .order("created_at", { ascending: false })
      .limit(5);
    console.log("FRANCHISE DATA:", franchiseData);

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

    // =====================
    // DRIVERS
    // =====================
    const { data: driverData, error: driverError } = await supabase
      .from("drivers")
      .select(
        `
      id,
      first_name,
      last_name,
      middle_initial,
      driver_applications (
        date_applied
      )
    `,
      )
      .order("date_applied", {
        foreignTable: "driver_applications",
        ascending: false,
      })
      .limit(4);

    if (driverError) {
      console.error("Driver fetch error:", driverError);
    }

    const formattedDrivers = (driverData || []).map((d: any) => ({
      id: String(d.id),
      full_name:
        `${d.last_name}, ${d.first_name} ${d.middle_initial || ""}`.trim(),
      date_applied: d.driver_applications?.[0]?.date_applied || null,
    }));

    const { count: driverCount } = await supabase
      .from("drivers")
      .select("*", { count: "exact", head: true });

    // =====================
    // SET STATE
    // =====================
    setRecentFranchises(formattedFranchises); // ✅ FIXED
    setRecentDrivers(formattedDrivers);
    setTotalDrivers(driverCount || 0);
    setTotalFranchises(franchiseCount || 0);
  }

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* HEADER */}
      <div className="bg-white/80 backdrop-blur border-b px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-20">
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
          <Card className="shadow-lg rounded-xl border-0 bg-white hover:shadow-xl transition">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">
                  Total Drivers
                </p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {totalDrivers}
                </h3>
              </div>
              <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          {/* TOTAL FRANCHISES */}
          <Card className="shadow-lg rounded-xl border-0 bg-white hover:shadow-xl transition">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">
                  Active Franchises
                </p>
                <h3 className="text-3xl font-bold text-gray-900">
                  {totalFranchises}
                </h3>
              </div>
              <div className="h-10 w-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          {/* SYSTEM STATUS */}
          <Card className="shadow-lg rounded-xl border-0 bg-gradient-to-r from-blue-900 to-indigo-800 text-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-300 uppercase">
                  System Status
                </p>
                <div className="flex items-center gap-2 mt-1 font-bold">
                  <span className="h-2 w-2 bg-green-400 rounded-full"></span>
                  Online
                </div>
              </div>
              <Activity className="h-5 w-5 text-white/70" />
            </CardContent>
          </Card>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* FRANCHISES */}
          <Card className="lg:col-span-8 shadow-lg rounded-xl border-0 bg-white overflow-hidden">
            <CardHeader className="px-6 py-3 border-b bg-gray-50">
              <CardTitle className="text-sm font-bold">
                Franchise Activity
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="bg-gradient-to-r from-[#1A75FF] to-[#17A09E] text-white text-xs px-4 py-2 rounded hover:from-[#1665E0] hover:to-[#13918D] transition-colors"
                onClick={() => navigate("/franchises")}
              >
                View All
              </Button>
            </CardHeader>

            <div className="max-h-[80vh] overflow-y-visible rounded-xl">
              {recentFranchises.length === 0 ? (
                <div className="h-40 flex items-center justify-center text-gray-400 text-sm">
                  No activity recorded.
                </div>
              ) : (
                recentFranchises.map((f) => (
                  <div
                    key={f.id}
                    className="px-6 py-4 flex justify-between hover:bg-gray-50 transition"
                  >
                    <div className="flex gap-4">
                      <div className="h-9 w-9 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold">
                        {f.owners?.[0]?.full_name?.charAt(0) || "U"}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">
                          {f.owners?.[0]?.full_name || "Unknown"}
                        </p>
                        <p className="text-xs text-gray-500">
                          Unit: {f.unit_no}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium border ${
                        f.status === "Active"
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-yellow-50 text-yellow-700 border-yellow-200"
                      }`}
                    >
                      {f.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="lg:col-span-4 shadow-lg rounded-xl border-0 bg-white overflow-hidden">
            <CardHeader className="px-6 py-3 border-b bg-gray-50">
              <CardTitle className="text-sm font-bold text-gray-800">
                Newest Drivers
              </CardTitle>
            </CardHeader>

            <div className="max-h-[300px] overflow-y-auto divide-y scrollbar-thin">
              {recentDrivers.length === 0 ? (
                <p className="text-gray-500 text-sm p-6 text-center">
                  No drivers found.
                </p>
              ) : (
                recentDrivers.map((driver) => (
                  <div
                    key={driver.id}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition"
                  >
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold uppercase shrink-0">
                      {driver.full_name?.charAt(0) || "?"}
                    </div>

                    {/* Name + Date */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {driver.full_name}
                      </p>

                      <p className="text-xs text-gray-500">
                        Applied:{" "}
                        {driver.date_applied
                          ? new Date(driver.date_applied).toLocaleDateString()
                          : "-"}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="p-4 border-t bg-gray-50">
              <Button
                variant="ghost"
                size="sm"
                className="bg-gradient-to-r from-[#1A75FF] to-[#17A09E] text-white text-xs px-4 py-2 rounded hover:from-[#1665E0] hover:to-[#13918D] transition-colors"
                onClick={() => navigate("/drivers")}
              >
                Open Directory →
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}
