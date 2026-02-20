import { format, subDays, subWeeks, subMonths, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";
import { getCategories, getAttributes, getDataPoints, getLatestDataPoint, getAttributesWithCategory } from "@/lib/db/queries";
import { getCategoryColors } from "@/lib/category-colors";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; date?: string }>;
}) {
  const params = await searchParams;
  const view = params.view || "day";
  const currentDate = params.date || format(new Date(), "yyyy-MM-dd");
  const parsedDate = new Date(currentDate + "T12:00:00");

  // Calculate date range based on view
  let startDate: string;
  let endDate: string;
  let sparklineStart: string;

  if (view === "week") {
    const weekStart = startOfWeek(parsedDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(parsedDate, { weekStartsOn: 1 });
    startDate = format(weekStart, "yyyy-MM-dd");
    endDate = format(weekEnd, "yyyy-MM-dd");
    sparklineStart = format(subWeeks(weekEnd, 12), "yyyy-MM-dd");
  } else if (view === "month") {
    const monthStart = startOfMonth(parsedDate);
    const monthEnd = endOfMonth(parsedDate);
    startDate = format(monthStart, "yyyy-MM-dd");
    endDate = format(monthEnd, "yyyy-MM-dd");
    sparklineStart = format(subMonths(monthEnd, 6), "yyyy-MM-dd");
  } else {
    startDate = currentDate;
    endDate = currentDate;
    sparklineStart = format(subDays(parsedDate, 30), "yyyy-MM-dd");
  }

  const categories = getCategories();
  const attrsWithCats = getAttributesWithCategory();

  // Group attributes by category
  const grouped = new Map<number, {
    category: typeof categories[0];
    attributes: {
      attribute: typeof attrsWithCats[0]["attribute"];
      todayValue: number | null;
      prevValue: number | null;
      sparklineData: { value: number }[];
    }[];
  }>();

  for (const cat of categories) {
    grouped.set(cat.id, { category: cat, attributes: [] });
  }

  for (const { attribute, category } of attrsWithCats) {
    const group = grouped.get(category.id);
    if (!group) continue;

    // Get today's value
    const todayPoints = getDataPoints(attribute.id, startDate, endDate);
    const todayValue = todayPoints.length > 0
      ? view === "day"
        ? todayPoints[0].value
        : todayPoints.reduce((sum, p) => sum + p.value, 0) / todayPoints.length
      : null;

    // Get previous period value for trend
    let prevStart: string;
    let prevEnd: string;
    if (view === "week") {
      prevStart = format(subWeeks(new Date(startDate + "T12:00:00"), 1), "yyyy-MM-dd");
      prevEnd = format(subDays(new Date(startDate + "T12:00:00"), 1), "yyyy-MM-dd");
    } else if (view === "month") {
      prevStart = format(subMonths(new Date(startDate + "T12:00:00"), 1), "yyyy-MM-dd");
      prevEnd = format(subDays(new Date(startDate + "T12:00:00"), 1), "yyyy-MM-dd");
    } else {
      prevStart = format(subDays(parsedDate, 1), "yyyy-MM-dd");
      prevEnd = prevStart;
    }
    const prevPoints = getDataPoints(attribute.id, prevStart, prevEnd);
    const prevValue = prevPoints.length > 0
      ? prevPoints.reduce((sum, p) => sum + p.value, 0) / prevPoints.length
      : null;

    // Get sparkline data (last 30 data points)
    const sparklinePoints = getDataPoints(attribute.id, sparklineStart, endDate);
    const sparklineData = sparklinePoints.map((p) => ({ value: p.value }));

    group.attributes.push({ attribute, todayValue, prevValue, sparklineData });
  }

  const categoryData = Array.from(grouped.values()).filter((g) => g.attributes.length > 0);

  return (
    <DashboardClient
      categoryData={categoryData.map((g) => ({
        category: g.category,
        colors: getCategoryColors(g.category.color),
        attributes: g.attributes,
      }))}
      currentDate={currentDate}
      view={view}
    />
  );
}
