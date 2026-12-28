// Tarayıcının çağırdığı işlemler; kendileri actions.server.ts'te
import { actions } from "@/lib/action-client.ts";
import type * as server from "./actions.server.ts";

export type { LoginState, AccountLinkState } from "./actions.server.ts";

export const {
  loginAction,
  twoFactorAction,
  forgotPasswordAction,
  newPasswordAction,
  confirmEmailAction,
} = actions<typeof server>("login");
