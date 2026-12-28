// Panel tarafı: çerezden oturum okuma, sayfa koruması, giriş/çıkış işlemleri.
import { redirect } from "react-router";
import { getDb } from "../db.ts";
import { deleteCookie, getCookie, requestHeaders, setCookie } from "../request.ts";
import type { AdminUser, Role } from "./admins.ts";
import { createSession, deleteSession, getSessionUser, SESSION_COOKIE } from "./sessions.ts";

const RANK: Record<Role, number> = { VIEWER: 0, ADMIN: 1, SUPER_ADMIN: 2 };

export function getCurrentUser(): AdminUser | null {
  return getSessionUser(getDb(), getCookie(SESSION_COOKIE));
}

/** Giriş yapılmamışsa /login'e, rol yetmiyorsa ana sayfaya yönlendirir. */
export function requireUser(minRole: Role = "VIEWER"): AdminUser {
  const user = getCurrentUser();
  if (!user) throw redirect("/login");
  if (RANK[user.role] < RANK[minRole]) throw redirect("/?yetki=yok");
  return user;
}

/** İstemci IP'si (proxy başlıklarından) */
export function clientIp(): string | undefined {
  const h = requestHeaders();
  return h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? h.get("x-real-ip") ?? undefined;
}

export function startSession(userId: number) {
  const { token, expires } = createSession(getDb(), userId, {
    ip: clientIp(),
    userAgent: requestHeaders().get("user-agent") ?? undefined,
  });
  setCookie(SESSION_COOKIE, token, { maxAge: (expires.getTime() - Date.now()) / 1000 });
}

/** Bu cihazın çerezi: kendi hesabını değiştiren yöneticinin oturumu kapanmasın */
export function currentSessionToken(): string | undefined {
  return getCookie(SESSION_COOKIE);
}

export function endSession() {
  deleteSession(getDb(), getCookie(SESSION_COOKIE));
  deleteCookie(SESSION_COOKIE);
}
