import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type RecentFranchise = {
  id: number;
  unit_no: string;
  status: string;
  created_at: string;
  operator_name: string;
};

export function useRecentFranchises(limit = 9) {
  const [data, setData] = useState<RecentFranchise[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        setLoading(true);
        const { data: rows } = await supabase
          .from("franchises")
          .select(
            `
            id,
            unit_no,
            status,
            created_at,
            driver:drivers!franchises_driver_id_fkey (
              last_name,
              first_name,
              middle_initial
            )
          `
          )
          .order("created_at", { ascending: false })
          .limit(limit);

        if (isMounted) {
          setData(
            (rows || []).map((f: any) => ({
              id: f.id,
              unit_no: f.unit_no,
              status: f.status,
              created_at: f.created_at,
              operator_name: f.driver
                ? `${f.driver.last_name}, ${f.driver.first_name} ${f.driver.middle_initial || ""}`.trim()
                : "Unknown",
            }))
          );
        }
      } catch (err) {
        console.error("useRecentFranchises error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();

    const channel = supabase
      .channel("recent-franchises")
      .on("postgres_changes", { event: "*", schema: "public", table: "franchises" }, load)
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [limit]);

  return { data, loading };
}