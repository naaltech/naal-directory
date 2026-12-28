// Tarayıcının çağırdığı işlemler; kendileri actions.server.ts'te
import { actions } from "@/lib/action-client.ts";
import type * as server from "./actions.server.ts";

export const { enqueueCleanupAction } = actions<typeof server>("temizlik");
