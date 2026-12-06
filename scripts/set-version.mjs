import { execSync } from "child_process";
import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const pkgPath = resolve(root, "package.json");
const versionFilePath = resolve(root, ".next-version");

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

/** Dernier tag `vX.Y.Z` accessible depuis HEAD (null si aucun, ou clone sans tags). */
function getLatestTag() {
  try {
    const tag = execSync("git describe --tags --abbrev=0", {
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    const version = tag.replace(/^v/, "");
    return SEMVER.test(version) ? version : null;
  } catch {
    return null;
  }
}

function getCurrentPkgVersion() {
  const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
  return pkg.version;
}

/** Compare deux versions `X.Y.Z` (négatif si a < b). Une version invalide passe derrière. */
function compareSemver(a, b) {
  const pa = SEMVER.exec(a ?? "");
  const pb = SEMVER.exec(b ?? "");
  if (!pa || !pb) return pa ? 1 : pb ? -1 : 0;
  for (let i = 1; i <= 3; i++) {
    const d = Number(pa[i]) - Number(pb[i]);
    if (d !== 0) return d;
  }
  return 0;
}

/**
 * Version affichée : NEXT_PUBLIC_APP_VERSION si définie, sinon la plus haute entre le dernier
 * tag accessible et package.json — jamais de régression.
 *
 * En Git Flow, le tag `vX.Y.Z` est posé sur le merge de master ; develop (et donc les branches
 * release/feature) ne re-merge que la branche de release et ne « voit » pas ce tag :
 * `git describe` y renvoie un tag plus ancien. package.json, mis à jour à chaque release,
 * fait alors foi. Sur master, le tag est accessible et l'emporte (ex. hotfix taggé sans bump).
 */
function resolveVersion() {
  const envVersion = process.env.NEXT_PUBLIC_APP_VERSION;
  if (envVersion) return envVersion;

  const tagVersion = getLatestTag();
  const pkgVersion = getCurrentPkgVersion();
  if (!tagVersion) return pkgVersion;
  return compareSemver(tagVersion, pkgVersion) >= 0 ? tagVersion : pkgVersion;
}

const version = resolveVersion();

const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
if (pkg.version !== version) {
  pkg.version = version;
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
  console.log(`[set-version] package.json updated: ${version}`);
} else {
  console.log(`[set-version] version unchanged: ${version}`);
}

writeFileSync(versionFilePath, version, "utf-8");