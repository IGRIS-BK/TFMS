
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

  const getDay = (dateStr: string) => {
    const day = new Date(dateStr).getDay();
    return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][day];
  };

  const summary = weekdays.map((day) => ({
    day,
    new: 0,
    renew: 0,
    cancelled: 0,
  }));

  // 🔵 NEW + RENEW
  franchises.forEach((f) => {
    const day = getDay(f.created_at);
    const row = summary.find((s) => s.day === day);
    if (!row) return;

    const status = f.status?.toLowerCase();

    if (status === "new") row.new++;
    if (status === "renew") row.renew++;
  });

  // 🔴 CANCELLED
  cancellations.forEach((c) => {
    const day = getDay(c.cancelled_at);
    const row = summary.find((s) => s.day === day);
    if (!row) return;

    row.cancelled++;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {summary.map((item) => (
        <div
          key={item.day}
          className="bg-white border-2 border-red-500 rounded-xl p-4 shadow-sm"
        >
          <h3 className="text-sm font-bold text-red-600 mb-3">
            {item.day}
          </h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>New</span>
              <span className="font-bold text-green-600">{item.new}</span>
            </div>

            <div className="flex justify-between">
              <span>Renew</span>
              <span className="font-bold text-yellow-600">{item.renew}</span>
            </div>

            <div className="flex justify-between">
              <span>Cancelled</span>
              <span className="font-bold text-red-600">{item.cancelled}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}