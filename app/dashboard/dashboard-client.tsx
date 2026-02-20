"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { format, addDays, subDays, addWeeks, subWeeks, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkline } from "@/components/charts/sparkline";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { DataEntryDialog } from "./data-entry-dialog";

interface CategoryData {
  category: { id: number; name: string; slug: string; color: string; icon: string };
  colors: { bg: string; text: string; border: string; sparkline: string; className: string };
  attributes: {
    attribute: { id: number; name: string; slug: string; unit: string | null; type: string; icon: string | null };
    todayValue: number | null;
    prevValue: number | null;
    sparklineData: { value: number }[];
  }[];
}

interface DashboardClientProps {
  categoryData: CategoryData[];
  currentDate: string;
  view: string;
}

export function DashboardClient({ categoryData, currentDate, view }: DashboardClientProps) {
  const router = useRouter();
  const [selectedAttr, setSelectedAttr] = useState<{ slug: string; name: string; unit: string | null } | null>(null);

  const navigateDate = (direction: "prev" | "next") => {
    const date = new Date(currentDate + "T12:00:00");
    let newDate: Date;
    if (view === "week") {
      newDate = direction === "prev" ? subWeeks(date, 1) : addWeeks(date, 1);
    } else if (view === "month") {
      newDate = direction === "prev" ? subMonths(date, 1) : addMonths(date, 1);
    } else {
      newDate = direction === "prev" ? subDays(date, 1) : addDays(date, 1);
    }
    router.push(`/dashboard?view=${view}&date=${format(newDate, "yyyy-MM-dd")}`);
  };

  const setView = (newView: string) => {
    router.push(`/dashboard?view=${newView}&date=${currentDate}`);
  };

  const goToToday = () => {
    router.push(`/dashboard?view=${view}&date=${format(new Date(), "yyyy-MM-dd")}`);
  };

  const dateLabel = () => {
    const date = new Date(currentDate + "T12:00:00");
    if (view === "week") return `Week of ${format(date, "MMM d, yyyy")}`;
    if (view === "month") return format(date, "MMMM yyyy");
    return format(date, "EEEE, MMM d, yyyy");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">{dateLabel()}</p>
        </div>

        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="inline-flex items-center rounded-lg bg-muted p-1">
            {["day", "week", "month"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1 text-sm rounded-md transition-colors cursor-pointer ${
                  view === v
                    ? "bg-background text-foreground shadow-sm font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>

          {/* Date navigation */}
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigateDate("prev")}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" className="h-8" onClick={goToToday}>
              Today
            </Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigateDate("next")}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Category sections */}
      {categoryData.map(({ category, colors, attributes }) => (
        <section key={category.id}>
          <div className="flex items-center gap-2 mb-3">
            <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: colors.sparkline }} />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {category.name}
            </h2>
            <Badge variant="secondary" className="text-xs">{attributes.length}</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {attributes.map(({ attribute, todayValue, prevValue, sparklineData }) => (
              <Card
                key={attribute.id}
                className={`cursor-pointer transition-all hover:shadow-md border-l-4`}
                style={{ borderLeftColor: colors.sparkline }}
                onClick={() => setSelectedAttr({ slug: attribute.slug, name: attribute.name, unit: attribute.unit })}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground truncate">{attribute.name}</p>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="text-2xl font-bold tabular-nums">
                          {todayValue !== null ? formatValue(todayValue, attribute.type) : "—"}
                        </span>
                        {attribute.unit && (
                          <span className="text-xs text-muted-foreground">{attribute.unit}</span>
                        )}
                      </div>
                    </div>
                    <TrendIndicator current={todayValue} previous={prevValue} />
                  </div>
                  <Sparkline data={sparklineData} color={colors.sparkline} height={32} />
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ))}

      {/* Data entry dialog */}
      {selectedAttr && (
        <DataEntryDialog
          slug={selectedAttr.slug}
          name={selectedAttr.name}
          unit={selectedAttr.unit}
          date={currentDate}
          open={!!selectedAttr}
          onClose={() => setSelectedAttr(null)}
        />
      )}
    </div>
  );
}

function formatValue(value: number, type: string): string {
  if (type === "rating") return value.toFixed(0);
  if (value >= 10000) return (value / 1000).toFixed(1) + "k";
  if (Number.isInteger(value)) return value.toLocaleString();
  return value.toFixed(1);
}

function TrendIndicator({ current, previous }: { current: number | null; previous: number | null }) {
  if (current === null || previous === null) return null;

  const diff = current - previous;
  const pct = previous !== 0 ? Math.abs((diff / previous) * 100) : 0;

  if (Math.abs(diff) < 0.01) {
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  }

  if (diff > 0) {
    return (
      <div className="flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400">
        <TrendingUp className="h-4 w-4" />
        <span className="text-xs font-medium">{pct.toFixed(0)}%</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-0.5 text-red-600 dark:text-red-400">
      <TrendingDown className="h-4 w-4" />
      <span className="text-xs font-medium">{pct.toFixed(0)}%</span>
    </div>
  );
}
