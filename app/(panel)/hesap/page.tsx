import { useLoaderData } from "react-router";
import { PageHeader } from "@/components/page-header.tsx";
import { ADMIN_EMAIL_DOMAINS } from "@/lib/auth/account.ts";
import { ROLE_LABELS } from "@/lib/auth/admins.ts";
import { requireUser } from "@/lib/auth/server.ts";
import { recoveryCodesLeft } from "@/lib/auth/two-factor.ts";
import { getDb } from "@/lib/db.ts";
import { formatDateTime } from "@/lib/format.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { EmailForm, PasswordForm, TwoFactorSection } from "./account-forms.tsx";

export const meta = pageMeta("Hesabım");

export function loader() {
  const me = requireUser();
  return {
    name: me.name,
    email: me.email,
    role: ROLE_LABELS[me.role],
    lastLogin: me.last_login_at,
    totpSince: me.totp_enabled_at,
    codesLeft: recoveryCodesLeft(getDb(), me.id),
    domains: ADMIN_EMAIL_DOMAINS,
  };
}

export default function AccountPage() {
  const me = useLoaderData<typeof loader>();
  const twoFactor = Boolean(me.totpSince);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Hesabım" description={`${me.name} · ${me.role} · Son giriş: ${formatDateTime(me.lastLogin)}`} />
      <div className="flex flex-col gap-8">
        <EmailForm current={me.email} domains={me.domains} twoFactor={twoFactor} />
        <PasswordForm twoFactor={twoFactor} />
        <TwoFactorSection enabled={twoFactor} since={formatDateTime(me.totpSince)} codesLeft={me.codesLeft} />
      </div>
    </div>
  );
}
