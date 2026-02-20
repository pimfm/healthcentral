"use client";

import {
  ResponsiveContainer,
  ScatterChart as RechartsScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface ScatterChartProps {
  data: { x: number; y: number }[];
  xLabel: string;
  yLabel: string;
  color?: string;
  height?: number;
}

export function ScatterPlot({ data, xLabel, yLabel, color = "var(--color-primary)", height = 300 }: ScatterChartProps) {
  if (!data.length) {
    return (
      <div style={{ height }} className="flex items-center justify-center text-muted-foreground text-sm">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsScatterChart margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis
          type="number"
          dataKey="x"
          name={xLabel}
          tick={{ fontSize: 12 }}
          className="fill-muted-foreground"
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="number"
          dataKey="y"
          name={yLabel}
          tick={{ fontSize: 12 }}
          className="fill-muted-foreground"
          tickLine={false}
          axisLine={false}
          width={50}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--color-card)",
            border: "1px solid var(--color-border)",
            borderRadius: "0.5rem",
            fontSize: "0.875rem",
          }}
          formatter={(value, name) => [Number(value).toFixed(1), name]}
          cursor={{ strokeDasharray: "3 3" }}
        />
        <Scatter data={data} fill={color} opacity={0.6} />
      </RechartsScatterChart>
    </ResponsiveContainer>
  );
}
