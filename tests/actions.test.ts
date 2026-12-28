import assert from "node:assert/strict";
import { test } from "node:test";
import { redirect } from "react-router";
import { handleAction, type ActionModules } from "../lib/action-handler.ts";
import { deleteCookie, getCookie, revalidate, setCookie, withRequest } from "../lib/request.ts";

const HOST = "panel.test";
const calls: unknown[][] = [];
const modules: ActionModules = {
  login: { public: true, actions: { enterAction: async () => "girdi" } },
  panel: {
    actions: {
      saveAction: async (...args: unknown[]) => (calls.push(args), revalidate(), { ok: true }),
      uploadAction: async (_prev: unknown, form: FormData) => (form.get("file") as File).size,
      leaveAction: async () => {
        throw redirect("/login");
      },
      brokenAction: async () => {
        throw new Error("bozuk");
      },
      helper: async () => "dışarıdan çağrılamaz",
    },
  },
};

function send(path: string, { body = "[]", signedIn = true, headers = {}, method = "POST" }: {
  body?: string | FormData; signedIn?: boolean; headers?: Record<string, string | undefined>; method?: string;
} = {}) {
  const [module, name] = path.split("/");
  const all = { host: HOST, origin: `https://${HOST}`, "content-length": "10", ...headers };
  const request = new Request(`http://${HOST}/api/action/${path}`, {
    method,
    body: method === "POST" ? body : undefined,
    headers: Object.entries(all).filter((h): h is [string, string] => h[1] !== undefined),
  });
  return withRequest(request, () => handleAction(request, { module, name }, modules, () => signedIn));
}

test("işlem: argümanlar ve sonuç taşınır, yenileme bildirilir", async () => {
  const res = await send("panel/saveAction", { body: JSON.stringify([5, { ad: "Şule" }]) });
  assert.deepEqual(await res.json(), { result: { ok: true }, revalidate: true });
  assert.deepEqual(calls.at(-1), [5, { ad: "Şule" }]);
  assert.equal(res.headers.get("cache-control"), "no-store");
});

test("işlem: başka siteden ya da Origin'siz istek reddedilir", async () => {
  for (const origin of ["https://kotu.test", "null", "bozuk", undefined]) {
    assert.equal((await send("panel/saveAction", { headers: { origin } })).status, 403, String(origin));
  }
});

test("işlem: oturum yoksa yalnızca giriş işlemleri çalışır", async () => {
  const before = calls.length;
  assert.deepEqual(await (await send("panel/saveAction", { signedIn: false })).json(), { redirect: "/login" });
  assert.equal(calls.length, before);
  assert.equal((await (await send("login/enterAction", { signedIn: false })).json()).result, "girdi");
});

test("işlem: kayıtlı olmayan ad çağrılamaz", async () => {
  for (const path of ["panel/helper", "panel/yokAction", "panel/toString", "__proto__/saveAction", "constructor/nameAction"]) {
    assert.equal((await send(path)).status, 404, path);
  }
  assert.equal((await send("panel/saveAction", { method: "GET" })).status, 405);
});

test("işlem: gövde sınırı ve bozuk gövde", async () => {
  assert.equal((await send("panel/saveAction", { headers: { "content-length": String(26 * 1024 * 1024) } })).status, 413);
  assert.equal((await send("panel/saveAction", { headers: { "content-length": undefined } })).status, 411);
  assert.equal((await send("panel/saveAction", { body: "{" })).status, 400);
  assert.equal((await send("panel/saveAction", { body: '{"length":1}' })).status, 400);
});

test("işlem: dosya form olarak gelir, yönlendirme adrese çevrilir, hata gizlenmez", async () => {
  const form = new FormData();
  form.set("file", new File(["12345"], "liste.pdf"));
  assert.equal((await (await send("panel/uploadAction", { body: form })).json()).result, 5);
  assert.deepEqual(await (await send("panel/leaveAction")).json(), { redirect: "/login" });
  await assert.rejects(send("panel/brokenAction"), /bozuk/);
});

test("çerez: okunur, yönlendirmede de yazılır, geçersiz değer reddedilir", async () => {
  const request = new Request("http://panel.test/", { headers: { cookie: "a=1; k12_session=abc-_9; bos=" } });
  const thrown = await withRequest(request, async () => {
    assert.equal(getCookie("k12_session"), "abc-_9");
    assert.equal(getCookie("bos"), undefined);
    assert.equal(getCookie("session"), undefined);
    assert.throws(() => setCookie("x", "a; Path=/", { maxAge: 1 }));
    setCookie("k12_session", "yeni", { maxAge: 60 });
    deleteCookie("k12_two_factor");
    throw redirect("/");
  }).catch((e: unknown) => e);
  assert.ok(thrown instanceof Response);
  assert.deepEqual(thrown.headers.getSetCookie(), [
    "k12_session=yeni; Path=/; Max-Age=60; HttpOnly; SameSite=Lax",
    "k12_two_factor=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax",
  ]);
});
