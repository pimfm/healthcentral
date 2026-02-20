import { getCorrelationsWithNames, getDataPoints } from "@/lib/db/queries";
import { CorrelationsClient } from "./correlations-client";
import { format, subDays } from "date-fns";

export default async function CorrelationsPage() {
  const correlations = getCorrelationsWithNames();

  // For the top correlations, pre-fetch scatter data
  const topCorrelations = correlations.slice(0, 50);
  const today = format(new Date(), "yyyy-MM-dd");
  const ninetyDaysAgo = format(subDays(new Date(), 90), "yyyy-MM-dd");

  const correlationsWithData = topCorrelations.map((c) => {
    const data1 = getDataPoints(c.attribute1_id, ninetyDaysAgo, today);
    const data2 = getDataPoints(c.attribute2_id, ninetyDaysAgo, today);

    // Align data by date
    const map2 = new Map(data2.map((d) => [d.date, d.value]));
    const scatterData = data1
      .filter((d) => map2.has(d.date))
      .map((d) => ({ x: d.value, y: map2.get(d.date)! }));

    return {
      ...c,
      scatterData,
    };
  });

  return (
    <CorrelationsClient correlations={correlationsWithData} />
  );
}
