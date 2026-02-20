import { db, schema } from "./index";
import { eq, and, gte, lte, desc, asc, sql } from "drizzle-orm";

export function getCategories() {
  return db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)).all();
}

export function getAttributes() {
  return db
    .select()
    .from(schema.attributes)
    .where(eq(schema.attributes.active, true))
    .orderBy(asc(schema.attributes.sortOrder))
    .all();
}

export function getAttributeBySlug(slug: string) {
  return db
    .select()
    .from(schema.attributes)
    .where(eq(schema.attributes.slug, slug))
    .get();
}

export function getDataPoints(attributeId: number, startDate: string, endDate: string) {
  return db
    .select()
    .from(schema.dataPoints)
    .where(
      and(
        eq(schema.dataPoints.attributeId, attributeId),
        gte(schema.dataPoints.date, startDate),
        lte(schema.dataPoints.date, endDate)
      )
    )
    .orderBy(asc(schema.dataPoints.date))
    .all();
}

export function getLatestDataPoint(attributeId: number) {
  return db
    .select()
    .from(schema.dataPoints)
    .where(eq(schema.dataPoints.attributeId, attributeId))
    .orderBy(desc(schema.dataPoints.date))
    .limit(1)
    .get();
}

export function upsertDataPoint(attributeId: number, date: string, value: number, source = "manual") {
  return db
    .insert(schema.dataPoints)
    .values({ attributeId, date, value, source })
    .onConflictDoUpdate({
      target: [schema.dataPoints.attributeId, schema.dataPoints.date],
      set: { value, source, updatedAt: new Date().toISOString() },
    })
    .run();
}

export function getAttributesWithCategory() {
  return db
    .select({
      attribute: schema.attributes,
      category: schema.categories,
    })
    .from(schema.attributes)
    .innerJoin(schema.categories, eq(schema.attributes.categoryId, schema.categories.id))
    .where(eq(schema.attributes.active, true))
    .orderBy(asc(schema.categories.sortOrder), asc(schema.attributes.sortOrder))
    .all();
}

export function getAttributeStats(attributeId: number, startDate: string, endDate: string) {
  const result = db
    .select({
      avg: sql<number>`avg(${schema.dataPoints.value})`,
      min: sql<number>`min(${schema.dataPoints.value})`,
      max: sql<number>`max(${schema.dataPoints.value})`,
      count: sql<number>`count(*)`,
      sum: sql<number>`sum(${schema.dataPoints.value})`,
    })
    .from(schema.dataPoints)
    .where(
      and(
        eq(schema.dataPoints.attributeId, attributeId),
        gte(schema.dataPoints.date, startDate),
        lte(schema.dataPoints.date, endDate)
      )
    )
    .get();

  return result;
}

export function getAllDataPointsForAttribute(attributeId: number) {
  return db
    .select()
    .from(schema.dataPoints)
    .where(eq(schema.dataPoints.attributeId, attributeId))
    .orderBy(desc(schema.dataPoints.date))
    .all();
}

export function getCorrelations() {
  return db
    .select({
      correlation: schema.correlations,
      attr1: { id: schema.attributes.id, name: schema.attributes.name, slug: schema.attributes.slug },
    })
    .from(schema.correlations)
    .innerJoin(schema.attributes, eq(schema.correlations.attribute1Id, schema.attributes.id))
    .orderBy(desc(sql`abs(${schema.correlations.coefficient})`))
    .all();
}

export function getCorrelationsWithNames() {
  // Use raw SQL for the self-join
  const result = db.all(sql`
    SELECT
      c.*,
      a1.name as attribute1_name,
      a1.slug as attribute1_slug,
      a2.name as attribute2_name,
      a2.slug as attribute2_slug
    FROM correlations c
    JOIN attributes a1 ON c.attribute1_id = a1.id
    JOIN attributes a2 ON c.attribute2_id = a2.id
    ORDER BY abs(c.coefficient) DESC
  `);
  return result as {
    id: number;
    attribute1_id: number;
    attribute2_id: number;
    coefficient: number;
    strength: string;
    data_point_count: number;
    lag_days: number;
    calculated_at: string;
    attribute1_name: string;
    attribute1_slug: string;
    attribute2_name: string;
    attribute2_slug: string;
  }[];
}

export function getServiceConnections() {
  return db.select().from(schema.serviceConnections).all();
}

export function getServiceConnection(service: string) {
  return db
    .select()
    .from(schema.serviceConnections)
    .where(eq(schema.serviceConnections.service, service))
    .get();
}

export function getSyncLogs(service?: string) {
  const query = service
    ? db.select().from(schema.syncLogs).where(eq(schema.syncLogs.service, service))
    : db.select().from(schema.syncLogs);
  return query.orderBy(desc(schema.syncLogs.startedAt)).limit(20).all();
}
