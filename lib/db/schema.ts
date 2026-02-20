import { sqliteTable, text, integer, real, uniqueIndex } from "drizzle-orm/sqlite-core";

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  color: text("color").notNull(), // tailwind color name e.g. "amber"
  icon: text("icon").notNull(), // lucide icon name
  sortOrder: integer("sort_order").notNull().default(0),
});

export const attributes = sqliteTable("attributes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  unit: text("unit"), // "steps", "kg", "hours", "bpm", "1-10"
  type: text("type").notNull().default("number"), // "number" | "rating" | "boolean"
  categoryId: integer("category_id").notNull().references(() => categories.id),
  color: text("color"), // override category color
  icon: text("icon"), // lucide icon name
  sortOrder: integer("sort_order").notNull().default(0),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const dataPoints = sqliteTable(
  "data_points",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    attributeId: integer("attribute_id").notNull().references(() => attributes.id),
    date: text("date").notNull(), // YYYY-MM-DD
    value: real("value").notNull(),
    source: text("source").notNull().default("manual"), // "manual" | "withings" | "apple-health"
    createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
    updatedAt: text("updated_at").notNull().$defaultFn(() => new Date().toISOString()),
  },
  (table) => [
    uniqueIndex("data_points_attr_date_idx").on(table.attributeId, table.date),
  ]
);

export const correlations = sqliteTable(
  "correlations",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    attribute1Id: integer("attribute1_id").notNull().references(() => attributes.id),
    attribute2Id: integer("attribute2_id").notNull().references(() => attributes.id),
    coefficient: real("coefficient").notNull(), // -1 to 1
    strength: text("strength").notNull(), // "negligible" | "weak" | "moderate" | "strong" | "very_strong"
    dataPointCount: integer("data_point_count").notNull(),
    lagDays: integer("lag_days").notNull().default(0),
    calculatedAt: text("calculated_at").notNull().$defaultFn(() => new Date().toISOString()),
  },
  (table) => [
    uniqueIndex("correlations_pair_lag_idx").on(table.attribute1Id, table.attribute2Id, table.lagDays),
  ]
);

export const serviceConnections = sqliteTable("service_connections", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  service: text("service").notNull().unique(), // "withings" | "apple-health"
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  tokenExpiresAt: text("token_expires_at"),
  status: text("status").notNull().default("disconnected"), // "connected" | "disconnected" | "error"
  lastSyncAt: text("last_sync_at"),
  metadata: text("metadata"), // JSON string for extra config
});

export const syncLogs = sqliteTable("sync_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  service: text("service").notNull(),
  status: text("status").notNull(), // "success" | "error" | "partial"
  recordsProcessed: integer("records_processed").default(0),
  errorMessage: text("error_message"),
  startedAt: text("started_at").notNull().$defaultFn(() => new Date().toISOString()),
  completedAt: text("completed_at"),
});

// Type exports
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Attribute = typeof attributes.$inferSelect;
export type NewAttribute = typeof attributes.$inferInsert;
export type DataPoint = typeof dataPoints.$inferSelect;
export type NewDataPoint = typeof dataPoints.$inferInsert;
export type Correlation = typeof correlations.$inferSelect;
export type ServiceConnection = typeof serviceConnections.$inferSelect;
export type SyncLog = typeof syncLogs.$inferSelect;
