import { Users, RefreshCcw, XCircle } from "lucide-react";

type Franchise = {
  status: string;
  created_at: string;
};

type Cancellation = {
  cancelled_at: string;
};

export default function WeeklySummary({
  franchises,
  cancellations,
}: {
  franchises: Franchise[];
  cancellations: Cancellation[];
}) {
  const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  // ✅ Get Monday of current week (FIXED: no mutation)
  const getStartOfWeek = () => {
    const now = new Date();
    const day = now.getDay(); // 0 = Sunday
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now); // Create copy instead of mutating
    monday.setDate(diff);
    monday.setHours(0, 0, 0, 0);
    return monday;
  };

  const startOfWeek = getStartOfWeek();
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999); // FIXED: include full end day

  // ✅ Safer day extraction (avoids timezone mismatch)
  const getDay = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { weekday: "long" });
  };

  // ✅ Initialize summary
  const summary = weekdays.map((day) => ({
    day,
    new: 0,
    renew: 0,
    cancelled: 0,
  }));

  // 🔵 NEW + RENEW (FILTERED BY CURRENT WEEK)
  franchises
    .filter((f) => {
      const d = new Date(f.created_at);
      return d >= startOfWeek && d <= endOfWeek;
    })
    .forEach((f) => {
      const day = getDay(f.created_at);
      const row = summary.find((s) => s.day === day);
      if (!row) return;

      const status = f.status?.toLowerCase();

      if (status === "new") row.new++;
      if (status === "renew") row.renew++;
    });

  // 🔴 CANCELLED (FILTERED)
  cancellations
    .filter((c) => {
      const d = new Date(c.cancelled_at);
      return d >= startOfWeek && d <= endOfWeek;
    })
    .forEach((c) => {
      const day = getDay(c.cancelled_at);
      const row = summary.find((s) => s.day === day);
      if (!row) return;

      row.cancelled++;
    });

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
      {summary.map((item) => (
        <div
          key={item.day}
          className="bg-white rounded-2xl shadow-md border p-4 hover:shadow-lg transition"
        >
          {/* HEADER */}
          <div className="bg-gray-100 rounded-lg px-3 py-1 text-xs font-semibold text-gray-700 mb-3 text-center">
            {item.day.toUpperCase()}
          </div>

          {/* CONTENT */}
          <div className="space-y-3 text-sm">
            {/* NEW */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-green-600">
                <Users size={14} />
                <span>New</span>
              </div>
              <span className="font-bold text-green-600 text-lg">
                {item.new}
              </span>
            </div>

            {/* RENEW */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-blue-600">
                <RefreshCcw size={14} />
                <span>Renew</span>
              </div>
              <span className="font-bold text-blue-600 text-lg">
                {item.renew}
              </span>
            </div>

            {/* CANCELLED */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-600">
                <XCircle size={14} />
                <span>Cancelled</span>
              </div>
              <span className="font-bold text-red-600 text-lg">
                {item.cancelled}
              </span>
            </div>
          </div>

          {/* MINI BARS */}
          <div className="flex gap-1 mt-4 justify-end">
            <div className="w-2 h-6 bg-green-500 rounded" />
            <div className="w-2 h-6 bg-blue-500 rounded" />
            <div className="w-2 h-6 bg-red-500 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}