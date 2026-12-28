// Panel işlemlerinin sunucu ucu. Yalnızca kayıtlı modüllerin ...Action adlı fonksiyonları çağrılabilir.
// Her işlem yetkisini ayrıca requireUser() ile denetler; buradaki denetimler gövde okunmadan önceki ilk elemedir.

import type { ActionReply } from "./action-client.ts";
import { shouldRevalidate } from "./request.ts";

type Action = (...args: never[]) => unknown;
export type ActionModules = Record<string, { actions: object; public?: boolean }>;

/** Okul listesi PDF'i 20 MB'a kadar; form ek yükü için pay */
const MAX_BODY = 25 * 1024 * 1024;

const reject = (status: number) => new Response(null, { status });
const reply = (body: ActionReply) => Response.json(body, { headers: { "Cache-Control": "no-store" } });

/** Tarayıcı POST'ta Origin gönderir; başka siteden gelen istek (CSRF) reddedilir */
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  return Boolean(origin && host && URL.canParse(origin) && new URL(origin).host === host);
}

function findAction(modules: ActionModules, module: string, name: string): Action | undefined {
  if (!Object.hasOwn(modules, module) || !name.endsWith("Action")) return undefined;
  const { actions } = modules[module];
  const fn = Object.hasOwn(actions, name) ? (actions as Record<string, unknown>)[name] : undefined;
  return typeof fn === "function" ? (fn as Action) : undefined;
}

export async function handleAction(
  request: Request,
  { module = "", name = "" }: { module?: string; name?: string },
  modules: ActionModules,
  isSignedIn: () => boolean,
): Promise<Response> {
  if (request.method !== "POST") return reject(405);
  if (!sameOrigin(request)) return reject(403);
  const fn = findAction(modules, module, name);
  if (!fn) return reject(404);
  if (!modules[module].public && !isSignedIn()) return reply({ redirect: "/login" });

  const length = request.headers.get("content-length");
  if (!length) return reject(411);
  if (Number(length) > MAX_BODY) return reject(413);

  let args: unknown[];
  try {
    if (request.headers.get("content-type")?.startsWith("multipart/form-data")) {
      args = [{}, await request.formData()];
    } else {
      const body: unknown = await request.json();
      if (!Array.isArray(body)) return reject(400);
      args = body;
    }
  } catch {
    return reject(400);
  }

  try {
    const result = await fn(...(args as never[]));
    return reply({ result, revalidate: shouldRevalidate() });
  } catch (e) {
    const to = e instanceof Response && e.headers.get("Location");
    if (to) return reply({ redirect: to });
    throw e;
  }
}
