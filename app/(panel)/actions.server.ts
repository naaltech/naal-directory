import { redirect } from "react-router";
import { endSession } from "@/lib/auth/server.ts";

export async function logoutAction() {
  endSession();
  throw redirect("/login");
}
