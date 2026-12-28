// Tarayıcının çağırdığı işlemler; kendileri actions.server.ts'te
import { actions } from "@/lib/action-client.ts";
import type * as server from "./actions.server.ts";

export const {
  draftTeachersAction,
  createTeachersAction,
  updateTeacherAction,
  setTeacherDutyAction,
  markTeacherLeftAction,
  undoTeacherLeftAction,
  changeTeacherEmailAction,
  resetTeacherPasswordAction,
  revealTeacherPasswordAction,
} = actions<typeof server>("ogretmenler");
