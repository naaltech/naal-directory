// Üretim sunucusu: derlenmiş paneli (build/) sunar. Sadece yerel adresi dinler; dışarıya Caddy açar.
// Hazır react-router-serve kullanılmaz: istek adreslerini günlüğe yazar, adreslerde şifre sıfırlama anahtarı
// ve öğrenci aramaları bulunur.

import { createRequestHandler } from "@react-router/express";
import express from "express";
import type { ServerBuild } from "react-router";
import { loadEnv } from "./scripts/env.ts";

// Boş bırakılsa da üretim sayılır: Secure çerez ve bot doğrulaması yanlışlıkla kapanmasın
process.env.NODE_ENV ||= "production";
loadEnv();

const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? 3000);
const entry = new URL("./build/server/index.js", import.meta.url).href;
const build = (await import(entry)) as ServerBuild;

const app = express();
app.disable("x-powered-by");
// Dosya adları içerik özetli; değişen dosya yeni adla gelir
app.use("/assets", express.static("build/client/assets", { immutable: true, maxAge: "1y", fallthrough: false }));
app.use(express.static("build/client", { index: false }));
app.use(createRequestHandler({ build, mode: process.env.NODE_ENV }));

app.listen(port, host, (error) => {
  if (error) throw error;
  console.log(`Panel hazır: http://${host}:${port}`);
});
