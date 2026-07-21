import { readFileSync } from "node:fs";

const packageRoot = new URL("../packages/shoji_wm/", import.meta.url);
const manifest = JSON.parse(
  readFileSync(new URL("package.json", packageRoot), "utf8"),
);
const packageExports = new Map();

// Config sources need their logical symlink paths preserved so TSX can find the config project's
// package.json and tsconfig.json. Resolve Shoji's public package exports canonically, however, so
// the runtime and config share one set of hook, asset-resolver, and registration state.
for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
  if (typeof target !== "string") continue;
  const specifier =
    subpath === "."
      ? manifest.name
      : `${manifest.name}/${subpath.replace(/^\.\//, "")}`;
  packageExports.set(specifier, new URL(target, packageRoot).href);
}

export async function resolve(specifier, context, nextResolve) {
  const canonicalUrl = packageExports.get(specifier);
  return nextResolve(canonicalUrl ?? specifier, context);
}
