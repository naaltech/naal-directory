// O anki istek: çerez okuma/yazma ve sayfa yenileme işareti. Kök middleware her isteği withRequest ile sarar;
// böylece requireUser() gibi yardımcılara isteği elden ele geçirmek gerekmez.

import { AsyncLocalStorage } from "node:async_hooks";
import { data } from "react-router";

interface Store {
  request: Request;
  setCookies: string[];
  revalidate: boolean;
}

const storage = new AsyncLocalStorage<Store>();

function store(): Store {
  const s = storage.getStore();
  if (!s) throw new Error("İstek dışında çağrıldı");
  return s;
}

/** fn'i bu istekle çalıştırır, yazılan çerezleri yanıta ekler (yönlendirme fırlatılsa bile) */
export function withRequest(request: Request, fn: () => Promise<Response>): Promise<Response> {
  const s: Store = { request, setCookies: [], revalidate: false };
  return storage.run(s, async () => {
    let res: Response;
    try {
      res = await fn();
    } catch (e) {
      if (!(e instanceof Response)) throw e;
      s.setCookies.forEach((c) => e.headers.append("Set-Cookie", c));
      throw e;
    }
    s.setCookies.forEach((c) => res.headers.append("Set-Cookie", c));
    return res;
  });
}

export function requestHeaders(): Headers {
  return store().request.headers;
}

export function getCookie(name: string): string | undefined {
  for (const part of (requestHeaders().get("cookie") ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim() || undefined;
  }
  return undefined;
}

/** Değerler base64url anahtarlardır; kodlama gerekmez. HttpOnly, SameSite=Lax, üretimde Secure. */
export function setCookie(name: string, value: string, { path = "/", maxAge }: { path?: string; maxAge: number }) {
  if (!/^[\w-]*$/.test(value)) throw new Error("Geçersiz çerez değeri");
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  store().setCookies.push(`${name}=${value}; Path=${path}; Max-Age=${Math.floor(maxAge)}; HttpOnly; SameSite=Lax${secure}`);
}

export function deleteCookie(name: string, path = "/") {
  setCookie(name, "", { path, maxAge: 0 });
}

/** İşlem bitince açık sayfanın verisi yeniden okunsun */
export function revalidate() {
  store().revalidate = true;
}

export function shouldRevalidate(): boolean {
  return store().revalidate;
}

export function notFound(): never {
  throw data(null, { status: 404 });
}

/** Adresteki kayıt numarası; sayı değilse 404 */
export function idParam(value: string | undefined): number {
  const id = Number(value);
  return Number.isInteger(id) ? id : notFound();
}

/** Adresteki sorgu değerleri (tekrar edenin sonuncusu) */
export function searchParams(request: Request): Record<string, string | undefined> {
  return Object.fromEntries(new URL(request.url).searchParams);
}
