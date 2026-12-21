import { createHash } from "node:crypto";
import {
  copyFile,
  cp,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { basename, resolve } from "node:path";

const libreDwgPackageDirectory = resolve(
  "node_modules",
  "@mlightcad",
  "libredwg-web",
);
const libreDwgMetadata = JSON.parse(
  await readFile(
    resolve(libreDwgPackageDirectory, "package.json"),
    "utf8",
  ),
);

if (libreDwgMetadata.version !== "0.7.9") {
  throw new Error(
    `Expected @mlightcad/libredwg-web 0.7.9, found ${libreDwgMetadata.version}.`,
  );
}

const destinationDirectory = resolve("public", "wasm");
await mkdir(destinationDirectory, { recursive: true });

// The binaries contain native libraries that are not described by the npm
// license fields. Recheck their sources and notices when updating these pins.
const pinnedAssets = [
  [resolve(libreDwgPackageDirectory, "wasm", "libredwg-web.js"),
    "62deaef11c2d6cf8fd0a0ee83d29120ca40bdabc2cdd9baa1f7911410bf9d73f"],
  [resolve(libreDwgPackageDirectory, "wasm", "libredwg-web.wasm"),
    "d8b78f6d5e63e6e178cf7343cfd08ebe798d75b6754c593e15d8f948b823e038"],
  [resolve("node_modules", "libarchive-wasm", "dist", "libarchive.wasm"),
    "99889a4e7c3d1968303ef334a0ca89efffaf8867eb7cbd7c265602d8e0b50e63"],
];

for (const [source, expectedHash] of pinnedAssets) {
  const bytes = await readFile(source);
  const hash = createHash("sha256").update(bytes).digest("hex");
  if (hash !== expectedHash) {
    throw new Error(`Unexpected SHA-256 for ${basename(source)}. Verify the package and its notices.`);
  }
  await writeFile(resolve(destinationDirectory, basename(source)), bytes);
}

const pdfPackageDirectory = resolve("node_modules", "pdfjs-dist");
const pdfAssetFolders = ["cmaps", "standard_fonts", "wasm", "iccs"];
const pdfDestination = resolve("public", "pdfjs");
await mkdir(pdfDestination, { recursive: true });
await Promise.all([
  copyFile(resolve(pdfPackageDirectory, "legacy", "build", "pdf.worker.min.mjs"), resolve(pdfDestination, "pdf.worker.min.mjs")),
  copyFile(resolve(pdfPackageDirectory, "LICENSE"), resolve(pdfDestination, "LICENSE")),
  ...pdfAssetFolders.map((directory) =>
    cp(resolve(pdfPackageDirectory, directory), resolve(pdfDestination, directory), { recursive: true })),
]);

await Promise.all([
  rm(resolve(destinationDirectory, "libdxfrw-web.js"), { force: true }),
  rm(resolve(destinationDirectory, "libdxfrw.wasm"), { force: true }),
]);

const licenseDestinationDirectory = resolve("public", "licenses");
await mkdir(licenseDestinationDirectory, { recursive: true });

const distributableLicenseFiles = [
  "LICENSE",
  "LICENSE-APACHE-2.0.txt",
  "LICENSE-CAPACITOR-MIT.txt",
  "LICENSE-CAPACITOR-BROWSER-MIT.txt",
  "LICENSE-DXF-PARSER-MIT.txt",
  "LICENSE-FONT-OFL-1.1.txt",
  "LICENSE-FFLATE-MIT.txt",
  "LICENSE-PDFJS-THIRD-PARTY.txt",
  "LICENSE-LIBARCHIVE-WASM-MIT.txt",
  "LICENSE-LIBARCHIVE.txt",
  "LICENSE-LIBARCHIVE-SOURCE-NOTICES.txt",
  "LICENSE-OPENSSL-3.txt",
  "LICENSE-ZLIB.txt",
  "LICENSE-BZIP2.txt",
  "LICENSE-XZ-0BSD.txt",
  "LICENSE-EMSCRIPTEN.txt",
  "LICENSE-MUSL.txt",
  "LICENSE-LLVM.txt",
  "NOTICE-ARCHIVE-RUNTIME.md",
  "LICENSE-MPL-2.0.txt",
  "LICENSE-REACT-MIT.txt",
  "LICENSE-RUNTIME-DEPENDENCIES.txt",
  "LICENSE-THREE-MIT.txt",
  "NOTICE.md",
  "THIRD_PARTY_LICENSES.md",
];

// A license identifier alone does not preserve the original copyright notice.
const packageNotices = {
  "LICENSE-CAPACITOR-MIT.txt": ["@capacitor/android/LICENSE", "@capacitor/core/LICENSE"],
  "LICENSE-CAPACITOR-BROWSER-MIT.txt": ["@capacitor/browser/LICENSE"],
  "LICENSE-DXF-PARSER-MIT.txt": ["dxf-viewer/src/parser/LICENSE"],
  "LICENSE-MPL-2.0.txt": ["dxf-viewer/LICENSE"],
  "LICENSE-FFLATE-MIT.txt": ["fflate/LICENSE"],
  "LICENSE-APACHE-2.0.txt": ["pdfjs-dist/LICENSE"],
  "LICENSE-PDFJS-THIRD-PARTY.txt": ["pdfjs-dist/LICENSE"],
  "LICENSE-REACT-MIT.txt": ["react/LICENSE", "react-dom/LICENSE", "scheduler/LICENSE"],
  "LICENSE-THREE-MIT.txt": ["three/LICENSE"],
  "LICENSE-RUNTIME-DEPENDENCIES.txt": [
    "earcut/LICENSE",
    "loglevel/LICENSE-MIT",
    "opentype.js/LICENSE",
    "string.prototype.codepointat/LICENSE-MIT.txt",
    "tiny-inflate/LICENSE",
    "tslib/LICENSE.txt",
  ],
};

for (const directory of pdfAssetFolders) {
  const entries = await readdir(resolve(pdfPackageDirectory, directory));
  for (const entry of entries.filter((name) => name.startsWith("LICENSE"))) {
    packageNotices["LICENSE-PDFJS-THIRD-PARTY.txt"].push(`pdfjs-dist/${directory}/${entry}`);
  }
}

async function readNotice(path) {
  return (await readFile(path, "utf8")).replaceAll("\r\n", "\n").trim();
}

for (const [notice, originals] of Object.entries(packageNotices)) {
  const bundledText = await readNotice(resolve("licenses", notice));
  for (const original of originals) {
    const upstream = await readNotice(resolve("node_modules", original));
    if (!upstream || !bundledText.includes(upstream)) {
      throw new Error(`Review licenses/${notice} against ${original} before packaging.`);
    }
  }
}

await Promise.all(
  distributableLicenseFiles.map((fileName) =>
    copyFile(
      fileName === "LICENSE" ? resolve(fileName) : resolve("licenses", fileName),
      resolve(licenseDestinationDirectory, fileName),
    ),
  ),
);

// Keep the original notice beside the font as well as in the app's license list.
await copyFile(
  resolve("licenses", "LICENSE-FONT-OFL-1.1.txt"),
  resolve("public", "fonts", "LICENSE-LIBERATION-SANS.txt"),
);

console.log(
  "Offline LibreDWG runtime and open-source notices copied to public assets.",
);
