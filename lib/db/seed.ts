import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema";
import { defaultCategories, defaultAttributes } from "../attributes/defaults";
import { eq } from "drizzle-orm";
import path from "path";
import { addDays, format, subDays } from "date-fns";

const DB_PATH = path.join(process.cwd(), "healthcentral.db");

async function seed() {
  const sqlite = new Database(DB_PATH);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });

  // Run migrations
  migrate(db, { migrationsFolder: "./drizzle" });

  console.log("Seeding categories...");
  for (const cat of defaultCategories) {
    db.insert(schema.categories)
      .values(cat)
      .onConflictDoNothing()
      .run();
  }

  console.log("Seeding attributes...");
  const cats = db.select().from(schema.categories).all();
  const catMap = new Map(cats.map((c) => [c.slug, c.id]));

  for (const attr of defaultAttributes) {
    const categoryId = catMap.get(attr.categorySlug);
    if (!categoryId) continue;
    db.insert(schema.attributes)
      .values({
        name: attr.name,
        slug: attr.slug,
        unit: attr.unit,
        type: attr.type,
        categoryId,
        icon: attr.icon,
        sortOrder: attr.sortOrder,
      })
      .onConflictDoNothing()
      .run();
  }

  // Generate 90 days of demo data
  console.log("Seeding demo data (90 days)...");
  const attrs = db.select().from(schema.attributes).all();
  const today = new Date();

  for (const attr of attrs) {
    for (let i = 89; i >= 0; i--) {
      const date = format(subDays(today, i), "yyyy-MM-dd");
      const value = generateValue(attr.slug, i);
      if (value === null) continue;

      db.insert(schema.dataPoints)
        .values({
          attributeId: attr.id,
          date,
          value,
          source: "demo",
        })
        .onConflictDoNothing()
        .run();
    }
  }

  console.log("Seed complete!");
  sqlite.close();
}

function generateValue(slug: string, daysAgo: number): number | null {
  // Skip ~10% of days randomly for realism
  if (Math.random() < 0.1) return null;

  const trend = (90 - daysAgo) / 90; // 0 to 1 over time
  const noise = () => (Math.random() - 0.5) * 2;

  switch (slug) {
    case "steps":
      return Math.round(6000 + trend * 2000 + noise() * 3000);
    case "active-calories":
      return Math.round(200 + trend * 100 + noise() * 150);
    case "exercise-minutes":
      return Math.round(20 + trend * 20 + noise() * 25);
    case "distance":
      return Math.round((4 + trend * 2 + noise() * 2) * 10) / 10;
    case "floors-climbed":
      return Math.round(5 + trend * 3 + noise() * 4);
    case "sleep-duration":
      return Math.round((7 + noise() * 1.5) * 10) / 10;
    case "sleep-quality":
      return Math.min(10, Math.max(1, Math.round(6 + trend * 1.5 + noise() * 2)));
    case "time-to-sleep":
      return Math.max(5, Math.round(20 - trend * 5 + noise() * 10));
    case "wake-ups":
      return Math.max(0, Math.round(2 - trend * 0.5 + noise() * 1.5));
    case "weight":
      return Math.round((82 - trend * 3 + noise() * 0.5) * 10) / 10;
    case "resting-heart-rate":
      return Math.round(68 - trend * 4 + noise() * 3);
    case "bp-systolic":
      return Math.round(125 - trend * 5 + noise() * 5);
    case "bp-diastolic":
      return Math.round(82 - trend * 3 + noise() * 3);
    case "body-fat":
      return Math.round((22 - trend * 2 + noise() * 0.5) * 10) / 10;
    case "mood":
      return Math.min(10, Math.max(1, Math.round(6 + trend * 1 + noise() * 2)));
    case "energy":
      return Math.min(10, Math.max(1, Math.round(5.5 + trend * 1.5 + noise() * 2)));
    case "stress":
      return Math.min(10, Math.max(1, Math.round(5 - trend * 1 + noise() * 2)));
    case "productivity":
      return Math.min(10, Math.max(1, Math.round(6 + trend * 1 + noise() * 1.5)));
    default:
      return Math.round((5 + noise() * 3) * 10) / 10;
  }
}

seed().catch(console.error);
