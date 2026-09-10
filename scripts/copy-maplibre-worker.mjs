/**
 * maplibre-gl 6 은 워커 스크립트를 번들 옆 경로(import.meta.url 기준)에서 찾는다.
 * Next/Turbopack 번들에서는 그 경로가 만들어지지 않아 워커가 뜨지 않고 타일이 영영
 * 로드되지 않으므로, 워커와 워커가 import 하는 shared 청크를 public/ 에 복사해 두고
 * HeroMap 에서 setWorkerUrl("/vendor/maplibre/maplibre-gl-worker.mjs") 로 지정한다.
 *
 * maplibre-gl 버전을 올리면 이 스크립트가 predev/prebuild 에서 자동으로 다시 복사한다.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "node_modules", "maplibre-gl", "dist");
const dest = join(root, "public", "vendor", "maplibre");
mkdirSync(dest, { recursive: true });
for (const f of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) copyFileSync(join(src, f), join(dest, f));
const { version } = JSON.parse(readFileSync(join(root, "node_modules", "maplibre-gl", "package.json"), "utf8"));
writeFileSync(join(dest, "VERSION"), version + "\n");
console.log(`maplibre-gl worker ${version} → public/vendor/maplibre`);
