"use server";

import { db, schema } from "@/lib/db/index";
import { getPlugin } from "@/lib/plugins/registry";
import { getAttributeBySlug, upsertDataPoint } from "@/lib/db/queries";
import { revalidatePath } from "next/cache";
import type { ParsedRecord } from "@/lib/plugins/types";

export async function importAppleHealthFile(formData: FormData) {
  const file = formData.get("file") as File;
  if (!file) return { error: "No file provided" };

  const plugin = getPlugin("apple-health");
  if (!plugin?.parseFile) return { error: "Plugin not found" };

  const startedAt = new Date().toISOString();
  let recordsProcessed = 0;

  try {
    const content = await file.text();
    const records = await plugin.parseFile(content);

    // Save records
    for (const record of records) {
      const attribute = getAttributeBySlug(record.attributeSlug);
      if (!attribute) continue;
      upsertDataPoint(attribute.id, record.date, record.value, record.source);
      recordsProcessed++;
    }

    // Log sync
    db.insert(schema.syncLogs)
      .values({
        service: "apple-health",
        status: "success",
        recordsProcessed,
        startedAt,
        completedAt: new Date().toISOString(),
      })
      .run();

    // Update service connection
    db.insert(schema.serviceConnections)
      .values({
        service: "apple-health",
        status: "connected",
        lastSyncAt: new Date().toISOString(),
      })
      .onConflictDoUpdate({
        target: schema.serviceConnections.service,
        set: {
          status: "connected",
          lastSyncAt: new Date().toISOString(),
        },
      })
      .run();

    revalidatePath("/settings/integrations");
    revalidatePath("/dashboard");
    revalidatePath("/browse");
    return { success: true, recordsProcessed };
  } catch (e) {
    db.insert(schema.syncLogs)
      .values({
        service: "apple-health",
        status: "error",
        recordsProcessed,
        errorMessage: e instanceof Error ? e.message : String(e),
        startedAt,
        completedAt: new Date().toISOString(),
      })
      .run();

    return { error: e instanceof Error ? e.message : "Import failed" };
  }
}
