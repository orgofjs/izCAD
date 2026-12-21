import { access, readFile, readdir } from "node:fs/promises";
import { constants } from "node:fs";
import { resolve, relative } from "node:path";
import { createHash } from "node:crypto";

const checks = [];

async function filesWithin(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? filesWithin(path) : entry.isFile() ? [path] : [];
  }));
  return nested.flat();
}

function hash(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function check(name, passed, detail) {
  checks.push({ name, passed, detail });
}

async function exists(path) {
  try {
    await access(path, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

async function matchesSource(packaged, source) {
  return await exists(packaged) && hash(await readFile(packaged)) === hash(await readFile(source));
}

const variablesPath = resolve("android", "variables.gradle");
const manifestPath = resolve(
  "android",
  "app",
  "src",
  "main",
  "AndroidManifest.xml",
);
const stringsPath = resolve(
  "android",
  "app",
  "src",
  "main",
  "res",
  "values",
  "strings.xml",
);
const mainActivityPath = resolve(
  "android",
  "app",
  "src",
  "main",
  "java",
  "com",
  "izcad",
  "viewer",
  "MainActivity.java",
);
const incomingDrawingPluginPath = resolve(
  "android",
  "app",
  "src",
  "main",
  "java",
  "com",
  "izcad",
  "viewer",
  "IncomingDrawingPlugin.java",
);
const webIndexPath = resolve(
  "android",
  "app",
  "src",
  "main",
  "assets",
  "public",
  "index.html",
);
const libreDwgJsPath = resolve(
  "public",
  "wasm",
  "libredwg-web.js",
);
const libreDwgWasmPath = resolve(
  "public",
  "wasm",
  "libredwg-web.wasm",
);
const drawingFontPath = resolve(
  "public",
  "fonts",
  "IzCadSans-Regular.ttf",
);
const androidWebRoot = resolve(
  "android",
  "app",
  "src",
  "main",
  "assets",
  "public",
);
const requiredPackagedNotices = [
  "LICENSE",
  "LICENSE-APACHE-2.0.txt",
  "LICENSE-CAPACITOR-BROWSER-MIT.txt",
  "LICENSE-CAPACITOR-MIT.txt",
  "LICENSE-DXF-PARSER-MIT.txt",
  "LICENSE-FONT-OFL-1.1.txt",
  "LICENSE-MPL-2.0.txt",
  "LICENSE-REACT-MIT.txt",
  "LICENSE-RUNTIME-DEPENDENCIES.txt",
  "LICENSE-THREE-MIT.txt",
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
  "NOTICE.md",
  "THIRD_PARTY_LICENSES.md",
];

const [variables, manifest, strings, mainActivity, incomingDrawingPlugin, appGradle, capacitorConfig, packageJson, filePaths, styles] =
  await Promise.all([
    readFile(variablesPath, "utf8"),
    readFile(manifestPath, "utf8"),
    readFile(stringsPath, "utf8"),
    readFile(mainActivityPath, "utf8"),
    readFile(incomingDrawingPluginPath, "utf8"),
    readFile(resolve("android", "app", "build.gradle"), "utf8"),
    readFile(resolve("android", "app", "src", "main", "assets", "capacitor.config.json"), "utf8").then(JSON.parse),
    readFile(resolve("package.json"), "utf8").then(JSON.parse),
    readFile(resolve("android", "app", "src", "main", "res", "xml", "file_paths.xml"), "utf8"),
    readFile(resolve("android", "app", "src", "main", "res", "values", "styles.xml"), "utf8"),
  ]);

check(
  "Minimum Android version",
  /minSdkVersion\s*=\s*26\b/.test(variables),
  "API 26 (Android 8) is required.",
);
check(
  "Play target and compile SDK",
  /compileSdkVersion\s*=\s*36\b/.test(variables) && /targetSdkVersion\s*=\s*36\b/.test(variables),
  "This build targets and compiles against API 36.",
);
check(
  "Release version 2.1",
  /versionName\s+"2\.1"/.test(appGradle) && packageJson.version === "2.1.0" &&
    (/versionCode\s+5\b/.test(appGradle) || /IZCAD_VERSION_CODE/.test(appGradle) && /orElse\('5'\)/.test(appGradle)),
  "Expected package 2.1.0, Android versionName 2.1 and default versionCode 5.",
);
check(
  "Verified Gradle 8.14.9 wrapper and pinned distribution",
  hash(await readFile("android/gradle/wrapper/gradle-wrapper.jar")) === "ad16bca46cb71bb5887c546860d93992aeee35c1fdaf4a242b0a612375d937e0" &&
    /^distributionSha256Sum=a74b0d619ee5e00f660528209c00d653b176ff2bdd98f449573c5817c74cb8ff$/m
      .test(await readFile("android/gradle/wrapper/gradle-wrapper.properties", "utf8")),
  "Compare both files against https://gradle.org/release-checksums/ before invoking Gradle.",
);
check(
  "Stable application identity",
  /applicationId\s+"com\.izcad\.viewer"/.test(appGradle) && capacitorConfig.appId === "com.izcad.viewer",
  "Keep the existing Play package identity com.izcad.viewer.",
);
check(
  "Application name",
  /<string name="app_name">izCAD<\/string>/.test(strings),
  'Android launcher name must be "izCAD".',
);
check(
  "No broad storage permissions",
  !/android\.permission\.(?:READ_EXTERNAL_STORAGE|WRITE_EXTERNAL_STORAGE|MANAGE_EXTERNAL_STORAGE|READ_MEDIA_)/.test(manifest),
  "Use Android file picker URI grants without shared-storage permissions.",
);
check(
  "No Android internet permission",
  !/android\.permission\.INTERNET/.test(manifest),
  "The offline application must not request INTERNET permission.",
);
check(
  "Private library backup disabled",
  /android:allowBackup="false"/.test(manifest) && /android:dataExtractionRules="@xml\/data_extraction_rules"/.test(manifest) &&
    await exists(resolve("android", "app", "src", "main", "res", "xml", "backup_rules.xml")) &&
    await exists(resolve("android", "app", "src", "main", "res", "xml", "data_extraction_rules.xml")),
  "CAD documents and WebView data must be excluded from cloud and device-transfer backups.",
);
check(
  "Restricted file sharing provider",
  !/<(?:root|external)-path\b/.test(filePaths) && /<cache-path\b[^>]*path="shared\/"/.test(filePaths),
  "FileProvider may expose only the explicit shared drawing cache directory.",
);
check(
  "Production WebView security",
  capacitorConfig.android?.webContentsDebuggingEnabled === false && capacitorConfig.android?.allowMixedContent === false &&
    capacitorConfig.android?.loggingBehavior === "none" &&
    !capacitorConfig.server?.url && /debuggable\s+false/.test(appGradle),
  "Release uses bundled local assets, disables WebView debugging and mixed content, and is not debuggable.",
);
check(
  "Readable system bars on the dark interface",
  capacitorConfig.plugins?.SystemBars?.style === "DARK" &&
    capacitorConfig.plugins?.SystemBars?.hidden === false &&
    capacitorConfig.plugins?.SystemBars?.insetsHandling === "css" &&
    /setAppearanceLightStatusBars\(false\)/.test(mainActivity) &&
    /setAppearanceLightNavigationBars\(false\)/.test(mainActivity) &&
    /name="android:windowLightStatusBar">false/.test(styles) &&
    /name="android:statusBarColor">@android:color\/transparent/.test(styles),
  "Use transparent system bars with light icons in both phone themes, and retain CSS safe-area handling.",
);
check(
  "Cleartext traffic disabled",
  /android:usesCleartextTraffic="false"/.test(manifest),
  "Android cleartext traffic must remain disabled.",
);
check(
  "Android system back and lifecycle bridge",
  /getOnBackPressedDispatcher\(\)/.test(incomingDrawingPlugin) && /"backPressed"/.test(incomingDrawingPlugin) &&
    /void exitApp\(PluginCall call\)/.test(incomingDrawingPlugin) && /"appStateChange"/.test(incomingDrawingPlugin),
  "Back must close app panels and drawings before exiting; lifecycle status must reach the web application.",
);
check(
  "File-provider queries off the UI thread",
  /metadataExecutor\.execute/.test(incomingDrawingPlugin) && /CancellationSignal/.test(incomingDrawingPlugin),
  "External file provider metadata must not block Android's main thread.",
);
check(
  "Android Open with support",
  /android\.intent\.action\.VIEW/.test(manifest) &&
    /android\.intent\.category\.DEFAULT/.test(manifest) &&
    /android:mimeType="image\/vnd\.dwg"/.test(manifest) &&
    /android:mimeType="application\/dxf"/.test(manifest) &&
    /android:mimeType="application\/pdf"/.test(manifest) &&
    /android:mimeType="application\/zip"/.test(manifest) &&
    /android:mimeType="application\/vnd\.rar"/.test(manifest),
  "The main activity must advertise CAD, PDF, ZIP and RAR ACTION_VIEW support.",
);
check(
  "Incoming documents use explicit read grants",
  /android:scheme="content"/.test(manifest) && !/android:scheme="file"/.test(manifest) &&
    /checkUriPermission\(/.test(incomingDrawingPlugin) &&
    /FLAG_GRANT_READ_URI_PERMISSION/.test(incomingDrawingPlugin) && !/SCHEME_FILE/.test(incomingDrawingPlugin),
  "Only accept content URIs with a document read grant.",
);

const distRoot = resolve("dist");
let distFiles = [];
try {
  distFiles = await filesWithin(distRoot);
} catch {
  // A missing build is reported as a check failure below.
}
const mismatches = [];
for (const path of distFiles) {
  const outputPath = resolve(androidWebRoot, relative(distRoot, path));
  if (!await exists(outputPath) || hash(await readFile(path)) !== hash(await readFile(outputPath))) {
    mismatches.push(relative(distRoot, path));
  }
}
check(
  "Synced assets match the current production build",
  distFiles.length > 0 && mismatches.length === 0,
  mismatches.length ? `Run npm run android:sync. Stale/missing packaged files: ${mismatches.slice(0, 8).join(", ")}` : "Run npm run android:sync to produce and copy the current build.",
);
const packagedFiles = await exists(androidWebRoot) ? await filesWithin(androidWebRoot) : [];
const expectedFiles = new Set(distFiles.map((file) => relative(distRoot, file)));
const unexpected = packagedFiles.map((file) => relative(androidWebRoot, file))
  .filter((name) => !expectedFiles.has(name) && !["cordova.js", "cordova_plugins.js"].includes(name));
const privateNames = /^(?:\.env(?:\..*)?|\.npmrc|google-services\.json|service-account.*\.json|.*-firebase-adminsdk-.*\.json|(?:keystore|signing|local|key)\.properties)$/i;
const privateDocs = /^(?:CHANGELOG|PRIVACY_POLICY|PLAY_RELEASE_.*|PLAY_DATA_SAFETY|GITHUB_YAYIN_REHBERI|KALAN_ISLER_VE_UYGULAMA_YOL_HARITASI)\.md$/i;
const privateExtensions = /\.(?:keystore|jks|pfx|p12|pem|pk8|key|apk|aab|dwg|dxf|pdf|zip|rar|bak)$/i;
for (const name of expectedFiles) {
  const parts = name.split(/[\\/]/);
  const file = parts.at(-1);
  if (parts.some((part) => part.toLowerCase() === "local-docs") ||
      privateNames.test(file) || privateDocs.test(file) || privateExtensions.test(file)) {
    unexpected.push(name);
  }
}
check(
  "No stale or private files in Android web assets",
  unexpected.length === 0,
  "Check public/ for private material and run npm run android:sync. Unexpected files: " + unexpected.slice(0, 8).join(", "),
);
check(
  "No release source maps",
  ![...distFiles, ...packagedFiles].some((path) => path.endsWith(".map")),
  "Production assets must omit JavaScript source maps.",
);
check(
  "Incoming drawing bridge",
  /registerPlugin\(IncomingDrawingPlugin\.class\)/.test(mainActivity) &&
    /@CapacitorPlugin\(name\s*=\s*"IncomingDrawing"\)/.test(
      incomingDrawingPlugin,
    ) &&
    /handleOnNewIntent\(Intent intent\)/.test(incomingDrawingPlugin),
  "The native bridge must pass Android file intents to the web application.",
);
check(
  "Synced web application",
  await exists(webIndexPath),
  "Run npm run android:sync after changing web code.",
);
const packagedIndex = await exists(webIndexPath) ? await readFile(webIndexPath, "utf8") : "";
// Vite HTML-escapes apostrophes in generated meta attributes.
const contentPolicy = packagedIndex.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1]
  ?.replaceAll("&#39;", "'").split(";").map((directive) => directive.trim()) ?? [];
check(
  "Local content policy",
  contentPolicy.includes("connect-src 'self' blob:") &&
    contentPolicy.includes("script-src 'self' 'wasm-unsafe-eval'") && contentPolicy.includes("object-src 'none'"),
  "The release must restrict scripts and requests to local assets.",
);
check(
  "Offline drawing font",
  await exists(drawingFontPath),
  "The local TTF font is required for DXF TEXT and MTEXT entities.",
);
check(
  "LibreDWG JavaScript runtime",
  await exists(libreDwgJsPath),
  "Run npm run build to copy the pinned DWG runtime.",
);
check(
  "LibreDWG WebAssembly runtime",
  await exists(libreDwgWasmPath),
  "Run npm run build to copy the pinned DWG runtime.",
);
check(
  "Android DWG runtime",
  await Promise.all([
    "libredwg-web.js",
    "libredwg-web.wasm",
  ]).then((results) =>
    Promise.all(
      results.map((fileName) =>
        exists(resolve(androidWebRoot, "wasm", fileName)),
      ),
    ),
  ).then((results) => results.every(Boolean)),
  "Run npm run android:sync to copy the offline converter.",
);
check(
  "Android drawing font and license",
  await exists(resolve(androidWebRoot, "fonts", "IzCadSans-Regular.ttf")) &&
    await matchesSource(
      resolve(androidWebRoot, "fonts", "LICENSE-LIBERATION-SANS.txt"),
      resolve("licenses", "LICENSE-FONT-OFL-1.1.txt"),
    ),
  "Run npm run android:sync to copy the offline drawing font and its license.",
);
check(
  "Android open-source notices",
  await Promise.all(
    requiredPackagedNotices.map((fileName) => {
      const packaged = resolve(androidWebRoot, "licenses", fileName);
      const source = fileName === "LICENSE" ? resolve(fileName) : resolve("licenses", fileName);
      return matchesSource(packaged, source);
    }),
  ).then((results) => results.every(Boolean)),
  "Run npm run android:sync to package the required license notices.",
);

for (const result of checks) {
  console.log(`${result.passed ? "PASS" : "FAIL"}  ${result.name}`);
  if (!result.passed) {
    console.log(`      ${result.detail}`);
  }
}

if (checks.some((result) => !result.passed)) {
  process.exitCode = 1;
} else {
  console.log("Android source project checks passed.");
}
