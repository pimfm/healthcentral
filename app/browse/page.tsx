import Link from "next/link";
import { getAttributesWithCategory, getLatestDataPoint } from "@/lib/db/queries";
import { getCategoryColors } from "@/lib/category-colors";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function BrowsePage() {
  const attrsWithCats = getAttributesWithCategory();

  const attributesData = attrsWithCats.map(({ attribute, category }) => {
    const latest = getLatestDataPoint(attribute.id);
    const colors = getCategoryColors(category.color);
    return { attribute, category, latest, colors };
  });

  // Group by category
  const grouped = new Map<string, typeof attributesData>();
  for (const item of attributesData) {
    const key = item.category.slug;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(item);
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Browse Attributes</h1>
        <p className="text-muted-foreground text-sm mt-1">
          All tracked attributes across {grouped.size} categories
        </p>
      </div>

      {Array.from(grouped.entries()).map(([slug, items]) => (
        <section key={slug}>
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: items[0].colors.sparkline }}
            />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {items[0].category.name}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {items.map(({ attribute, latest, colors }) => (
              <Link key={attribute.id} href={`/browse/${attribute.slug}`}>
                <Card className="h-full transition-all hover:shadow-md border-l-4 cursor-pointer" style={{ borderLeftColor: colors.sparkline }}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{attribute.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {attribute.unit || "value"}
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {attribute.type}
                      </Badge>
                    </div>
                    {latest && (
                      <div className="mt-3">
                        <span className="text-2xl font-bold tabular-nums">
                          {Number.isInteger(latest.value)
                            ? latest.value.toLocaleString()
                            : latest.value.toFixed(1)}
                        </span>
                        <span className="text-xs text-muted-foreground ml-1.5">
                          on {latest.date}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
