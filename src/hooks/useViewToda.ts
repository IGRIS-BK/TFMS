import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function useViewToda(todaId: string) {
  const [toda, setToda] = useState<any>(null);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchData();
  }, [todaId]);

  async function fetchData() {
    setLoading(true);

    const { data: todaData } = await supabase
      .from("todas")
      .select("*")
      .eq("id", todaId)
      .single();

    const { data: members } = await supabase
      .from("toda_members")
      .select(
        `
        driver_id,
        drivers (
          id,
          first_name,
          last_name,
          franchises (franchise_no)
        )
      `,
      )
      .eq("toda_id", todaId);

    const seen = new Set();

    const formatted =
      members
        ?.map((m: any) => ({
          id: m.drivers.id,
          first_name: m.drivers.first_name,
          last_name: m.drivers.last_name,
          franchise_no: m.drivers.franchises?.[0]?.franchise_no || "-",
        }))
        .filter((d) => {
          if (seen.has(d.id)) return false;
          seen.add(d.id);
          return true;
        }) || [];

    setToda(todaData);
    setDrivers(formatted);
    setLoading(false);
  }

  const filteredDrivers = drivers.filter((d) =>
    `${d.first_name} ${d.last_name}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return {
    toda,
    drivers,
    filteredDrivers,
    loading,
    search,
    setSearch,
  };
}
