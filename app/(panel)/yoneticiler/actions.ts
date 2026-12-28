// Tarayıcının çağırdığı işlemler; kendileri actions.server.ts'te
import { actions } from "@/lib/action-client.ts";
import type * as server from "./actions.server.ts";

export type { AdminActionResult } from "./actions.server.ts";

export const {
  createAdminAction,
  setAdminRoleAction,
  setAdminActiveAction,
  resetAdminPasswordAction,
  disableAdminTotpAction,
  removeAdminAction,
  transferSuperAdminAction,
} = actions<typeof server>("yoneticiler");
