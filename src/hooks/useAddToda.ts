import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no: string;
  isAssigned?: boolean;
  assignedToda?: string | null;
};

export default function useAddToda(onSuccess: () => void, onClose: () => void) {
  const [name, setName] = useState("");
  const [president, setPresident] = useState("");
  const [route, setRoute] = useState("");
  const [description, setDescription] = useState("");

  const [federationId, setFederationId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDrivers();
    fetchFederation();
  }, []);

  const fetchFederation = async () => {
    const { data, error } = await supabase
      .from("toda_federations")
      .select("id")
      .limit(1)
      .single();

    if (!error && data) {
      setFederationId(data.id);
    }
  };

  const fetchDrivers = async () => {
    const { data, error } = await supabase.from("drivers").select(`
      id,
      first_name,
      last_name,
      franchises (id, franchise_no, toda)
    `);

    if (error) {
      console.error("Fetch drivers error:", error);
      return;
    }

    const formatted: Driver[] =
      data
        ?.map((d: any) => ({
          id: d.id,
          first_name: d.first_name,
          last_name: d.last_name,
          franchise_no: d.franchises?.[0]?.franchise_no || "-",
          assignedToda: d.franchises?.[0]?.toda || null,
          isAssigned: Boolean(d.franchises?.[0]?.toda),
        }))
        .filter((d: Driver) => !d.assignedToda) || [];

    setDrivers(formatted);
  };

  const toggleDriver = (id: string) => {
    setSelectedDrivers((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id],
    );
  };

  const filteredDrivers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return drivers.filter((d) => {
      const fullName = `${d.first_name} ${d.last_name}`.toLowerCase();
      const franchise = (d.franchise_no || "").toLowerCase();

      return fullName.includes(query) || franchise.includes(query);
    });
  }, [drivers, search]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      alert("TODA name is required");
      return;
    }

    if (!federationId) {
      alert("Federation not found");
      return;
    }

    setLoading(true);

    const { data: existing } = await supabase
      .from("franchises")
      .select("id")
      .in("driver_id", selectedDrivers)
      .not("toda", "is", null);

    if (existing && existing.length > 0) {
      alert("Some franchises are already assigned to another TODA");
      setLoading(false);
      return;
    }

    const { data: toda, error } = await supabase
      .from("todas")
      .insert({
        name,
        president_name: president,
        route,
        description,
        federation_id: federationId,
      })
      .select()
      .single();

    if (error || !toda) {
      console.error("Insert TODA error:", error);
      setLoading(false);
      return;
    }

    if (selectedDrivers.length > 0) {
      const { data: franchises } = await supabase
        .from("franchises")
        .select("id, driver_id")
        .in("driver_id", selectedDrivers);

      if (franchises && franchises.length > 0) {
        const ids = franchises.map((f) => f.id);

        await supabase
          .from("franchises")
          .update({ toda: toda.id })
          .in("id", ids);

        await supabase.from("toda_members").insert(
          franchises.map((f) => ({
            toda_id: toda.id,
            driver_id: f.driver_id,
            franchise_id: f.id,
          })),
        );
      }
    }

    setLoading(false);
    onSuccess();
    onClose();
  };

  return {
    name,
    setName,
    president,
    setPresident,
    route,
    setRoute,
    description,
    setDescription,
    search,
    setSearch,
    drivers,
    filteredDrivers,
    selectedDrivers,
    toggleDriver,
    loading,
    handleSubmit,
  };
}