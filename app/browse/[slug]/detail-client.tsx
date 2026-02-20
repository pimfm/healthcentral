"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataLineChart } from "@/components/charts/line-chart";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface DetailClientProps {
  chartData: { date: string; value: number }[];
  allPoints: { date: string; value: number; source: string }[];
  color: string;
  unit: string;
  stats90: { avg: number | null; min: number | null; max: number | null; count: number | null; sum: number | null } | null | undefined;
}

export function AttributeDetailClient({ chartData, allPoints, color, unit, stats90 }: DetailClientProps) {
  return (
    <Tabs defaultValue="chart">
      <TabsList>
        <TabsTrigger value="chart">Chart</TabsTrigger>
        <TabsTrigger value="data">Data</TabsTrigger>
      </TabsList>

      <TabsContent value="chart">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Last 90 Days</CardTitle>
          </CardHeader>
          <CardContent>
            <DataLineChart data={chartData} color={color} unit={unit} height={350} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="data">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">All Data Points ({allPoints.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto max-h-96">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-card">
                  <tr className="border-b text-left">
                    <th className="py-2 pr-4 font-medium text-muted-foreground">Date</th>
                    <th className="py-2 pr-4 font-medium text-muted-foreground text-right">Value</th>
                    <th className="py-2 font-medium text-muted-foreground">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {allPoints.map((point) => (
                    <tr key={point.date} className="border-b border-border/50">
                      <td className="py-2 pr-4">{point.date}</td>
                      <td className="py-2 pr-4 text-right tabular-nums font-medium">
                        {Number.isInteger(point.value) ? point.value.toLocaleString() : point.value.toFixed(1)}
                        {unit && <span className="text-muted-foreground ml-1 text-xs">{unit}</span>}
                      </td>
                      <td className="py-2 text-muted-foreground">{point.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
