"use server";

import { recalculateCorrelations } from "@/lib/correlation/engine";
import { revalidatePath } from "next/cache";

export async function recalculate() {
  const count = recalculateCorrelations();
  revalidatePath("/correlations");
  return { count };
}
