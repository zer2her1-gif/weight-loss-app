"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtDate } from "@/lib/utils";

interface Point {
  date: string;
  calories: number;
  goal: number;
}

function CalorieTooltip({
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
  const diff = point.calories - point.goal;
  return (
    <div className="rounded-xl border border-ink-100 bg-white px-3 py-2 shadow-lift dark:border-white/10 dark:bg-[#101614]">
      <p className="text-[10px] font-medium text-ink-400">
        {label ? fmtDate(label, "EEE, d MMM") : ""}
      </p>
      <p className="text-[13px] font-bold text-ink-950 dark:text-white">
        {Math.round(point.calories)} kcal
      </p>
      <p className={`text-[10px] font-medium ${diff > 0 ? "text-amber-600" : "text-brand-600"}`}>
        {diff > 0 ? `${Math.round(diff)} over target` : `${Math.round(-diff)} under target`}
      </p>
    </div>
  );
}

export function CalorieChart({
  data,
  height = 220,
}: {
  data: Point[];
  height?: number;
}) {
  const goal = data[0]?.goal ?? 0;
  const peak = Math.max(goal, ...data.map((point) => point.calories), 500);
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
            tickFormatter={(value: number) =>
              value >= 1000 ? `${Number((value / 1000).toFixed(1))}k` : `${value}`
            }
            className="text-ink-400"
          />
          <Tooltip content={<CalorieTooltip />} cursor={{ fill: "rgba(44,155,108,0.06)" }} />
          {goal ? (
            <ReferenceLine
              y={goal}
              stroke="#94a3b8"
              strokeDasharray="5 5"
              label={{
                value: "Goal",
                position: "insideTopRight",
                fontSize: 10,
                fill: "#94a3b8",
              }}
            />
          ) : null}
          <Bar dataKey="calories" radius={[6, 6, 0, 0]} maxBarSize={36}>
            {data.map((point) => (
              <Cell
                key={point.date}
                fill={point.calories > point.goal && point.calories > 0 ? "#f59e0b" : "#2c9b6c"}
                fillOpacity={point.calories === 0 ? 0.25 : 1}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
