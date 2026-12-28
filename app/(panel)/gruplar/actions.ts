// Tarayıcının çağırdığı işlemler; kendileri actions.server.ts'te
import { actions } from "@/lib/action-client.ts";
import type * as server from "./actions.server.ts";

export type { ActionResult } from "./actions.server.ts";

export const {
  createGroupAction,
  updateGroupAction,
  closeGroupAction,
  addGroupTeacherAction,
  removeGroupMemberAction,
  setGroupMemberRoleAction,
  addGroupAliasAction,
  removeGroupAliasAction,
} = actions<typeof server>("gruplar");
