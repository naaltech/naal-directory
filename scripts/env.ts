// Panel sunucusu, vite ve CLI betikleri için .env yükleyici.
import { existsSync } from "node:fs";

export function loadEnv(file = ".env") {
  if (existsSync(file)) process.loadEnvFile(file);
}
