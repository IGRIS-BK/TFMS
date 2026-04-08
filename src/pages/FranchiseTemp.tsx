"use client";

import FranchiseTable from "../components/franchise/FranchiseTable";
import FranchiseFormModal from "../components/franchise/AddFranchisemodal";
import FranchiseHeader from "../components/franchise/franchisetemp/FranchiseHeader";
import FranchiseToolbar from "../components/franchise/franchisetemp/FranchiseToolbar";
import useFranchisePage from "@/hooks/useFranchisePage";

export default function Franchise() {
  const {
    drivers,
    selected,
    open,
    searchTerm,
    statusFilter,
    filteredFranchises,
    setOpen,
    setSearchTerm,
    setStatusFilter,
    handleEdit,
    handleDelete,
    handleAdd,
    updateStatus,
    loadFranchises,
  } = useFranchisePage();

  return (
    <div className="space-y-4 p-6">
      <FranchiseHeader onAdd={handleAdd} />

      <FranchiseToolbar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />

      <FranchiseTable
        franchises={filteredFranchises}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStatusChange={updateStatus}
        fetchFranchises={loadFranchises}
      />

      {open && (
        <FranchiseFormModal
          data={selected}
          drivers={drivers}
          onClose={() => setOpen(false)}
          reloadFranchises={loadFranchises}
        />
      )}
    </div>
  );
}