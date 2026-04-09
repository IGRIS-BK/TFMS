import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type ExpiringFranchise = {
  id: number;
  unit_no: string;
  expires_at: string;
  operator_name: string;
  days_left: number;
};

export function useExpiringSoon(withinDays = 30) {
  const [data, setData] = useState<ExpiringFranchise[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        setLoading(true);
        const today = new Date();
        const future = new Date();
        future.setDate(today.getDate() + withinDays);

        const { data: rows } = await supabase
          .from("franchises")
          .select(
            `
            id,
            unit_no,
            expires_at,
            driver:drivers!franchises_driver_id_fkey (
              last_name,
              first_name,
              middle_initial
            )
          `
          )
          .gte("expires_at", today.toISOString())
          .lte("expires_at", future.toISOString())
          .neq("status", "cancelled")
          .order("expires_at", { ascending: true });

        if (isMounted) {
          setData(
            (rows || []).map((f: any) => {
              const daysLeft = Math.ceil(
                (new Date(f.expires_at).getTime() - today.getTime()) /
                  (1000 * 60 * 60 * 24)
              );
              return {
                id: f.id,
                unit_no: f.unit_no,
                expires_at: f.expires_at,
                operator_name: f.driver
                  ? `${f.driver.last_name}, ${f.driver.first_name} ${f.driver.middle_initial || ""}`.trim()
                  : "Unknown",
                days_left: daysLeft,
              };
            })
          );
        }
      } catch (err) {
        console.error("useExpiringSoon error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();

    const channel = supabase
      .channel("expiring-franchises")
      .on("postgres_changes", { event: "*", schema: "public", table: "franchises" }, load)
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [withinDays]);

  return { data, loading };
}