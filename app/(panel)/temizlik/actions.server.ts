import { requireUser } from "@/lib/auth/server.ts";
import { CleanupError, enqueueCleanup } from "@/lib/cleanup.ts";
import { getDb } from "@/lib/db.ts";
import { revalidate } from "@/lib/request.ts";

export async function enqueueCleanupAction(input: { ous: string[]; groupIds: number[] }): Promise<{ count?: number; error?: string }> {
  const user = requireUser("ADMIN");
  try {
    const count = enqueueCleanup(getDb(), input, user.id);
    revalidate();
    return { count };
  } catch (e) {
    if (e instanceof CleanupError) return { error: e.message };
    throw e;
  }
}
