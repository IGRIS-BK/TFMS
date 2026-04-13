import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

type Franchise = {
  id: number;
  unit_no: string;
  status: string;
  created_at: string;
  owners?: { full_name: string }[] | null;
};

export default function useDashboard() {
  const navigate = useNavigate();

  const [cancellations, setCancellations] = useState<any[]>([]);
  const [recentFranchises, setRecentFranchises] = useState<Franchise[]>([]);
  const [totalDrivers, setTotalDrivers] = useState(0);
  const [totalFranchises, setTotalFranchises] = useState(0);
  const [todaCount, setTodaCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
    loadDashboardData();

    const channel = supabase
      .channel("franchise-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "franchises" },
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
    setLoading(true);
    try {
      const { count: franchiseCount } = await supabase
        .from("franchises")
        .select("*", { count: "exact", head: true });

      const { data: franchiseData } = await supabase
        .from("franchises")
        .select(
          `
          id, unit_no, status, created_at, expires_at,
          driver:drivers!franchises_driver_id_fkey (
            id, last_name, first_name, middle_initial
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

      const { count: todaTotal } = await supabase
        .from("todas")
        .select("*", { count: "exact", head: true });

      const { count: driverCount } = await supabase
        .from("drivers")
        .select("*", { count: "exact", head: true });

      const { data: cancellationData } = await supabase
        .from("franchise_cancellations")
        .select("*");

      setRecentFranchises(formattedFranchises);
      setTotalDrivers(driverCount || 0);
      setTotalFranchises(franchiseCount || 0);
      setTodaCount(todaTotal || 0);
      setCancellations(cancellationData || []);
    } finally {
      setLoading(false);
    }
  }

  return {
    recentFranchises,
    cancellations,
    totalDrivers,
    totalFranchises,
    todaCount,
    loading,
    refetch: loadDashboardData,  // ← exposed for the refresh button
  };
}