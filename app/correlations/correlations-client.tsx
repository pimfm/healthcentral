"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScatterPlot } from "@/components/charts/scatter-chart";
import { RefreshCw, TrendingUp, TrendingDown } from "lucide-react";
import { useState } from "react";
import { recalculate } from "./actions";
import { useRouter } from "next/navigation";

interface CorrelationData {
  id: number;
  attribute1_id: number;
  attribute2_id: number;
  coefficient: number;
  strength: string;
  data_point_count: number;
  lag_days: number;
  attribute1_name: string;
  attribute1_slug: string;
  attribute2_name: string;
  attribute2_slug: string;
  scatterData: { x: number; y: number }[];
}

export function CorrelationsClient({ correlations }: { correlations: CorrelationData[] }) {
  const [calculating, setCalculating] = useState(false);
  const [selectedCorrelation, setSelectedCorrelation] = useState<CorrelationData | null>(null);
  const router = useRouter();

  const handleRecalculate = async () => {
    setCalculating(true);
    await recalculate();
    setCalculating(false);
    router.refresh();
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Correlations</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {correlations.length > 0
              ? `${correlations.length} correlations found between your tracked attributes`
              : "No correlations calculated yet"}
          </p>
        </div>
        <Button variant="outline" onClick={handleRecalculate} disabled={calculating}>
          <RefreshCw className={`h-4 w-4 mr-2 ${calculating ? "animate-spin" : ""}`} />
          {calculating ? "Calculating..." : "Recalculate"}
        </Button>
      </div>

      {correlations.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground mb-4">
              Click &ldquo;Recalculate&rdquo; to compute correlations between your tracked attributes.
              You need at least 10 data points per attribute for meaningful results.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3">
        {correlations.map((c) => (
          <Card
            key={c.id}
            className="cursor-pointer transition-all hover:shadow-md"
            onClick={() => setSelectedCorrelation(selectedCorrelation?.id === c.id ? null : c)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  {c.coefficient > 0 ? (
                    <TrendingUp className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium truncate">
                      {c.attribute1_name} &harr; {c.attribute2_name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {c.data_point_count} data points
                      {c.lag_days > 0 && ` · ${c.lag_days} day lag`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <StrengthBar coefficient={c.coefficient} />
                  <div className="text-right">
                    <p className="font-mono text-sm font-medium tabular-nums">
                      {c.coefficient > 0 ? "+" : ""}{c.coefficient.toFixed(3)}
                    </p>
                    <Badge variant="secondary" className="text-xs mt-0.5">
                      {formatStrength(c.strength)}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Scatter plot detail */}
              {selectedCorrelation?.id === c.id && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">
                    {c.coefficient > 0 ? "Positive" : "Negative"} correlation: higher {c.attribute1_name.toLowerCase()} tends to correspond with{" "}
                    {c.coefficient > 0 ? "higher" : "lower"} {c.attribute2_name.toLowerCase()}
                    {c.lag_days > 0 && ` (with a ${c.lag_days}-day delay)`}.
                  </p>
                  <ScatterPlot
                    data={c.scatterData}
                    xLabel={c.attribute1_name}
                    yLabel={c.attribute2_name}
                    color={c.coefficient > 0 ? "#10b981" : "#ef4444"}
                    height={250}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StrengthBar({ coefficient }: { coefficient: number }) {
  const abs = Math.abs(coefficient);
  const width = Math.round(abs * 100);
  const color = coefficient > 0 ? "bg-emerald-500" : "bg-red-500";

  return (
    <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
      <div
        className={`h-full rounded-full ${color} transition-all`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

function formatStrength(strength: string): string {
  return strength.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
