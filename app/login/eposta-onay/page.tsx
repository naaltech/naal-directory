import { useLoaderData, type LoaderFunctionArgs } from "react-router";
import { InlineNotification } from "@carbon/react";
import { findAdminById } from "@/lib/auth/admins.ts";
import { findToken } from "@/lib/auth/tokens.ts";
import { getDb } from "@/lib/db.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { searchParams } from "@/lib/request.ts";
import { AuthCard } from "../auth-card.tsx";
import { ConfirmEmailForm } from "./confirm-email-form.tsx";

// Bağlantıdaki anahtar başka siteye gitmesin
export const meta = pageMeta("E-posta onayı", { noReferrer: true });

export function loader({ request }: LoaderFunctionArgs) {
  const { t } = searchParams(request);
  const db = getDb();
  const token = findToken(db, t, "email_change");
  const user = token && findAdminById(db, token.user_id);
  return { change: t && user && token.new_email ? { token: t, from: user.email, to: token.new_email } : null };
}

export default function ConfirmEmailPage() {
  const { change } = useLoaderData<typeof loader>();

  return (
    <AuthCard title="E-posta onayı" description="Yönetici hesabınızın adresi değişecek.">
      {change ? (
        <ConfirmEmailForm {...change} />
      ) : (
        <InlineNotification
          kind="error"
          title="Bağlantı geçersiz"
          subtitle="Bağlantının süresi dolmuş ya da kullanılmış. Hesap sayfasından yeniden isteyin."
          hideCloseButton
          lowContrast
        />
      )}
    </AuthCard>
  );
}
