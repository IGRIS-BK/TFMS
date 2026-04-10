import { useEffect, useState } from "react";
import { getTodaEditData } from "@/lib/statement";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no: string;
  franchise_id?: string;
};

export default function useEditToda(
  todaId: string,
  onSuccess: () => void,
  onClose: () => void
) {
  const [name, setName] = useState("");
  const [president, setPresident] = useState("");
  const [route, setRoute] = useState("");
  const [description, setDescription] = useState("");

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [eligiblePresidents, setEligiblePresidents] = useState<Driver[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (todaId) fetchData();
  }, [todaId]);

  const fetchData = async () => {
    try {
      const { toda, drivers, selectedDrivers, eligiblePresidents } =
        await getTodaEditData(todaId);

      if (toda) {
        setName(toda.name || "");
        setPresident(toda.president_name || "");
        setRoute(toda.route || "");
        setDescription(toda.description || "");
      }

      setDrivers(drivers || []);
      setEligiblePresidents(eligiblePresidents || []);
      setSelectedDrivers(selectedDrivers || []);
    } catch (err) {
      console.error("Fetch edit TODA error:", err);
    }
  };

  const filteredDrivers = drivers.filter((d) => {
    const full = `${d.first_name} ${d.last_name}`.toLowerCase();
    return full.includes(search.toLowerCase());
  });

  const toggleDriver = (id: string) => {
    setSelectedDrivers((prev) =>
      prev.includes(id)
        ? prev.filter((d) => d !== id)
        : [...prev, id]
    );
  };

  const handleUpdate = async () => {
    setLoading(true);

    try {
      await supabase
        .from("todas")
        .update({
          name,
          president_name: president,
          route,
          description,
        })
        .eq("id", todaId);

      const { data: old } = await supabase
        .from("toda_members")
        .select("franchise_id")
        .eq("toda_id", todaId);

      const ids =
        old?.map((m) => m.franchise_id).filter(Boolean) || [];

      await supabase.from("toda_members").delete().eq("toda_id", todaId);

      if (ids.length) {
        await supabase
          .from("franchises")
          .update({ toda: null })
          .in("id", ids);
      }

      if (selectedDrivers.length > 0) {
        const members = selectedDrivers
          .map((id) => {
            const d = drivers.find((x) => x.id === id);
            if (!d?.franchise_id) return null;

            return {
              toda_id: todaId,
              driver_id: id,
              franchise_id: d.franchise_id,
            };
          })
          .filter(Boolean) as any[];

        if (members.length > 0) {
          await supabase.from("toda_members").insert(members);

          await supabase
            .from("franchises")
            .update({ toda: todaId })
            .in("id", members.map((m) => m.franchise_id));
        }
      }

      toast.success("TODA updated");
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteToda = async () => {
    setLoading(true);

    try {
      const { data } = await supabase
        .from("toda_members")
        .select("franchise_id")
        .eq("toda_id", todaId);

      const ids =
        data?.map((m) => m.franchise_id).filter(Boolean) || [];

      if (ids.length) {
        await supabase
          .from("franchises")
          .update({ toda: null })
          .in("id", ids);
      }

      await supabase.from("toda_members").delete().eq("toda_id", todaId);
      await supabase.from("todas").delete().eq("id", todaId);

      toast.success("Deleted");
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Delete failed");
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
    drivers,
    filteredDrivers,
    search,
    setSearch,
    eligiblePresidents,
    selectedDrivers,
    toggleDriver,
    handleUpdate,
    handleDeleteToda,
    loading,
  };
}