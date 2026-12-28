// Sunucudaki işlemleri (actions.server.ts) tarayıcıdan çağırır: POST /api/action/<modül>/<ad>.
// Argümanlar JSON, tek FormData verilirse form olarak gider. Sunucu tarafı: lib/action-handler.ts

let revalidate: () => Promise<void> = async () => {};

/** Kök bileşen verir; işlemler sayfa verisini bununla yeniler */
export function setRevalidate(fn: () => Promise<void>) {
  revalidate = fn;
}

export interface ActionReply {
  result?: unknown;
  revalidate?: boolean;
  redirect?: string;
}

async function call(module: string, name: string, args: unknown[]): Promise<unknown> {
  // JSON undefined'ı null yapar; verilmeyen son argümanlar sunucuda da verilmemiş olsun
  while (args.length && args[args.length - 1] === undefined) args = args.slice(0, -1);
  const form = args.find((a) => a instanceof FormData);
  const res = await fetch(`/api/action/${module}/${name}`, {
    method: "POST",
    headers: form ? undefined : { "Content-Type": "application/json" },
    body: form ?? JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`İşlem başarısız (${res.status})`);
  const reply = (await res.json()) as ActionReply;
  if (reply.redirect) {
    // Tam sayfa geçişi: giriş ve çıkışta önceki oturumun verisi bellekte kalmaz
    window.location.assign(reply.redirect);
    return new Promise(() => {});
  }
  if (reply.revalidate) await revalidate();
  return reply.result;
}

type Actions<T> = { [K in keyof T as K extends `${string}Action` ? K : never]: T[K] };

/** `const { xAction } = actions<typeof import("./actions.server.ts")>("modül")` */
export function actions<T>(module: string): Actions<T> {
  return new Proxy({} as Actions<T>, {
    get: (_, name) => (...args: unknown[]) => call(module, String(name), args),
  });
}
