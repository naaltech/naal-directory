// Tarayıcının çağırdığı işlemler; kendileri actions.server.ts'te
import { actions } from "@/lib/action-client.ts";
import type * as server from "./actions.server.ts";

export type { UploadState, EmailEditResult } from "./actions.server.ts";

export const {
  uploadRosterAction,
  updateEmailAction,
  deleteBatchAction,
  confirmBatchAction,
  resolveConflictAction,
} = actions<typeof server>("ice-aktar");
