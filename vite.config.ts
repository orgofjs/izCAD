import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "offline-content-policy",
      apply: "build",
      transformIndexHtml() {
        return [{
          tag: "meta",
          attrs: {
            "http-equiv": "Content-Security-Policy",
            content: [
              "default-src 'self'", "base-uri 'none'", "object-src 'none'", "frame-src 'none'",
              "form-action 'none'", "script-src 'self' 'wasm-unsafe-eval'", "worker-src 'self' blob:",
              "style-src 'self' 'unsafe-inline'", "connect-src 'self' blob:",
              "img-src 'self' data: blob:", "font-src 'self' data: blob:",
            ].join("; "),
          },
          injectTo: "head-prepend",
        }];
      },
    },
  ],
  base: "./",
  server: {
    fs: {
      // Preserve Vite's default exclusions and keep local keys and samples private.
      deny: [
        ".env", ".env.*", "*.{crt,pem}", "**/.git/**",
        "*.{jks,keystore,key,pk8,pfx,p12}", ".npmrc", "google-services.json",
        "service-account*.json", "*-firebase-adminsdk-*.json",
        "**/{izCADkeystore,.inspection,.npm-cache,Rules,tests,android,local-docs}/**",
        "CHANGELOG.md", "PRIVACY_POLICY.md",
        "**/*.{dwg,dxf,pdf,zip,rar,apk,aab}", "GITHUB_YAYIN_REHBERI.md", "PLAY_DATA_SAFETY.md",
        "KALAN_ISLER_VE_UYGULAMA_YOL_HARITASI.md", "PLAY_RELEASE_*.md",
      ],
    },
  },
  optimizeDeps: { entries: ["index.html"], include: ["dxf-viewer", "dxf-viewer/src/DxfScene.js", "three"] },
  build: {
    target: "chrome64",
    sourcemap: false,
  },
  worker: {
    format: "es",
  },
});
