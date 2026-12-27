// Öğrenci ve öğretmen listesini NAAL Portal'a gönderir (scripts/worker.ts her dakika çağırır).
//
// Bağlantı tek yönlüdür: portal bu tarafa hiç bağlanmaz. Her seferinde listenin tamamı gider; portal farkı kendisi
// bulur, kesinti olursa bir sonraki gönderim düzeltir. Liste değişmediyse yalnızca 15 dakikada bir yinelenir.
//
// İmza ML-DSA-65'tir (FIPS 204, kuantum sonrası). Özel anahtar yalnızca bu sunucuda durur (npm run portal:key).
// Öğretmenin görevi portaldaki idare rolünü belirler; değiştirme yetkisi süper yöneticidedir (lib/teachers.ts).
// Şifre, cinsiyet, telefon, kişisel e-posta ve TC özeti gönderilmez.

import { createHash, createPrivateKey, sign, type KeyObject } from "node:crypto";
import { readFileSync } from "node:fs";
import type { DB } from "../db.ts";
import { readSetting, writeSetting } from "../settings.ts";

export const PORTAL_REPORT_KEY = "portal.sync";
export const SIGNATURE_CONTEXT = "naal-dizin-esitleme-v1\n";
export const PORTAL_KEY_TYPE = "ml-dsa-65";
const RESEND_MS = 15 * 60_000;

export interface PortalTarget {
  url: string;
  key: KeyObject;
}

export interface PortalReport {
  at: number;
  /** Son başarılı gönderim */
  sentAt?: number;
  seq: number;
  digest?: string;
  /** Portalın sonucu: yazildi, deneme (portalda yazma kapalı) ya da onay (toplu ayrılma onay bekliyor) */
  state?: "yazildi" | "deneme" | "onay";
  conflicts?: number;
  /** Portalda onay bekleyen görev değişikliği */
  duties?: number;
  error?: string;
}

export function portalFromEnv(): PortalTarget | null {
  const url = process.env.PORTAL_SYNC_URL?.replace(/\/+$/, "");
  const file = process.env.PORTAL_SYNC_KEY_FILE;
  if (!url || !file) return null;
  const { protocol, hostname } = new URL(url);
  if (protocol !== "https:" && hostname !== "127.0.0.1") throw new Error("PORTAL_SYNC_URL https olmalı.");
  const key = createPrivateKey(readFileSync(file));
  if ((key.asymmetricKeyType as string) !== PORTAL_KEY_TYPE) throw new Error(`PORTAL_SYNC_KEY_FILE ${PORTAL_KEY_TYPE} anahtarı olmalı.`);
  return { url, key };
}

/** Okulda olan herkes. Ayrılan ya da askıdaki kişi listede olmadığı için portalda da kapanır. */
export function portalRoster(db: DB) {
  const statuses = "('PENDING', 'ACTIVE', 'ERROR')";
  const students = db
    .prepare(
      `SELECT s.id, s.school_no, s.first_name AS ad, s.last_name AS soyad, c.grade AS sinif, c.section AS sube,
              lower(s.email) AS eposta, s.google_user_id AS googleId
       FROM students s LEFT JOIN class_sections c ON c.id = s.class_id
       WHERE s.exit_reason IS NULL AND s.status IN ${statuses} ORDER BY s.id`,
    )
    .all() as { id: number; school_no: string; ad: string; soyad: string; sinif: number | null; sube: string | null; eposta: string; googleId: string | null }[];
  const teachers = db
    .prepare(
      `SELECT id, first_name AS ad, last_name AS soyad, lower(email) AS eposta, google_user_id AS googleId, nullif(trim(branch), '') AS brans,
              CASE duty WHEN 'PRINCIPAL' THEN 'mudur' WHEN 'VICE_PRINCIPAL' THEN 'mudur_yardimcisi' ELSE 'ogretmen' END AS gorev
       FROM teachers WHERE left_at IS NULL AND status IN ${statuses} ORDER BY id`,
    )
    .all() as { id: number; ad: string; soyad: string; eposta: string; googleId: string | null; brans: string | null; gorev: string }[];
  return {
    ogrenciler: students.map(({ school_no, ...s }) => ({ ...s, numara: /^[1-9]\d{0,5}$/.test(school_no) ? Number(school_no) : null })),
    ogretmenler: teachers,
  };
}

export function signRoster(roster: ReturnType<typeof portalRoster>, key: KeyObject, seq: number, now: number): string {
  const yuk = JSON.stringify({ zaman: now, sira: seq, ...roster });
  return JSON.stringify({ yuk, imza: sign(null, Buffer.from(SIGNATURE_CONTEXT + yuk, "utf8"), key).toString("base64") });
}

export async function syncPortal(db: DB, target: PortalTarget, now = Date.now(), fetcher: typeof fetch = fetch): Promise<PortalReport | null> {
  const last = readSetting<PortalReport>(db, PORTAL_REPORT_KEY);
  const roster = portalRoster(db);
  const digest = createHash("sha256").update(JSON.stringify(roster)).digest("hex");
  if (last && !last.error && last.digest === digest && now - (last.sentAt ?? 0) < RESEND_MS) return null;

  // Sıra her istekte artar; saat geri alınsa da portal yeni listeyi eskisinden ayırır
  const report: PortalReport = { at: now, sentAt: last?.sentAt, seq: Math.max(now, (last?.seq ?? 0) + 1) };
  try {
    if (!roster.ogrenciler.length || !roster.ogretmenler.length) throw new Error("Öğrenci ya da öğretmen listesi boş, gönderilmedi.");
    const res = await fetcher(`${target.url}/api/esitleme/kisiler`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: signRoster(roster, target.key, report.seq, now),
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
    });
    const body = (await res.json().catch(() => ({}))) as { durum?: PortalReport["state"]; celiski?: number; gorevBekleyen?: number; error?: string };
    if (!res.ok || !body.durum) throw new Error(`HTTP ${res.status} ${String(body.error ?? "").slice(0, 200)}`.trim());
    Object.assign(report, { sentAt: now, digest, state: body.durum, conflicts: body.celiski ?? 0, duties: body.gorevBekleyen ?? 0 });
  } catch (e) {
    report.error = (e as Error).message;
    console.error(`Portal eşitlemesi: ${report.error}`);
  }
  writeSetting(db, PORTAL_REPORT_KEY, report);
  return report;
}

export const portalReport = (db: DB) => readSetting<PortalReport>(db, PORTAL_REPORT_KEY);
