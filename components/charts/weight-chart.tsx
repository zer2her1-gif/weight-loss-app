"use client";

import {
  Area,
  AreaChart,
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
  weight: number;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-ink-100 bg-white px-3 py-2 shadow-lift dark:border-white/10 dark:bg-[#101614]">
      <p className="text-[10px] font-medium text-ink-400">
        {label ? fmtDate(label, "d MMM yyyy") : ""}
      </p>
      <p className="text-[13px] font-bold text-ink-950 dark:text-white">
        {payload[0].value} kg
      </p>
    </div>
  );
}

export function WeightChart({
  data,
  target,
  height = 240,
}: {
  data: Point[];
  target?: number;
  height?: number;
}) {
  const weights = data.map((point) => point.weight);
  const min = Math.min(...weights, target ?? Infinity);
  const max = Math.max(...weights, target ?? -Infinity);
  const padding = Math.max(1, (max - min) * 0.2);
  const domainMin = Math.floor(min - padding);
  const domainMax = Math.ceil(max + padding);
  const ticks = Array.from({ length: 4 }, (_, index) =>
    Math.round(domainMin + ((domainMax - domainMin) / 3) * index)
  );

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2c9b6c" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#2c9b6c" stopOpacity={0.01} />
            </linearGradient>
          </defs>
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
            tickFormatter={(value: string) => fmtDate(value, "d MMM")}
            minTickGap={28}
            className="text-ink-400"
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            domain={[domainMin, domainMax]}
            ticks={ticks}
            tickFormatter={(value: number) => `${Math.round(value)}`}
            width={44}
            className="text-ink-400"
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#2c9b6c", strokeDasharray: "4 4" }} />
          {target ? (
            <ReferenceLine
              y={target}
              stroke="#94a3b8"
              strokeDasharray="5 5"
              label={{
                value: `Target ${target} kg`,
                position: "insideTopRight",
                fontSize: 10,
                fill: "#94a3b8",
              }}
            />
          ) : null}
          <Area
            type="monotone"
            dataKey="weight"
            stroke="#2c9b6c"
            strokeWidth={2.5}
            fill="url(#weightFill)"
            dot={{ r: 2.5, fill: "#2c9b6c", strokeWidth: 0 }}
            activeDot={{ r: 4, fill: "#1e7d56", stroke: "#fff", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
