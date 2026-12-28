// Tarayıcının çağırdığı işlemler; kendileri actions.server.ts'te
import { actions } from "@/lib/action-client.ts";
import type * as server from "./actions.server.ts";

export type { ActionResult } from "./actions.server.ts";

export const {
  createClubAction,
  searchStudentsAction,
  suggestAliasAction,
  assignOfficerAction,
  endOfficerAction,
  updateClubAction,
  closeClubAction,
  reapplyClubSettingsAction,
  assignAdvisorAction,
  endAdvisorAction,
} = actions<typeof server>("kulupler");
