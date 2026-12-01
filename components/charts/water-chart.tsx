"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtDate } from "@/lib/utils";

interface Point {
  date: string;
  ml: number;
  goal: number;
}

function WaterTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; payload: Point }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-ink-100 bg-white px-3 py-2 shadow-lift dark:border-white/10 dark:bg-[#101614]">
      <p className="text-[10px] font-medium text-ink-400">
        {label ? fmtDate(label, "EEE, d MMM") : ""}
      </p>
      <p className="text-[13px] font-bold text-ink-950 dark:text-white">
        {(point.ml / 1000).toFixed(2)} L
      </p>
      <p className="text-[10px] font-medium text-sky-600">
        {Math.round((point.ml / point.goal) * 100)}% of goal
      </p>
    </div>
  );
}

export function WaterChart({
  data,
  height = 220,
}: {
  data: Point[];
  height?: number;
}) {
  const goal = data[0]?.goal ?? 0;
  const peak = Math.max(goal, ...data.map((point) => point.ml), 1000);
  const max = Math.ceil((peak * 1.1) / 500) * 500;
  const ticks = Array.from({ length: 5 }, (_, index) => Math.round((max / 4) * index));
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }} barCategoryGap="32%">
          <CartesianGrid
            strokeDasharray="4 6"
            vertical={false}
            stroke="currentColor"
            className="text-ink-100 dark:text-white/[0.07]"
          />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: string) => fmtDate(value, "EEE")}
            className="text-ink-400"
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={44}
            domain={[0, max]}
            ticks={ticks}
            tickFormatter={(value: number) => `${(value / 1000).toFixed(1)}L`}
            className="text-ink-400"
          />
          <Tooltip content={<WaterTooltip />} cursor={{ fill: "rgba(14,165,233,0.06)" }} />
          {goal ? (
            <ReferenceLine y={goal} stroke="#94a3b8" strokeDasharray="5 5" />
          ) : null}
          <Bar dataKey="ml" fill="#0ea5e9" radius={[6, 6, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
