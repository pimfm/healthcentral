import { db, schema } from "@/lib/db/index";
import { eq, asc } from "drizzle-orm";

export interface CorrelationResult {
  attribute1Id: number;
  attribute2Id: number;
  coefficient: number;
  strength: string;
  dataPointCount: number;
  lagDays: number;
}

/**
 * Calculate Pearson correlation coefficient between two arrays
 */
function pearson(x: number[], y: number[]): number {
  const n = x.length;
  if (n < 5) return 0; // Need at least 5 data points

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((total, xi, i) => total + xi * y[i], 0);
  const sumX2 = x.reduce((total, xi) => total + xi * xi, 0);
  const sumY2 = y.reduce((total, yi) => total + yi * yi, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  if (denominator === 0) return 0;
  return numerator / denominator;
}

/**
 * Classify correlation strength based on absolute value
 */
function classifyStrength(r: number): string {
  const abs = Math.abs(r);
  if (abs >= 0.8) return "very_strong";
  if (abs >= 0.6) return "strong";
  if (abs >= 0.4) return "moderate";
  if (abs >= 0.2) return "weak";
  return "negligible";
}

/**
 * Calculate correlations between all attribute pairs
 */
export function calculateAllCorrelations(maxLag = 3): CorrelationResult[] {
  const attributes = db
    .select()
    .from(schema.attributes)
    .where(eq(schema.attributes.active, true))
    .all();

  // Get all data points, grouped by attribute
  const dataByAttribute = new Map<number, Map<string, number>>();
  for (const attr of attributes) {
    const points = db
      .select()
      .from(schema.dataPoints)
      .where(eq(schema.dataPoints.attributeId, attr.id))
      .orderBy(asc(schema.dataPoints.date))
      .all();

    const dateMap = new Map<string, number>();
    for (const p of points) {
      dateMap.set(p.date, p.value);
    }
    dataByAttribute.set(attr.id, dateMap);
  }

  const results: CorrelationResult[] = [];

  // Calculate correlations for each unique pair
  for (let i = 0; i < attributes.length; i++) {
    for (let j = i + 1; j < attributes.length; j++) {
      const attr1 = attributes[i];
      const attr2 = attributes[j];
      const data1 = dataByAttribute.get(attr1.id)!;
      const data2 = dataByAttribute.get(attr2.id)!;

      // Try different lag values
      for (let lag = 0; lag <= maxLag; lag++) {
        const { x, y } = alignData(data1, data2, lag);
        if (x.length < 10) continue;

        const coefficient = pearson(x, y);
        const strength = classifyStrength(coefficient);

        if (strength !== "negligible") {
          results.push({
            attribute1Id: attr1.id,
            attribute2Id: attr2.id,
            coefficient: Math.round(coefficient * 1000) / 1000,
            strength,
            dataPointCount: x.length,
            lagDays: lag,
          });
        }
      }
    }
  }

  return results;
}

/**
 * Align two date-based datasets, optionally with a lag
 * lag > 0 means attr2's value is shifted forward by `lag` days
 */
function alignData(
  data1: Map<string, number>,
  data2: Map<string, number>,
  lag: number
): { x: number[]; y: number[] } {
  const x: number[] = [];
  const y: number[] = [];

  for (const [date, value1] of data1) {
    // For lag, we look at the date `lag` days later in data2
    const targetDate = lag === 0 ? date : shiftDate(date, lag);
    const value2 = data2.get(targetDate);
    if (value2 !== undefined) {
      x.push(value1);
      y.push(value2);
    }
  }

  return { x, y };
}

function shiftDate(dateStr: string, days: number): string {
  const date = new Date(dateStr + "T12:00:00");
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

/**
 * Calculate and store all correlations in the database
 */
export function recalculateCorrelations(): number {
  const results = calculateAllCorrelations();

  // Clear existing correlations
  db.delete(schema.correlations).run();

  // Insert new results
  for (const result of results) {
    db.insert(schema.correlations)
      .values({
        attribute1Id: result.attribute1Id,
        attribute2Id: result.attribute2Id,
        coefficient: result.coefficient,
        strength: result.strength,
        dataPointCount: result.dataPointCount,
        lagDays: result.lagDays,
      })
      .run();
  }

  return results.length;
}
