// Builds public/data/land-dots.json: an evenly spaced dot grid over land,
// from Natural Earth 110m (public domain, via world-atlas). Run once:
//   node scripts/build-land-dots.mjs
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const topo = JSON.parse(await readFile(require.resolve("world-atlas/land-110m.json"), "utf8"));
const land = feature(topo, topo.objects.land);

const STEP = 1.5; // degrees between rows; columns widen toward the equator
const out = [];
for (let lat = -58; lat <= 82; lat += STEP) {
  const lonStep = STEP / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
  for (let lon = -180; lon < 180; lon += lonStep) {
    if (geoContains(land, [lon, lat])) out.push(+lat.toFixed(1), +lon.toFixed(1));
  }
}

await mkdir(new URL("../public/data/", import.meta.url), { recursive: true });
await writeFile(new URL("../public/data/land-dots.json", import.meta.url), JSON.stringify(out));
console.log(`${out.length / 2} land dots`);
