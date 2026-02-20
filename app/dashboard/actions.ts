"use server";

import { upsertDataPoint, getAttributeBySlug } from "@/lib/db/queries";
import { revalidatePath } from "next/cache";

export async function saveDataPoint(formData: FormData) {
  const slug = formData.get("slug") as string;
  const value = parseFloat(formData.get("value") as string);
  const date = formData.get("date") as string;

  if (!slug || isNaN(value) || !date) {
    return { error: "Invalid input" };
  }

  const attribute = getAttributeBySlug(slug);
  if (!attribute) {
    return { error: "Attribute not found" };
  }

  upsertDataPoint(attribute.id, date, value, "manual");
  revalidatePath("/dashboard");
  revalidatePath("/browse");
  return { success: true };
}
