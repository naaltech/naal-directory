import assert from "node:assert/strict";
import { generateKeyPairSync, verify } from "node:crypto";
import { test } from "node:test";
import { healthChecks } from "../lib/alerts.ts";
import type { DB } from "../lib/db.ts";
import { portalReport, portalRoster, SIGNATURE_CONTEXT, syncPortal } from "../lib/portal/sync.ts";
import { addClass, addStudent, testDb, yearId } from "./helpers.ts";

const { publicKey, privateKey } = generateKeyPairSync("ml-dsa-65");
const target = { url: "https://portal.example", key: privateKey };

function addTeacher(db: DB, email: string, leftAt: string | null = null) {
  db.prepare(
    `INSERT INTO teachers (first_name, last_name, branch, phone, personal_email, domain_id, email, status, left_at)
     VALUES ('Ada', 'Hoca', '', '555', 'ada@example.org', (SELECT id FROM domains WHERE kind = 'TEACHER'), ?, 'ACTIVE', ?)`,
  ).run(email, leftAt);
}

function schoolDb() {
  const db = testDb();
  const classId = addClass(db, yearId(db, "2026-2027"), 9, "A");
  const id = addStudent(db, { schoolNo: "57", classId, password: "gizli" });
  addTeacher(db, "ada.hoca@nevzatayazal.k12.tr");
  return { db, id };
}

function fakePortal(reply: () => Response = () => Response.json({ durum: "yazildi", celiski: 0 })) {
  const sent: { url: string; yuk: string; imza: string }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    sent.push({ url, ...JSON.parse(init.body as string) });
    return reply();
  }) as unknown as typeof fetch;
  return { sent, fetcher };
}

const check = (db: DB, now: number) => healthChecks(db, now).find((c) => c.key === "portal");

test("Listede yalnızca okulda olanlar ve gereken alanlar var", () => {
  const { db, id } = schoolDb();
  addStudent(db, { exitReason: "GRADUATED" });
  addStudent(db, { status: "SUSPENDED" });
  addTeacher(db, "eski@nevzatayazal.k12.tr", "2026-01-01 00:00:00");
  const noClass = addStudent(db, { schoolNo: "A-1" });
  const roster = portalRoster(db);
  assert.deepEqual(roster.ogrenciler.map((s) => [s.id, s.numara, s.sinif, s.sube]), [[id, 57, 9, "A"], [noClass, null, null, null]]);
  assert.deepEqual(Object.keys(roster.ogrenciler[0]).sort(), ["ad", "eposta", "googleId", "id", "numara", "sinif", "soyad", "sube"]);
  assert.equal(roster.ogretmenler.length, 1);
  assert.deepEqual(Object.keys(roster.ogretmenler[0]).sort(), ["ad", "brans", "eposta", "googleId", "id", "soyad"]);
  assert.equal(roster.ogretmenler[0].brans, null);
});

test("İstek imzalı gider; değişmeyen liste 15 dakikada bir, değişen hemen gönderilir", async () => {
  const { db } = schoolDb();
  const { sent, fetcher } = fakePortal();
  const now = Date.now();
  await syncPortal(db, target, now, fetcher);
  assert.equal(sent[0].url, "https://portal.example/api/esitleme/kisiler");
  assert.ok(verify(null, Buffer.from(SIGNATURE_CONTEXT + sent[0].yuk), publicKey, Buffer.from(sent[0].imza, "base64")));
  assert.equal(await syncPortal(db, target, now + 60_000, fetcher), null);
  addStudent(db);
  await syncPortal(db, target, now + 120_000, fetcher);
  await syncPortal(db, target, now + 120_000 + 15 * 60_000, fetcher);
  assert.equal(sent.length, 3);
  // Saat geri gitse de sıra artar
  addStudent(db);
  await syncPortal(db, target, now - 3_600_000, fetcher);
  const seqs = sent.map((s) => JSON.parse(s.yuk).sira as number);
  assert.deepEqual(seqs, [...new Set(seqs)].sort((a, b) => a - b));
});

test("Boş liste gönderilmez, hata bir sonraki turda yeniden denenir", async () => {
  const empty = fakePortal();
  const blank = testDb();
  await syncPortal(blank, target, Date.now(), empty.fetcher);
  assert.equal(empty.sent.length, 0);
  assert.match(portalReport(blank)?.error ?? "", /boş/);

  const { db } = schoolDb();
  const now = Date.now();
  const down = fakePortal(() => Response.json({ error: "İmza geçersiz" }, { status: 401 }));
  await syncPortal(db, target, now, down.fetcher);
  assert.match(portalReport(db)?.error ?? "", /401 İmza geçersiz/);
  assert.equal(check(db, now)?.level, "fail");
  const up = fakePortal();
  await syncPortal(db, target, now + 60_000, up.fetcher);
  assert.equal(up.sent.length, 1);
  assert.equal(check(db, now + 60_000)?.level, "ok");
  assert.equal(check(db, now + 2 * 3_600_000)?.level, "warn");
});

test("Onay bekleyen liste ve çakışmalar sağlık panelinde görünür", async () => {
  const { db } = schoolDb();
  const now = Date.now();
  assert.equal(check(db, now), undefined);
  await syncPortal(db, target, now, fakePortal(() => Response.json({ durum: "onay", celiski: 0 })).fetcher);
  assert.equal(check(db, now)?.level, "fail");
  addStudent(db);
  await syncPortal(db, target, now, fakePortal(() => Response.json({ durum: "yazildi", celiski: 2 })).fetcher);
  assert.match(check(db, now)?.message ?? "", /2 kişi/);
});
