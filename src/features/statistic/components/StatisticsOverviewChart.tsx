"use client";

import { ISaleStatistics, StatisticsPeriod } from "../statistic.type";

interface StatisticsOverviewChartProps {
  statistics: ISaleStatistics | null;
  period: StatisticsPeriod;
  loading?: boolean;
}

const PERIOD_LABELS: Record<StatisticsPeriod, string> = {
  today: "Today",
  week: "Last 7 Days",
  month: "This Month",
  year: "Year",
  custom: "Custom Range",
};

const formatBdt = (value: number) =>
  `৳${Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 0,
  })}`;

const StatisticsOverviewChart = ({
  statistics,
  period,
  loading = false,
}: StatisticsOverviewChartProps) => {
  if (loading && !statistics) {
    return (
      <div className="h-full min-h-[188px] animate-pulse rounded-xl border bg-white p-5 shadow-sm">
        <div className="mb-4 h-4 w-40 rounded bg-gray-100" />
        <div className="grid h-28 grid-cols-4 items-end gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 rounded-t bg-gray-100" />
          ))}
        </div>
      </div>
    );
  }

  const metrics = [
    {
      key: "sales",
      label: "Sales",
      value: statistics?.totalSales ?? 0,
      barClass: "bg-indigo-600",
      dotClass: "bg-indigo-600",
    },
    {
      key: "paid",
      label: "Paid",
      value: statistics?.totalPaid ?? 0,
      barClass: "bg-emerald-500",
      dotClass: "bg-emerald-500",
    },
    {
      key: "due",
      label: "Due",
      value: statistics?.totalDue ?? 0,
      barClass: "bg-amber-500",
      dotClass: "bg-amber-500",
    },
    {
      key: "profit",
      label: "Profit",
      value: statistics?.totalProfit ?? 0,
      barClass: "bg-slate-900",
      dotClass: "bg-slate-900",
    },
  ];

  const maxValue = Math.max(...metrics.map((m) => Math.max(0, m.value)), 1);

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">
            Financial Snapshot
          </h3>
          <p className="text-xs text-gray-500">
            {PERIOD_LABELS[period]} · {statistics?.totalTransactions ?? 0}{" "}
            transactions
          </p>
        </div>
        <span className="rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
          BDT (৳)
        </span>
      </div>

      <div className="grid grid-cols-4 items-end gap-3 pt-2">
        {metrics.map((metric) => {
          const safeValue = Math.max(0, metric.value);
          const heightPercent =
            safeValue === 0 ? 4 : Math.max(12, (safeValue / maxValue) * 100);

          return (
            <div
              key={metric.key}
              className="group flex flex-col items-center gap-1.5"
              title={`${metric.label}: ${formatBdt(metric.value)}`}
            >
              <span className="text-[11px] font-medium text-gray-700 tabular-nums">
                {formatBdt(metric.value)}
              </span>

              <div className="flex h-24 w-full items-end rounded-lg bg-gray-50 px-1.5 pt-2">
                <div
                  className={`w-full rounded-t-md transition-all duration-300 ${metric.barClass}`}
                  style={{ height: `${heightPercent}%` }}
                />
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={`h-2 w-2 rounded-full ${metric.dotClass}`}
                />
                <span className="text-xs text-gray-600">{metric.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatisticsOverviewChart;