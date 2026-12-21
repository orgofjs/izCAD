# izCAD — Üçüncü Taraf Açık Kaynak Bildirimleri

Uygulama sürümü 2.1

Bu belge, izCAD Android uygulamasının çalışma zamanında kullanılan başlıca
üçüncü taraf bileşenleri listeler. Proje kökündeki `LICENSE` dosyası ve
`licenses/` klasöründeki bildirimler uygulamada çevrimdışı erişim için
`licenses/` dizininde paketlenir.

## Çalışma zamanı bileşenleri

| Bileşen | Sürüm | Lisans | Tam lisans metni |
|---|---:|---|---|
| React ve React DOM | 19.1.1 | MIT | `LICENSE-REACT-MIT.txt` |
| scheduler (React DOM) | 0.26.0 | MIT | `LICENSE-REACT-MIT.txt` |
| Three.js | 0.161.0 | MIT | `LICENSE-THREE-MIT.txt` |
| dxf-viewer | 1.0.48 | MPL-2.0 | `LICENSE-MPL-2.0.txt` |
| dxf-viewer içindeki dxf-parser türevi | 1.0.48 ile birlikte | MIT | `LICENSE-DXF-PARSER-MIT.txt` |
| earcut | 3.2.3 | ISC | `LICENSE-RUNTIME-DEPENDENCIES.txt` |
| loglevel | 1.9.2 | MIT | `LICENSE-RUNTIME-DEPENDENCIES.txt` |
| opentype.js | 1.3.4 | MIT | `LICENSE-RUNTIME-DEPENDENCIES.txt` |
| string.prototype.codepointat | 0.2.1 | MIT | `LICENSE-RUNTIME-DEPENDENCIES.txt` |
| tiny-inflate | 1.0.3 | MIT | `LICENSE-RUNTIME-DEPENDENCIES.txt` |
| @capacitor/core ve @capacitor/android | 8.4.3 | MIT | `LICENSE-CAPACITOR-MIT.txt` |
| @capacitor/browser | 8.0.4 | MIT | `LICENSE-CAPACITOR-BROWSER-MIT.txt` |
| tslib | 2.8.1 | 0BSD | `LICENSE-RUNTIME-DEPENDENCIES.txt` |
| @mlightcad/libredwg-web | 0.7.9 | GPL-3.0 (npm paket beyanı) | `LICENSE` |
| mimalloc (DWG WASM içinde) | Sürüm paket içinde belirtilmiyor | MIT | `LICENSE-RUNTIME-DEPENDENCIES.txt` |
| PDF.js (`pdfjs-dist`) | 6.4.299 | Apache License 2.0; ek varlık lisansları aşağıda | `LICENSE-APACHE-2.0.txt`, `LICENSE-PDFJS-THIRD-PARTY.txt` |
| core-js (PDF.js legacy modülü ve işçisi içinde) | 3.50.0 | MIT | `LICENSE-RUNTIME-DEPENDENCIES.txt` |
| fflate | 0.8.3 | MIT | `LICENSE-FFLATE-MIT.txt` |
| libarchive-wasm JavaScript bağları | 1.2.0 | MIT | `LICENSE-LIBARCHIVE-WASM-MIT.txt` |
| libarchive (arşiv WASM içinde) | 3.7.7 | BSD-2-Clause, bazı kaynaklarda BSD-3-Clause; BLAKE2 için Apache-2.0 seçeneği | `LICENSE-LIBARCHIVE.txt`, `LICENSE-LIBARCHIVE-SOURCE-NOTICES.txt`, `LICENSE-APACHE-2.0.txt` |
| OpenSSL (arşiv WASM içinde) | 3.4.1 | Apache License 2.0 | `LICENSE-OPENSSL-3.txt` |
| zlib (arşiv WASM içinde) | 1.3.1 | zlib | `LICENSE-ZLIB.txt` |
| libbzip2 (arşiv WASM içinde) | 1.0.8 | bzip2 lisansı | `LICENSE-BZIP2.txt` |
| XZ Utils liblzma (arşiv WASM içinde) | 5.6.4 | BSD Zero Clause (0BSD) | `LICENSE-XZ-0BSD.txt` |
| Emscripten JavaScript/WASM çalışma zamanı ve musl/LLVM yardımcıları | Arşiv motorunda Emscripten 4.0.5, DWG paketinde sürüm belirtilmiyor | MIT/NCSA, musl bileşen bildirimleri, Apache-2.0 WITH LLVM-exception ve ilgili eski LLVM lisansları | `LICENSE-EMSCRIPTEN.txt`, `LICENSE-MUSL.txt`, `LICENSE-LLVM.txt` |
| Liberation Sans tabanlı IzCadSans-Regular.ttf | 2.1.5 | SIL Open Font License 1.1 | `LICENSE-FONT-OFL-1.1.txt` |
| AndroidX (Browser ve Core SplashScreen dahil) | Gradle bağımlılık ağacındaki sürümler | Apache License 2.0 | `LICENSE-APACHE-2.0.txt` |
| Apache Cordova Android | 14.0.1 | Apache License 2.0 | `LICENSE-APACHE-2.0.txt` |
| Kotlin stdlib, kotlinx.coroutines ve JetBrains annotations | 2.0.21, 1.8.1 ve 23.0.0 | Apache License 2.0 | `LICENSE-APACHE-2.0.txt` |
| Guava ListenableFuture ve JSpecify | 1.0 ve 1.0.0 | Apache License 2.0 | `LICENSE-APACHE-2.0.txt` |
| Derleme sırasında eklenen yardımcı kodlar (Vite, esbuild, Rollup) | 7.3.8, 0.28.1 ve 4.62.3 | MIT | `LICENSE-RUNTIME-DEPENDENCIES.txt` |

## Bileşen kaynakları

- React: https://github.com/facebook/react
- Three.js: https://github.com/mrdoob/three.js
- dxf-viewer: https://github.com/vagran/dxf-viewer
- earcut: https://github.com/mapbox/earcut
- loglevel: https://github.com/pimterry/loglevel
- opentype.js: https://github.com/opentypejs/opentype.js
- string.prototype.codepointat: https://github.com/mathiasbynens/String.prototype.codePointAt
- tiny-inflate: https://github.com/devongovett/tiny-inflate
- Capacitor: https://github.com/ionic-team/capacitor
- Capacitor Browser: https://github.com/ionic-team/capacitor-plugins
- tslib: https://github.com/microsoft/tslib
- LibreDWG WebAssembly: https://github.com/mlightcad/libredwg-web
- GNU LibreDWG: https://github.com/LibreDWG/libredwg
- mimalloc: https://github.com/microsoft/mimalloc
- PDF.js: https://github.com/mozilla/pdf.js/tree/v6.4.299
- core-js: https://github.com/zloirock/core-js/tree/v3.50.0
- fflate: https://github.com/101arrowz/fflate
- libarchive-wasm: https://github.com/ofk/libarchive-wasm/tree/v1.2.0
- libarchive: https://github.com/libarchive/libarchive/tree/v3.7.7
- OpenSSL: https://github.com/openssl/openssl/tree/openssl-3.4.1
- zlib: https://github.com/madler/zlib/tree/v1.3.1
- bzip2: https://sourceware.org/pub/bzip2/bzip2-1.0.8.tar.gz
- XZ Utils: https://github.com/tukaani-project/xz/tree/v5.6.4
- Emscripten: https://github.com/emscripten-core/emscripten/tree/4.0.5
- AndroidX: https://github.com/androidx/androidx
- Apache Cordova Android: https://github.com/apache/cordova-android
- Kotlin: https://github.com/JetBrains/kotlin
- kotlinx.coroutines: https://github.com/Kotlin/kotlinx.coroutines
- JetBrains annotations: https://github.com/JetBrains/java-annotations
- Guava ListenableFuture: https://github.com/google/guava
- JSpecify: https://github.com/jspecify/jspecify
- Vite: https://github.com/vitejs/vite
- esbuild: https://github.com/evanw/esbuild
- Rollup: https://github.com/rollup/rollup

## Telif bildirimleri

