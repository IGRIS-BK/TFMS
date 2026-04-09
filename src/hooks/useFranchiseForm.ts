import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { fetchDriverVehicles, saveFranchise } from "@/services/franchiseService";

export default function useFranchiseForm(
  data: any,
  reloadFranchises: any,
  onClose: any
) {
  const [form, setForm] = useState({
    franchise_no: "",
    status: "New",
    toda_id: "",
    driver_id: "",
    vehicle_ids: [] as string[],
    unit_no: "Unit 1",
    unit_count: 1,
    created_at: "",
  });

  const [vehicles, setVehicles] = useState<any[]>([]);
  const [driverOpen, setDriverOpen] = useState(false);
  const [todas, setTodas] = useState<{ id: string; name: string }[]>([]);

  // ===============================
  // LOAD EDIT DATA
  // ===============================
  useEffect(() => {
    if (!data) return;

    const selectedVehicleIds = Array.isArray(data.vehicle)
      ? data.vehicle.map((v: any) => v?.id).filter(Boolean)
      : [];

    setForm({
      franchise_no: data.franchise_no?.toString() ?? "",
      status: data.status ?? "New",
      driver_id: data.driver_id ?? "",
      toda_id: data.toda_id ?? "",
      vehicle_ids: selectedVehicleIds,
      unit_no: data.unit_no ?? `Unit ${selectedVehicleIds.length || 1}`,
      unit_count: selectedVehicleIds.length || data.unit_count || 1,
      created_at: data.created_at
        ? new Date(data.created_at).toISOString().split("T")[0]
        : "",
    });

    if (data.driver_id) {
      handleLoadVehicles(data.driver_id);
    }
  }, [data]);

  // ===============================
  // LOAD TODAS
  // ===============================
  useEffect(() => {
    async function loadTodas() {
      const { data, error } = await supabase
        .from("todas")
        .select("id, name")
        .order("name");

      if (error) {
        toast.error(error.message);
        return;
      }

      setTodas(data || []);
    }

    loadTodas();
  }, []);

  async function handleLoadVehicles(driverId: string) {
    try {
      const result = await fetchDriverVehicles(driverId);
      setVehicles(result);
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // ===============================
  // SAVE (🔥 FIXED HERE)
  // ===============================
  async function handleSave() {
    try {
      if (!form.franchise_no.trim()) {
        toast.error("Franchise number is required");
        return;
      }

      if (!form.driver_id) {
        toast.error("Please assign a driver");
        return;
      }

      if (form.vehicle_ids.length === 0) {
        toast.error("Select at least one vehicle");
        return;
      }

      const cleanForm = {
        ...form,
        toda_id: form.toda_id || null,
      };

      // 🔹 SAVE FRANCHISE
      const franchise = await saveFranchise({
        data,
        form: cleanForm,
      });

      const franchiseId = franchise?.id || data?.id;

      // 🔥 FIX: SYNC TODA MEMBERS
      if (form.toda_id && franchiseId) {
        // check if already exists
        const { data: existing } = await supabase
          .from("toda_members")
          .select("id")
          .eq("driver_id", form.driver_id)
          .eq("toda_id", form.toda_id)
          .maybeSingle();

        if (!existing) {
          await supabase.from("toda_members").insert({
            toda_id: form.toda_id,
            driver_id: form.driver_id,
            franchise_id: franchiseId,
          });
        }
      }

      toast.success(data ? "Franchise updated" : "Franchise added");

      await reloadFranchises();
      onClose();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Save failed");
    }
  }

  return {
    form,
    setForm,
    vehicles,
    driverOpen,
    setDriverOpen,
    todas,
    handleChange,
    handleSave,
    handleLoadVehicles,
  };
}