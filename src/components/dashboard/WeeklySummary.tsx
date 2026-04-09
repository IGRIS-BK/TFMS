import { useState } from "react";
import { Users, RefreshCcw, XCircle } from "lucide-react";

type Franchise = {
  status: string;
  created_at: string;
};

type Cancellation = {
  cancelled_at: string;
};

type Range = "week" | "month" | "year";

const FILTERS: { label: string; value: Range }[] = [
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
  { label: "Year", value: "year" },
];

export default function WeeklySummary({
  franchises,
  cancellations,
}: {
  franchises: Franchise[];
  cancellations: Cancellation[];
}) {
  const [range, setRange] = useState<Range>("week");

  // ============================================================
  // DATE HELPERS (all original logic preserved)
  // ============================================================

  const getStartOfWeek = () => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now);
    monday.setDate(diff);
    monday.setHours(0, 0, 0, 0);
    return monday;
  };

  const getDay = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", { weekday: "long" });

  // ============================================================
  // WEEK SUMMARY (original logic)
  // ============================================================

  const buildWeekSummary = () => {
    const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const startOfWeek = getStartOfWeek();
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const summary = weekdays.map((day) => ({ name: day, new: 0, renew: 0, cancelled: 0 }));

    franchises
      .filter((f) => {
        const d = new Date(f.created_at);
        return d >= startOfWeek && d <= endOfWeek;
      })
      .forEach((f) => {
        const day = getDay(f.created_at);
        const row = summary.find((s) => s.name === day);
        if (!row) return;
        const status = f.status?.toLowerCase();
        if (status === "new") row.new++;
        if (status === "renew") row.renew++;
      });

    cancellations
      .filter((c) => {
        const d = new Date(c.cancelled_at);
        return d >= startOfWeek && d <= endOfWeek;
      })
      .forEach((c) => {
        const day = getDay(c.cancelled_at);
        const row = summary.find((s) => s.name === day);
        if (!row) return;
        row.cancelled++;
      });

    return summary;
  };

  // ============================================================
  // MONTH SUMMARY
  // ============================================================

  const buildMonthSummary = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const summary = [1, 2, 3, 4].map((w) => ({
      name: `Week ${w}`,
      new: 0,
      renew: 0,
      cancelled: 0,
    }));

    const getWeekIndex = (dateStr: string) => {
      const d = new Date(dateStr);
      if (d.getFullYear() !== year || d.getMonth() !== month) return -1;
      return Math.min(Math.ceil(d.getDate() / 7), 4) - 1;
    };

    franchises.forEach((f) => {
      const idx = getWeekIndex(f.created_at);
      if (idx < 0) return;
      const status = f.status?.toLowerCase();
      if (status === "new") summary[idx].new++;
      if (status === "renew") summary[idx].renew++;
    });

    cancellations.forEach((c) => {
      const idx = getWeekIndex(c.cancelled_at);
      if (idx < 0) return;
      summary[idx].cancelled++;
    });

    return summary;
  };

  // ============================================================
  // YEAR SUMMARY
  // ============================================================

  const buildYearSummary = () => {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    const currentYear = new Date().getFullYear();

    const summary = months.map((name) => ({ name, new: 0, renew: 0, cancelled: 0 }));

    franchises.forEach((f) => {
      const d = new Date(f.created_at);
      if (d.getFullYear() !== currentYear) return;
      const status = f.status?.toLowerCase();
      if (status === "new") summary[d.getMonth()].new++;
      if (status === "renew") summary[d.getMonth()].renew++;
    });

    cancellations.forEach((c) => {
      const d = new Date(c.cancelled_at);
      if (d.getFullYear() !== currentYear) return;
      summary[d.getMonth()].cancelled++;
    });

    return summary;
  };

  // ============================================================
  // ACTIVE DATA
  // ============================================================

  const rows =
    range === "week"
      ? buildWeekSummary()
      : range === "month"
      ? buildMonthSummary()
      : buildYearSummary();

  const totalNew = rows.reduce((s, r) => s + r.new, 0);
  const totalRenew = rows.reduce((s, r) => s + r.renew, 0);
  const totalCancelled = rows.reduce((s, r) => s + r.cancelled, 0);
  const activeLabel = FILTERS.find((f) => f.value === range)?.label;

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="w-full space-y-4">

      {/* HEADER */}
      <div>
        <p className="text-xs text-gray-400">Summary of new, renew, and cancelled operators</p>
        <h3 className="text-base font-semibold text-gray-800">Franchise activity</h3>
      </div>

      {/* PILL FILTERS */}
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setRange(f.value)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${
              range === f.value
                ? "bg-[#c0392b] text-white border-[#c0392b]"
                : "bg-gray-100 text-gray-500 border-gray-200 hover:border-gray-400"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-50 border-l-4 border-green-500 rounded-xl p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <Users size={13} className="text-green-500" />
            <p className="text-[11px] uppercase tracking-wide text-gray-400 font-medium">New</p>
          </div>
          <p className="text-2xl font-semibold text-green-700">{totalNew}</p>
          <p className="text-[11px] text-gray-400 mt-1">operators · {activeLabel}</p>
        </div>

        <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <RefreshCcw size={13} className="text-blue-500" />
            <p className="text-[11px] uppercase tracking-wide text-gray-400 font-medium">Renew</p>
          </div>
          <p className="text-2xl font-semibold text-blue-700">{totalRenew}</p>
          <p className="text-[11px] text-gray-400 mt-1">operators · {activeLabel}</p>
        </div>

        <div className="bg-red-50 border-l-4 border-red-500 rounded-xl p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <XCircle size={13} className="text-red-500" />
            <p className="text-[11px] uppercase tracking-wide text-gray-400 font-medium">Cancelled</p>
          </div>
          <p className="text-2xl font-semibold text-red-700">{totalCancelled}</p>
          <p className="text-[11px] text-gray-400 mt-1">operators · {activeLabel}</p>
        </div>
      </div>

      {/* ROWS TABLE */}
      <div className="rounded-xl border border-gray-200 overflow-hidden">

        {/* TABLE HEADER */}
        <div className="grid grid-cols-4 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
          <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
            {range === "week" ? "Day" : range === "month" ? "Week" : "Month"}
          </p>
          <p className="text-[11px] font-medium text-green-700 uppercase tracking-wide text-center">New</p>
          <p className="text-[11px] font-medium text-blue-700 uppercase tracking-wide text-center">Renew</p>
          <p className="text-[11px] font-medium text-red-700 uppercase tracking-wide text-center">Cancelled</p>
        </div>

        {/* TABLE ROWS */}
        {rows.map((item, i) => {
          const total = item.new + item.renew + item.cancelled;
          const isEmpty = total === 0;
          return (
            <div
              key={item.name}
              className={`grid grid-cols-4 px-4 py-3 items-center border-b border-gray-100 last:border-0 ${
                i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
              }`}
            >
              {/* LABEL */}
              <div>
                <p className="text-sm font-medium text-gray-700">{item.name}</p>
                <p className="text-[11px] text-gray-400">
                  {isEmpty ? "No activity" : `${total} total`}
                </p>
              </div>

              {/* NEW */}
              <div className="flex justify-center">
                {item.new > 0 ? (
                  <span className="inline-flex items-center gap-1 bg-green-100 text-green-800 text-xs font-medium px-2.5 py-1 rounded-full">
                    <Users size={10} /> {item.new}
                  </span>
                ) : (
                  <span className="text-xs text-gray-300">—</span>
                )}
              </div>

              {/* RENEW */}
              <div className="flex justify-center">
                {item.renew > 0 ? (
                  <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-1 rounded-full">
                    <RefreshCcw size={10} /> {item.renew}
                  </span>
                ) : (
                  <span className="text-xs text-gray-300">—</span>
                )}
              </div>

              {/* CANCELLED */}
              <div className="flex justify-center">
                {item.cancelled > 0 ? (
                  <span className="inline-flex items-center gap-1 bg-red-100 text-red-800 text-xs font-medium px-2.5 py-1 rounded-full">
                    <XCircle size={10} /> {item.cancelled}
                  </span>
                ) : (
                  <span className="text-xs text-gray-300">—</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}