- React, React DOM ve scheduler: Copyright (c) Meta Platforms, Inc. and affiliates.
- Three.js: Copyright © 2010-2024 three.js authors.
- dxf-viewer: Copyright (c) 2024 SIA SPH Engineering ve katkıda bulunanlar.
- dxf-parser türevi: Copyright (c) 2015 GDS Storefront Estimating.
- Capacitor Core ve Android: Copyright (c) 2017-present Drifty Co.
- Capacitor Browser: Copyright 2020-present Ionic (https://ionic.io).
- earcut, loglevel, opentype.js, string.prototype.codepointat, tiny-inflate,
  tslib, core-js ve mimalloc telifleri `LICENSE-RUNTIME-DEPENDENCIES.txt`
  dosyasında ilgili lisans koşullarıyla birlikte verilir.
- PDF.js: Copyright 2024 Mozilla Foundation; ek görüntü/font bileşenlerinin
  bildirimleri `LICENSE-PDFJS-THIRD-PARTY.txt` içinde korunur.
- fflate: Copyright (c) 2026 Arjun Barrett.
- libarchive-wasm: Copyright (c) 2021 ofk.
- libarchive: Tim Kientzle, Martin Matuska, Michihiro NAKAJIMA ve ilgili
  kaynak dosyalarının diğer yazarları; özgün bildirimler
  `LICENSE-LIBARCHIVE-SOURCE-NOTICES.txt` içindedir.
- OpenSSL: Copyright (c) 1998-2025 The OpenSSL Project Authors;
  Copyright (c) 1995-1998 Eric A. Young, Tim J. Hudson.
- zlib: (C) 1995-2022 Jean-loup Gailly and Mark Adler.
- bzip2/libbzip2: Copyright (C) 1996-2019 Julian R Seward.
- XZ Utils: Copyright (C) The XZ Utils authors and contributors.
- LibreDWG ve WebAssembly bağları: Free Software Foundation, LibreDWG
  katkıcıları ve MLightCAD/libredwg-web katkıcılarının ilgili kaynak dosyası
  bildirimleri geçerlidir.
- Liberation font verileri: Copyright (c) 2010 Google Corporation ve
  Copyright (c) 2012 Red Hat, Inc. Reserved Font Name bilgileri font lisans
  metninde yer alır.

LibreDWG için ayrıntılı telif bildirimleri, karşılık gelen kaynak kod
dağıtımındaki dosya başlıklarında korunmalıdır.

## PDF.js ek varlıkları

PDF.js dağıtımındaki lisans metinleri değiştirilmeden hem
`LICENSE-PDFJS-THIRD-PARTY.txt` içinde hem ilgili çalışma zamanı varlıklarının
yanında paketlenir:

| Varlık | Lisans/bildirim |
|---|---|
| Adobe CMap verileri | Adobe telif bildirimi ve BSD-3-Clause koşulları (`cmaps/LICENSE`) |
| Foxit standart fontları | PDFium BSD-3-Clause (`standard_fonts/LICENSE_FOXIT`) |
| PDF.js standart Liberation fontları | GPL-2.0 ve gömülü font istisnası (`standard_fonts/LICENSE_LIBERATION`) |
| OpenJPEG JPEG2000 kod çözücüsü | BSD-2-Clause (`wasm/LICENSE_OPENJPEG`) |
| JBIG2 kod çözücüsü | PDFium BSD-3-Clause (`wasm/LICENSE_JBIG2`) |
| qcms renk yönetimi | MIT (`wasm/LICENSE_QCMS`) |
| PDF.js ICC renk profili | CC0 1.0 Universal (`iccs/LICENSE`) |
| PDF.js görüntü kod çözücü bağları | Apache-2.0 (`wasm/LICENSE_PDFJS_*`) |

PDF.js'in standart Liberation fontları için GPL-2.0 ve font istisnası
metni uygulamadaki `pdfjs/standard_fonts/LICENSE_LIBERATION` dosyasında
yer alır. CAD çizimlerinde kullanılan IzCadSans fontunun OFL 1.1 lisansı
[LICENSE-FONT-OFL-1.1.txt](LICENSE-FONT-OFL-1.1.txt) dosyasındadır. Derleme
sırasında bu metin ayrıca fontun yanına `fonts/LICENSE-LIBERATION-SANS.txt`
adıyla kopyalanır.

## Arşiv WebAssembly derlemesi

`libarchive-wasm` npm paketinin MIT beyanı JavaScript bağlarını ve
C köprüsünü kapsar. Paketlenen `libarchive.wasm`
için temel C kütüphanesi ve statik bağlı bağımlılıkların lisansları ayrıca
korunur. Sürüm kaynakları, derleme dosyaları ve eşleşen WASM SHA-256 bilgisi
`NOTICE-ARCHIVE-RUNTIME.md` içindedir.

Bağlanan XZ bileşeni yalnızca 0BSD lisanslı `liblzma` kütüphanesidir; XZ'nin
GPL/LGPL lisanslı komut satırı/betik ve derleme araçları izCAD içinde
paketlenmez. libarchive'in BLAKE2 dosyalarında sunulan üç seçenekten Apache
License 2.0 seçeneği kullanılır.

## GPL-3.0-only dağıtım notu

izCAD'in ana lisansı GPL-3.0-only'dir. `@mlightcad/libredwg-web@0.7.9`
paketinin lisans alanında `GPL-3.0` yazar. DWG ikili dosyasındaki
`LibreDWG 0.13.3.7825.246_0c9ab_dirty` dizesi, dosyayı üretmek için
kullanılan kaynak değişikliklerini tek başına tanımlamaz. Paket ve
dosya özetleri `public/wasm/README.md` içinde kayıtlıdır.

APK veya AAB dağıtımından önce aşağıdaki dosyaları ve bilgileri yayımlanacak
sürümle eşleştirin.

- izCAD kaynak kodu, sürüm etiketi, `package-lock.json` ve derleme betikleri
- `libredwg-web` 0.7.9 ve dayandığı LibreDWG kaynak sürümü, ilgili değişiklikler
  ve yamalar
- DWG WebAssembly dosyasını üretmek için kullanılan Emscripten sürümü,
  mimalloc kaynağı ve derleme talimatları

Kaynak arşivini sürümle birlikte sunun veya aynı kolaylıkta erişilebilen
doğrudan bir kaynak adresi verin.

Bu dosya açık kaynak bildirimidir; hukuki görüş değildir.
