const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const output = process.env.BUILD_PATH || "build";
const release = process.env.REACT_APP_RELEASE;

if (release) {
  writeFileSync(
    join(output, "version.json"),
    JSON.stringify({ release }) + "\n",
  );
}

// Generate a new worker whenever the bundled static files change.
const { createHash } = require("node:crypto");
const manifest = JSON.parse(
  readFileSync(join(output, "asset-manifest.json"), "utf8"),
);
const publicAssets = Object.values(manifest.files).filter(
  (path) => path.startsWith("/static/") && !path.endsWith(".map"),
);
const entrypoints = manifest.entrypoints
  .map((path) => "/" + path.replace(/^\//, ""))
  .filter((path) => publicAssets.includes(path));
const buildId = createHash("sha256")
  .update(JSON.stringify(publicAssets))
  .digest("hex")
  .slice(0, 16);
const worker = readFileSync(join(__dirname, "service-worker.js"), "utf8");
writeFileSync(
  join(output, "service-worker.js"),
  `const {buildId, publicAssets, entrypoints} = ${JSON.stringify({ buildId, publicAssets, entrypoints })};\n${worker}`,
);
