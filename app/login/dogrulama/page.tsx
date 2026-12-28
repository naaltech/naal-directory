import { redirect, useLoaderData, type LoaderFunctionArgs } from "react-router";
import { TWO_FACTOR_COOKIE } from "@/lib/auth/cookie.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { getCookie, searchParams } from "@/lib/request.ts";
import { AuthCard } from "../auth-card.tsx";
import { TwoFactorForm } from "./two-factor-form.tsx";

export const meta = pageMeta("Doğrulama kodu");

export function loader({ request }: LoaderFunctionArgs) {
  if (!getCookie(TWO_FACTOR_COOKIE)) throw redirect("/login");
  return { next: searchParams(request).next };
}

export default function TwoFactorPage() {
  const { next } = useLoaderData<typeof loader>();

  return (
    <AuthCard title="Doğrulama kodu" description="Doğrulama uygulamanızdaki 6 haneli kodu girin. Telefonunuz yanınızda değilse kurtarma kodlarınızdan birini kullanın.">
      <TwoFactorForm next={next} />
    </AuthCard>
  );
}
