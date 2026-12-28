import { useLoaderData } from "react-router";
import { turnstileSiteKey } from "@/lib/auth/turnstile.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { AuthCard } from "../auth-card.tsx";
import { ForgotForm } from "./forgot-form.tsx";

export const meta = pageMeta("Şifremi unuttum");

export function loader() {
  return { siteKey: turnstileSiteKey() };
}

export default function ForgotPasswordPage() {
  const { siteKey } = useLoaderData<typeof loader>();

  return (
    <AuthCard title="Şifremi unuttum" description="Yönetici e-posta adresinizi girin, şifre sıfırlama bağlantısı gönderelim.">
      <ForgotForm turnstileSiteKey={siteKey} />
    </AuthCard>
  );
}
