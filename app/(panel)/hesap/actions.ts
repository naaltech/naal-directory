// Tarayıcının çağırdığı işlemler; kendileri actions.server.ts'te
import { actions } from "@/lib/action-client.ts";
import type * as server from "./actions.server.ts";

export type { AccountResult } from "./actions.server.ts";

export const {
  changeEmailAction,
  changePasswordAction,
  startTotpAction,
  confirmTotpAction,
  disableTotpAction,
  regenerateCodesAction,
} = actions<typeof server>("hesap");
