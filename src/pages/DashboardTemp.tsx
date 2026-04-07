import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { Users, FileText, Activity } from "lucide-react";
import ActivitySummary from "@/components/dashboard/ActivitySummary";

import WeeklySummary from "@/components/dashboard/WeeklySummary";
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

  const [cancellations, setCancellations] = useState<any[]>([]);
  const [recentFranchises, setRecentFranchises] = useState<Franchise[]>([]);

  const [totalDrivers, setTotalDrivers] = useState<number>(0);
  const [totalFranchises, setTotalFranchises] = useState<number>(0);
  const [todaCount, setTodaCount] = useState(0);

  const [filterMode, setFilterMode] = useState<"year" | "month" | "week">(
    "year",
  );
  const [selectedMonth, setSelectedMonth] = useState<number | "">("");
  const [selectedWeek, setSelectedWeek] = useState<number | "">("");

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

    const { count } = await supabase
      .from("todas")
      .select("*", { count: "exact", head: true });

    setTodaCount(count || 0);

    const { count: driverCount } = await supabase
      .from("drivers")
      .select("*", { count: "exact", head: true });

    // 🔥 ADD THIS
    const { data: cancellationData } = await supabase
      .from("franchise_cancellations")
      .select("*");

    setRecentFranchises(formattedFranchises);
    setTotalDrivers(driverCount || 0);
    setTotalFranchises(franchiseCount || 0);

    // 🔥 ADD THIS
    setCancellations(cancellationData || []);
  }

  function getWeekOfMonth(date: Date) {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    return Math.ceil((date.getDate() + firstDay.getDay()) / 7);
  }

  // 🔵 FILTER FRANCHISES
  const filteredFranchises = recentFranchises.filter((f) => {
    const date = new Date(f.created_at);

    if (filterMode === "year") return true;

    if (selectedMonth !== "" && date.getMonth() !== selectedMonth) {
      return false;
    }

    if (filterMode === "week" && selectedWeek !== "") {
      const week = getWeekOfMonth(date);
      if (week !== selectedWeek) return false;
    }

    return true;
  });

  // 🔴 FILTER CANCELLATIONS
  const filteredCancellations = cancellations.filter((c) => {
    const date = new Date(c.cancelled_at);

    if (filterMode === "year") return true;

    if (selectedMonth !== "" && date.getMonth() !== selectedMonth) {
      return false;
    }

    if (filterMode === "week" && selectedWeek !== "") {
      const week = getWeekOfMonth(date);
      if (week !== selectedWeek) return false;
    }

    return true;
  });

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

          <Card className="shadow-lg rounded-xl bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide opacity-80">
                  Total TODA
                </p>

                <div className="text-2xl font-bold">{todaCount}</div>

                <p className="text-xs opacity-70 mt-1">
                  Registered Associations
                </p>
              </div>

              <Activity className="opacity-80" />
            </CardContent>
          </Card>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 📊 LEFT - WEEKLY SUMMARY */}
          <Card className="lg:col-span-8 shadow-lg rounded-xl border bg-white">
            <CardHeader className="flex flex-row items-start justify-between bg-gray-50 px-6 py-4 border-b">
              <div className="flex flex-col">
                <CardTitle className="text-sm font-bold text-gray-800">
                  Weekly Franchise Activity
                </CardTitle>
                <p className="text-xs text-gray-500 mt-1">
                  Summary of New, Renew, and Cancelled operators (Monday–Friday)
                </p>
              </div>
            </CardHeader>

            <CardContent className="p-4">
              {/* 🔥 FILTER */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                {/* MODE (SEGMENTED BUTTONS) */}
                <div className="flex rounded-lg border-2 border-red-500 overflow-hidden shadow-sm">
                  {["year", "month", "week"].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => {
                        setFilterMode(mode as any);
                        setSelectedMonth("");
                        setSelectedWeek("");
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold transition
            ${
              filterMode === mode
                ? "bg-red-600 text-white"
                : "bg-white text-red-600 hover:bg-red-50"
            }`}
                    >
                      {mode === "year" && "Year"}
                      {mode === "month" && "Month"}
                      {mode === "week" && "Week"}
                    </button>
                  ))}
                </div>

                {/* MONTH */}
                {(filterMode === "month" || filterMode === "week") && (
                  <div className="relative">
                    <select
                      value={selectedMonth}
                      onChange={(e) => {
                        setSelectedMonth(Number(e.target.value));
                        setSelectedWeek("");
                      }}
                      className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-3 py-1.5 text-xs shadow-sm
                     focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500
                     hover:border-red-400 transition cursor-pointer"
                    >
                      <option value="">Select Month</option>
                      {[
                        "January",
                        "February",
                        "March",
                        "April",
                        "May",
                        "June",
                        "July",
                        "August",
                        "September",
                        "October",
                        "November",
                        "December",
                      ].map((m, i) => (
                        <option key={i} value={i}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* WEEK */}
                {filterMode === "week" && selectedMonth !== "" && (
                  <div className="relative">
                    <select
                      value={selectedWeek}
                      onChange={(e) => setSelectedWeek(Number(e.target.value))}
                      className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-3 py-1.5 text-xs shadow-sm
                     focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500
                     hover:border-red-400 transition cursor-pointer"
                    >
                      <option value="">Select Week</option>
                      <option value="1">Week 1</option>
                      <option value="2">Week 2</option>
                      <option value="3">Week 3</option>
                      <option value="4">Week 4</option>
                    </select>
                  </div>
                )}

                {/* OPTIONAL RESET BUTTON */}
                {(selectedMonth !== "" ||
                  selectedWeek !== "" ||
                  filterMode !== "year") && (
                  <button
                    onClick={() => {
                      setFilterMode("year");
                      setSelectedMonth("");
                      setSelectedWeek("");
                    }}
                    className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 transition"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* 🔥 SUMMARY */}
              <WeeklySummary
                franchises={filteredFranchises}
                cancellations={filteredCancellations}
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
