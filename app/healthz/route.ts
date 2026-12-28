// Dış izleme servisi için sağlık adresi. Giriş istemez, bu yüzden ayrıntı vermez.

import { healthChecks, overallLevel } from "@/lib/alerts.ts";
import { getDb } from "@/lib/db.ts";

export function loader() {
  const level = overallLevel(healthChecks(getDb()));
  return Response.json({ status: level }, { status: level === "fail" ? 503 : 200 });
}
