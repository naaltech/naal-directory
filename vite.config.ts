import { reactRouter } from "@react-router/dev/vite";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { loadEnv } from "./scripts/env.ts";

// Vite .env'i process.env'e koymaz; geliştirme sunucusundaki sunucu kodu buradan okur
loadEnv();

const root = fileURLToPath(new URL(".", import.meta.url));

/** Veritabanı, şifre ve Google kodu tarayıcı paketine girerse derleme durur. */
function serverOnly(): Plugin {
  const banned = /^(node:|better-sqlite3$|nodemailer$|pdfjs-dist)|\/lib\/(db|secret-box|mailer|request)\.ts$|\/lib\/(auth\/(?!cookie)|google\/)/;
  return {
    name: "server-only",
    enforce: "pre",
    applyToEnvironment: (env) => env.name === "client",
    resolveId(id, importer) {
      // Yalnızca bizim kodumuz: paketlerin içindeki node: içe aktarmaları Vite'ın işi
      if (importer && !importer.includes("node_modules") && banned.test(id)) {
        this.error(`Sunucu kodu tarayıcı paketine giriyor: ${id} (${importer})`);
      }
    },
  };
}

export default defineConfig({
  plugins: [serverOnly(), reactRouter()],
  resolve: {
    alias: [
      { find: /^@\//, replacement: root },
      // Carbon'un SCSS'i fontları webpack yazımıyla ister: url(~@ibm/plex/...)
      { find: /^~/, replacement: "" },
    ],
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Carbon'un kendi SCSS'indeki kullanım dışı uyarılarını gizle
        quietDeps: true,
        silenceDeprecations: ["import", "global-builtin", "if-function"],
      },
    },
  },
  // Önceden paketlenmezse ilk açılışta geliştirme sayfası yarıda yeniden yüklenir
  optimizeDeps: { include: ["@carbon/react", "@carbon/icons-react"] },
  server: { port: 3000 },
});
