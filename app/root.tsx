import { useEffect } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  redirect,
  Scripts,
  ScrollRestoration,
  useRevalidator,
  type MiddlewareFunction,
} from "react-router";
import { setRevalidate } from "@/lib/action-client.ts";
import { SESSION_COOKIE } from "@/lib/auth/cookie.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { getCookie, withRequest } from "@/lib/request.ts";
import "./carbon.scss";
import "./globals.css";

export const meta = pageMeta();

// Giriş istemeyen adresler. İşlem adresi (/api/action) oturumu kendisi denetler.
const PUBLIC = /^\/(login|healthz|favicon\.ico|api\/action)(\/|$)/;

export const middleware: MiddlewareFunction<Response>[] = [
  ({ request }, next) =>
    withRequest(request, async () => {
      // Oturum çerezi olmayan istekler giriş sayfasına gider. Çerezin geçerliliğine (süre, pasif hesap)
      // sayfalar requireUser() ile bakar.
      const { pathname } = new URL(request.url);
      if (!PUBLIC.test(pathname) && !getCookie(SESSION_COOKIE)) {
        throw redirect(pathname === "/" ? "/login" : `/login?next=${encodeURIComponent(pathname)}`);
      }
      return next();
    }),
];

// Middleware'in istemci geçişlerinde de çalışması için kökte bir loader bulunmalı
export function loader() {
  return null;
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  const { revalidate } = useRevalidator();
  useEffect(() => setRevalidate(revalidate), [revalidate]);
  return <Outlet />;
}

export function ErrorBoundary({ error }: { error: unknown }) {
  const missing = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="flex min-h-screen items-center justify-center bg-layer p-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-3xl font-normal">{missing ? "Sayfa bulunamadı" : "Bir sorun oluştu"}</h1>
        <p className="mb-8 text-sm text-secondary">
          {missing ? "Adres yanlış ya da kayıt silinmiş olabilir." : "İşlem tamamlanamadı. Sayfayı yenileyip tekrar deneyin."}
        </p>
        <a href="/" className="text-sm text-interactive">
          Ana sayfaya dön
        </a>
      </div>
    </main>
  );
}
