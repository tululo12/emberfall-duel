// Emberfall Duel — program serah-terima entry.
// Menyalin game statis + screenshot ke direktori output yang disediakan
// grader, lalu menulis dossier.json yang dibaca juri memakai pustaka kit
// yang ter-vendor di sebelah berkas ini.
//
// Akar entry selalu diturunkan dari lokasi berkas ini sendiri, bukan dari
// direktori kerja proses: grader menjalankan program ini dari cwd mana pun
// dengan salinan repo read-only.

import { chmodSync, cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const entryRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Direktori output itu sendiri milik grader (mount /output): jangan pernah
// di-chmod, dihapus, atau diubah metadatanya — chmod pada root output gagal
// EPERM karena pemiliknya user lain, dan itu yang membuat run v1 exit 1.
// Yang boleh disentuh hanya isi yang kita tulis sendiri di dalamnya.
mkdirSync(outputDir, { recursive: true });
cpSync(join(entryRoot, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(entryRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);

// Kolektor membaca output sebagai user lain, jadi setiap berkas dan
// subdirektori yang kita hasilkan dibuat terbaca umum. Kegagalan chmod pada
// satu entri tidak boleh menggagalkan seluruh run: lewati saja entri itu,
// karena isi output sudah lengkap sebelum langkah kosmetik ini.
function makeChildrenReadable(dir: string): void {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    try {
      if (statSync(path).isDirectory()) {
        chmodSync(path, 0o755);
        makeChildrenReadable(path);
      } else {
        chmodSync(path, 0o644);
      }
    } catch {
      // Entri ini tidak bisa di-chmod (mis. pemiliknya bukan kita); abaikan.
    }
  }
}
makeChildrenReadable(outputDir);

console.log("Emberfall Duel handed in: game, screenshots and dossier.json written to " + outputDir);
