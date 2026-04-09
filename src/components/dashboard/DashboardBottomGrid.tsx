import RecentFranchiseRecords from "@/components/dashboard/RecentFranchiseRecords";
import ExpiringSoon from "@/components/dashboard/Expiring";
import RecentCancellations from "@/components/dashboard/RecentCancellations";

export default function DashboardBottomGrid() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

      {/* LEFT — Recent Franchise Records */}
      <div className="xl:col-span-7">
        <RecentFranchiseRecords />
      </div>

      {/* RIGHT — Expiring Soon + Recent Cancellations */}
      <div className="xl:col-span-5 flex flex-col gap-6">
        <ExpiringSoon />
        <RecentCancellations />
      </div>

    </div>
  );
}