import type { HealthPlugin, ParsedRecord } from "../types";
import { XMLParser } from "fast-xml-parser";
import { format } from "date-fns";

// Mapping from Apple Health type identifiers to our attribute slugs
const typeMapping: Record<string, string> = {
  HKQuantityTypeIdentifierStepCount: "steps",
  HKQuantityTypeIdentifierActiveEnergyBurned: "active-calories",
  HKQuantityTypeIdentifierAppleExerciseTime: "exercise-minutes",
  HKQuantityTypeIdentifierDistanceWalkingRunning: "distance",
  HKQuantityTypeIdentifierFlightsClimbed: "floors-climbed",
  HKQuantityTypeIdentifierBodyMass: "weight",
  HKQuantityTypeIdentifierHeartRate: "resting-heart-rate",
  HKQuantityTypeIdentifierBodyFatPercentage: "body-fat",
  HKQuantityTypeIdentifierBloodPressureSystolic: "bp-systolic",
  HKQuantityTypeIdentifierBloodPressureDiastolic: "bp-diastolic",
  HKCategoryTypeIdentifierSleepAnalysis: "sleep-duration",
};

export const appleHealthPlugin: HealthPlugin = {
  id: "apple-health",
  name: "Apple Health",
  description: "Import data from Apple Health XML export",
  icon: "Apple",
  type: "file-import",
  acceptedFileTypes: [".xml"],

  async parseFile(content: string | ArrayBuffer): Promise<ParsedRecord[]> {
    const xmlStr = typeof content === "string" ? content : new TextDecoder().decode(content as ArrayBuffer);

    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "",
    });
    const parsed = parser.parse(xmlStr);

    const records = parsed?.HealthData?.Record;
    if (!records) return [];

    const recordArray = Array.isArray(records) ? records : [records];

    // Aggregate records by type and date
    const dailyAggregates = new Map<string, Map<string, { sum: number; count: number }>>();

    for (const record of recordArray) {
      const type = record.type as string;
      const slug = typeMapping[type];
      if (!slug) continue;

      const dateStr = record.startDate || record.creationDate;
      if (!dateStr) continue;

      const date = format(new Date(dateStr), "yyyy-MM-dd");
      const value = parseFloat(record.value);
      if (isNaN(value)) continue;

      if (!dailyAggregates.has(slug)) {
        dailyAggregates.set(slug, new Map());
      }
      const slugMap = dailyAggregates.get(slug)!;
      if (!slugMap.has(date)) {
        slugMap.set(date, { sum: 0, count: 0 });
      }
      const agg = slugMap.get(date)!;
      agg.sum += value;
      agg.count++;
    }

    // Convert aggregates to records
    const result: ParsedRecord[] = [];
    for (const [slug, dateMap] of dailyAggregates) {
      for (const [date, { sum, count }] of dateMap) {
        // For most metrics we want daily sum; for weight/HR we want average
        const useAvg = ["weight", "resting-heart-rate", "body-fat", "bp-systolic", "bp-diastolic"].includes(slug);
        result.push({
          attributeSlug: slug,
          date,
          value: useAvg ? Math.round((sum / count) * 10) / 10 : Math.round(sum),
          source: "apple-health",
        });
      }
    }

    return result;
  },
};
