import { notFound } from "next/navigation";
import { format, subDays, subMonths } from "date-fns";
import { getAttributeBySlug, getDataPoints, getAttributeStats, getAllDataPointsForAttribute, getCategories } from "@/lib/db/queries";
import { getCategoryColors } from "@/lib/category-colors";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AttributeDetailClient } from "./detail-client";

export default async function AttributeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const attribute = getAttributeBySlug(slug);
  if (!attribute) notFound();

  const categories = getCategories();
  const category = categories.find((c) => c.id === attribute.categoryId);
  const colors = getCategoryColors(category?.color ?? "slate");

  const today = format(new Date(), "yyyy-MM-dd");
  const thirtyDaysAgo = format(subDays(new Date(), 30), "yyyy-MM-dd");
  const ninetyDaysAgo = format(subDays(new Date(), 90), "yyyy-MM-dd");

  // Chart data (90 days)
  const chartData = getDataPoints(attribute.id, ninetyDaysAgo, today).map((p) => ({
    date: format(new Date(p.date + "T12:00:00"), "MMM d"),
    value: p.value,
  }));

  // Stats
  const stats30 = getAttributeStats(attribute.id, thirtyDaysAgo, today);
  const stats90 = getAttributeStats(attribute.id, ninetyDaysAgo, today);

  // All data points (table)
  const allPoints = getAllDataPointsForAttribute(attribute.id).map((p) => ({
    date: p.date,
    value: p.value,
    source: p.source,
  }));

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors.sparkline }} />
        <div>
          <h1 className="text-2xl font-bold">{attribute.name}</h1>
          <p className="text-muted-foreground text-sm">
            {category?.name} &middot; {attribute.unit || "value"} &middot; {attribute.type}
          </p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="30d Average" value={stats30?.avg} unit={attribute.unit} />
        <StatCard label="30d Min" value={stats30?.min} unit={attribute.unit} />
        <StatCard label="30d Max" value={stats30?.max} unit={attribute.unit} />
        <StatCard label="30d Entries" value={stats30?.count} />
      </div>

      {/* Chart + Table */}
      <AttributeDetailClient
        chartData={chartData}
        allPoints={allPoints}
        color={colors.sparkline}
        unit={attribute.unit || ""}
        stats90={stats90}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  unit,
}: {
  label: string;
  value: number | null | undefined;
  unit?: string | null;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-bold mt-1 tabular-nums">
          {value != null ? (Number.isInteger(value) ? value.toLocaleString() : value.toFixed(1)) : "—"}
          {unit && value != null && <span className="text-xs text-muted-foreground ml-1">{unit}</span>}
        </p>
      </CardContent>
    </Card>
  );
}
