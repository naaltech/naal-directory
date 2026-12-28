import { useLoaderData, type LoaderFunctionArgs } from "react-router";
import { InlineNotification } from "@carbon/react";
import { findToken } from "@/lib/auth/tokens.ts";
import { getDb } from "@/lib/db.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { searchParams } from "@/lib/request.ts";
import { AuthCard } from "../auth-card.tsx";
import { NewPasswordForm } from "./new-password-form.tsx";

// Bağlantıdaki anahtar başka siteye gitmesin
export const meta = pageMeta("Yeni şifre", { noReferrer: true });

export function loader({ request }: LoaderFunctionArgs) {
  const { t } = searchParams(request);
  return { token: t && findToken(getDb(), t, "password_reset") ? t : null };
}

export default function NewPasswordPage() {
  const { token } = useLoaderData<typeof loader>();

  return (
    <AuthCard title="Yeni şifre" description="Hesabınız için yeni bir şifre belirleyin. Açık oturumlarınız kapanır.">
      {token ? (
        <NewPasswordForm token={token} />
      ) : (
        <InlineNotification
          kind="error"
          title="Bağlantı geçersiz"
          subtitle="Bağlantının süresi dolmuş ya da kullanılmış. Şifremi unuttum sayfasından yenisini isteyin."
          hideCloseButton
          lowContrast
        />
      )}
    </AuthCard>
  );
}
