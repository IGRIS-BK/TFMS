import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type RecentCancellation = {
  id: number;
  unit_no: string;
  cancelled_at: string;
  operator_name: string;
  initials: string;
};

export function useRecentCancellations(limit = 5) {
  const [data, setData] = useState<RecentCancellation[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        setLoading(true);

        const { data: rows, error } = await supabase
          .from("franchise_cancellations")
          .select(`
            id,
            unit_no,
            cancelled_at,
            driver_name
          `)
          .order("cancelled_at", { ascending: false })
          .limit(limit);

        if (error) throw error;

        if (isMounted) {
          setData(
            (rows || []).map((c: any) => {
              const fullName = c.driver_name || "Unknown";

              // 🔥 split name safely
              const parts = fullName.split(" ");
              const firstName = parts[0] || "?";
              const lastName = parts[parts.length - 1] || "?";

              const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

              return {
                id: c.id,
                unit_no: c.unit_no || "N/A",
                cancelled_at: c.cancelled_at,
                operator_name: fullName,
                initials,
              };
            })
          );
        }
      } catch (err) {
        console.error("useRecentCancellations error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();

    const channel = supabase
      .channel("recent-cancellations")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "franchise_cancellations" },
        load
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [limit]);

  return { data, loading };
}