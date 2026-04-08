import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type Toda = {
  id: string;
  name: string;
  president_name: string | null;
  route: string | null;
  description: string | null;
};

export type Federation = {
  id: string;
  name: string;
  president_name: string | null;
  todas: Toda[];
};

export default function useTodaPage() {
  const [federations, setFederations] = useState<Federation[]>([]);
  const [loading, setLoading] = useState(true);

  const [editFederationId, setEditFederationId] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [viewTodaId, setViewTodaId] = useState<string | null>(null);
  const [editTodaId, setEditTodaId] = useState<string | null>(null);

  async function fetchData() {
    setLoading(true);

    const { data, error } = await supabase.from("toda_federations").select(`
      id,
      name,
      president_name,
      todas (
        id,
        name,
        president_name,
        route,
        description
      )
    `);

    if (!error) setFederations(data || []);
    else console.error(error);

    setLoading(false);
  }

  useEffect(() => {
    fetchData();
  }, []);

  return {
    federations,
    loading,
    editFederationId,
    openModal,
    viewTodaId,
    editTodaId,
    setEditFederationId,
    setOpenModal,
    setViewTodaId,
    setEditTodaId,
    fetchData,
  };
}