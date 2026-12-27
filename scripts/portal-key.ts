// Portal eşitlemesinin imza anahtarını üretir: npm run portal:key [dosya]
// Özel anahtar dosyaya yazılır (var olanın üzerine yazmaz), açık anahtar ekrana basılır.

import { createPrivateKey, createPublicKey, generateKeyPairSync, type KeyObject } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { loadEnv } from "./env.ts";
import { PORTAL_KEY_TYPE } from "../lib/portal/sync.ts";

loadEnv();
const file = process.argv[2] ?? (process.env.PORTAL_SYNC_KEY_FILE || "./secrets/portal-sync.pem");

let key: KeyObject;
if (existsSync(file)) {
  console.error(`${file} zaten var, değiştirilmedi.`);
  key = createPrivateKey(readFileSync(file));
} else {
  key = generateKeyPairSync(PORTAL_KEY_TYPE).privateKey;
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  writeFileSync(file, key.export({ type: "pkcs8", format: "pem" }), { mode: 0o600, flag: "wx" });
  console.error(`Özel anahtar: ${file}`);
}
console.error("Portalın portal.env dosyasına:");
console.log(`DIZIN_ACIK_ANAHTAR=${createPublicKey(key).export({ type: "spki", format: "der" }).toString("base64")}`);
