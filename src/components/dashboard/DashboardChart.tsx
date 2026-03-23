"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  ResponsiveContainer,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";

type Franchise = {
  id: number;
  status: string;
  created_at: string;
  expires_at?: string | null;
};

export default function DashboardChart({
  franchises,
  timeRange,
}: {
  franchises: Franchise[];
  timeRange: string;
}) {
  // =========================
  // TRANSFORM DATA
  // =========================
  const chartData = React.useMemo(() => {
    const map = new Map();

    franchises.forEach((f) => {
      if (!f.created_at) return;

      const date = new Date(f.created_at).toISOString().split("T")[0];

      if (!map.has(date)) {
        map.set(date, {
          date,
          new: 0,
          renew: 0,
          expired: 0,
        });
      }

      const item = map.get(date);
      const status = f.status?.toLowerCase().trim();
      const today = new Date();
      const expiry = f.expires_at ? new Date(f.expires_at) : null;

      // ✅ EXPIRED (priority)
      if (expiry && expiry < today) {
        item.expired++;
      } else if (status === "new") {
        item.new++;
      } else if (status === "renew") {
        item.renew++;
      }
    });
    console.log(
      "STATUSES:",
      franchises.map((f) => f.status),
    );
    console.log(
      "EXPIRES:",
      franchises.map((f) => f.expires_at),
    );

    return Array.from(map.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    );
  }, [franchises]);

  // =========================
  // FILTER (DAY / WEEK / MONTH / YEAR)
  // =========================
  const filteredData = React.useMemo(() => {
  if (!chartData.length) return [];

  // ✅ ALL → return everything (no grouping, no filtering)
  if (timeRange === "all") {
    return chartData;
  }

  // =========================
  // DAY (raw data)
  // =========================
  if (timeRange === "day") {
    return chartData;
  }

  // =========================
  // WEEK
  // =========================
  if (timeRange === "week") {
    const map = new Map();

    chartData.forEach((item) => {
      const date = new Date(item.date);

      const startOfWeek = new Date(date);
      const day = date.getDay() || 7;
      startOfWeek.setDate(date.getDate() - day + 1);

      const key = startOfWeek.toISOString().split("T")[0];

      if (!map.has(key)) {
        map.set(key, {
          date: key,
          new: 0,
          renew: 0,
          expired: 0,
        });
      }

      const week = map.get(key);
      week.new += item.new;
      week.renew += item.renew;
      week.expired += item.expired;
    });

    return Array.from(map.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    );
  }

  // =========================
  // MONTH
  // =========================
  if (timeRange === "month") {
    const map = new Map();

    chartData.forEach((item) => {
      const date = new Date(item.date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;

      if (!map.has(key)) {
        map.set(key, {
          date: new Date(date.getFullYear(), date.getMonth(), 1)
            .toISOString()
            .split("T")[0],
          new: 0,
          renew: 0,
          expired: 0,
        });
      }

      const month = map.get(key);
      month.new += item.new;
      month.renew += item.renew;
      month.expired += item.expired;
    });

    return Array.from(map.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    );
  }

  // =========================
  // YEAR
  // =========================
  if (timeRange === "year") {
    const map = new Map();

    chartData.forEach((item) => {
      const date = new Date(item.date);
      const key = date.getFullYear();

      if (!map.has(key)) {
        map.set(key, {
          date: `${key}-01-01`,
          new: 0,
          renew: 0,
          expired: 0,
        });
      }

      const year = map.get(key);
      year.new += item.new;
      year.renew += item.renew;
      year.expired += item.expired;
    });

    return Array.from(map.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    );
  }

  return chartData;
}, [chartData, timeRange]);

  // =========================
  // CONFIG
  // =========================
  const chartConfig = {
    new: { label: "New", color: "#22c55e" },
    renew: { label: "Renew", color: "#facc15" },
    expired: { label: "Expired", color: "#ef4444" },
  };

  return (
    <ChartContainer config={chartConfig} className="w-full">
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={filteredData}>
          {/* GRADIENTS */}
          <defs>
            <linearGradient id="fillNew" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#22c55e" stopOpacity={0.1} />
            </linearGradient>

            <linearGradient id="fillRenew" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#facc15" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#facc15" stopOpacity={0.1} />
            </linearGradient>

            <linearGradient id="fillExpired" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1} />
            </linearGradient>
          </defs>

          {/* GRID */}
          <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.2} />

          {/* X AXIS */}
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={32}
            tickFormatter={(value) => {
              const date = new Date(value);

              if (timeRange === "month") {
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                });
              }

              if (timeRange === "year") {
                return String(date.getFullYear()); // ✅ FIXED
              }

              if (timeRange === "week") {
                return `Wk ${date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}`;
              }

              return date.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              });
            }}
          />

          {/* TOOLTIP */}
          <ChartTooltip content={<ChartTooltipContent />} />

          {/* AREAS (NO STACKING ✅) */}
          <Area
            dataKey="expired"
            type="monotone"
            stroke="#ef4444"
            fill="url(#fillExpired)"
            strokeWidth={2}
            dot={false}
          />

          <Area
            dataKey="renew"
            type="monotone"
            stroke="#facc15"
            fill="url(#fillRenew)"
            strokeWidth={2}
            dot={false}
          />

          <Area
            dataKey="new"
            type="monotone"
            stroke="#22c55e"
            fill="url(#fillNew)"
            strokeWidth={2}
            dot={false}
          />

          {/* LEGEND */}
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
