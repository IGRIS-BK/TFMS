import useTodaPage from "@/hooks/useTodaPage";
import TodaHeader from "../components/Toda/todacom/TodaHeader";
import FederationList from "../components/Toda/todacom/FederationList";

import AddTodaModal from "@/components/Toda/AddTodaModal";
import ViewTodaModal from "@/components/Toda/ViewTodaModal";
import EditTodaModal from "@/components/Toda/EditTodaModal";
import EditFederationModal from "@/components/Toda/EditFederationModal";

export default function TodaPage() {
  const t = useTodaPage();

  return (
    <div className="p-6">
      <TodaHeader {...t} />

      {t.loading ? (
        <p>Loading...</p>
      ) : (
        <FederationList {...t} />
      )}

      {t.openModal && <AddTodaModal onClose={() => t.setOpenModal(false)} onSuccess={t.fetchData} />}
      {t.viewTodaId && <ViewTodaModal todaId={t.viewTodaId} onClose={() => t.setViewTodaId(null)} />}
      {t.editTodaId && <EditTodaModal todaId={t.editTodaId} onClose={() => t.setEditTodaId(null)} onSuccess={t.fetchData} />}
      {t.editFederationId && <EditFederationModal federationId={t.editFederationId} onClose={() => t.setEditFederationId(null)} onSuccess={t.fetchData} />}
    </div>
  );
}