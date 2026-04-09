import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no: string;
  franchise_id?: string;
  assignedToda?: string | null;
  isPresident?: boolean;
};

export default function useAddToda(onSuccess: () => void, onClose: () => void) {
  const [name, setName] = useState("");
  const [president, setPresident] = useState("");
  const [route, setRoute] = useState("");
  const [description, setDescription] = useState("");

  const [federationId, setFederationId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [eligiblePresidents, setEligiblePresidents] = useState<Driver[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDrivers();
    fetchFederation();
  }, []);

  const normalize = (name: string) =>
    name.toLowerCase().replace(/\s+/g, " ").trim();

  // 🔹 FETCH FEDERATION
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

  // 🔹 FETCH DRIVERS + APPLY ALL RULES
  const fetchDrivers = async () => {
    const { data: driverData, error } = await supabase.from("drivers").select(`
      id,
      first_name,
      last_name,
      franchises (id, franchise_no, toda)
    `);

    if (error) {
      console.error("Fetch drivers error:", error);
      return;
    }

    // 🔹 GET ALL PRESIDENTS
    const { data: todaData } = await supabase
      .from("todas")
      .select("president_name");

    const presidentNames =
      todaData
        ?.map((t) => t.president_name)
        .filter(Boolean)
        .map((name) => normalize(name)) || [];

    const allDrivers: Driver[] =
      driverData?.map((d: any) => {
        const franchise = d.franchises?.[0];
        const fullName = `${d.first_name} ${d.last_name}`;

        return {
          id: d.id,
          first_name: d.first_name,
          last_name: d.last_name,
          franchise_no: franchise?.franchise_no || "-",
          franchise_id: franchise?.id,
          assignedToda: franchise?.toda || null,
          isPresident: presidentNames.includes(normalize(fullName)),
        };
      }) || [];

    // 🔥 MEMBERS → ONLY fully available drivers
    const availableDrivers = allDrivers.filter(
      (d) =>
        d.franchise_id &&
        !d.assignedToda && // not in any TODA
        !d.isPresident // not already president
    );

    // 🔥 PRESIDENTS → same strict rule
    const uniquePresidents = Array.from(
      new Map(
        allDrivers
          .filter(
            (d) =>
              d.franchise_id &&
              d.franchise_no !== "-" &&
              !d.assignedToda && // ❌ not member anywhere
              !d.isPresident // ❌ not already president
          )
          .map((d) => [normalize(`${d.first_name} ${d.last_name}`), d])
      ).values()
    );

    setDrivers(availableDrivers);
    setEligiblePresidents(uniquePresidents);
  };

  // 🔥 REMOVE PRESIDENT FROM MEMBERS LIST + SELECTION
  useEffect(() => {
    if (!president) return;

    const presidentDriver = eligiblePresidents.find(
      (d) =>
        normalize(`${d.first_name} ${d.last_name}`) ===
        normalize(president)
    );

    if (!presidentDriver) return;

    setSelectedDrivers((prev) =>
      prev.filter((id) => id !== presidentDriver.id)
    );

    setDrivers((prev) =>
      prev.filter((d) => d.id !== presidentDriver.id)
    );
  }, [president, eligiblePresidents]);

  // 🔹 TOGGLE DRIVER
  const toggleDriver = (id: string) => {
    setSelectedDrivers((prev) =>
      prev.includes(id)
        ? prev.filter((d) => d !== id)
        : [...prev, id]
    );
  };

  // 🔹 SEARCH FILTER
  const filteredDrivers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return drivers.filter((d) => {
      const fullName = `${d.first_name} ${d.last_name}`.toLowerCase();
      const franchise = (d.franchise_no || "").toLowerCase();

      return fullName.includes(query) || franchise.includes(query);
    });
  }, [drivers, search]);

  // 🔹 SUBMIT
  const handleSubmit = async () => {
    if (!name.trim()) return alert("TODA name is required");
    if (!president.trim()) return alert("President is required");
    if (!federationId) return alert("Federation not found");

    setLoading(true);

    try {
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

      if (error || !toda) throw error;

      const members = selectedDrivers
        .map((id) => {
          const d = drivers.find((x) => x.id === id);
          if (!d?.franchise_id) return null;

          return {
            toda_id: toda.id,
            driver_id: id,
            franchise_id: d.franchise_id,
          };
        })
        .filter(Boolean) as any[];

      // 🔥 ADD PRESIDENT AS MEMBER
      const presidentDriver = eligiblePresidents.find(
        (d) =>
          normalize(`${d.first_name} ${d.last_name}`) ===
          normalize(president)
      );

      if (presidentDriver?.franchise_id) {
        const alreadyIncluded = members.some(
          (m) => m.driver_id === presidentDriver.id
        );

        if (!alreadyIncluded) {
          members.push({
            toda_id: toda.id,
            driver_id: presidentDriver.id,
            franchise_id: presidentDriver.franchise_id,
          });
        }
      }

      if (members.length > 0) {
        await supabase.from("toda_members").insert(members);

        await supabase
          .from("franchises")
          .update({ toda: toda.id })
          .in("id", members.map((m) => m.franchise_id));
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error("Add TODA failed:", err);
      alert("Failed to save TODA");
    } finally {
      setLoading(false);
    }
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
    eligiblePresidents,
    selectedDrivers,
    toggleDriver,
    loading,
    handleSubmit,
  };
}