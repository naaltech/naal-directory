import { Outlet, useLoaderData } from "react-router";
import { PanelShell } from "@/components/panel-shell.tsx";
import { ROLE_LABELS } from "@/lib/auth/admins.ts";
import { requireUser } from "@/lib/auth/server.ts";

export function loader() {
  const user = requireUser();
  return {
    name: user.name,
    email: user.email,
    roleLabel: ROLE_LABELS[user.role],
    canManageAdmins: user.role !== "VIEWER",
  };
}

export default function PanelLayout() {
  return (
    <PanelShell user={useLoaderData<typeof loader>()}>
      <Outlet />
    </PanelShell>
  );
}
