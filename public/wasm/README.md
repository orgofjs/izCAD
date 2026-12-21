# Offline WebAssembly runtimes

`npm run dev` and `npm run build` run `scripts/copy-cad-runtime.mjs`.
The script checks the SHA-256 digests below before copying the npm package
files to this directory. The production build includes the files as local
assets. Neither worker downloads a runtime when opening a document.

| Package | File | SHA-256 |
|---|---|---|
| `@mlightcad/libredwg-web@0.7.9` | `libredwg-web.js` | `62deaef11c2d6cf8fd0a0ee83d29120ca40bdabc2cdd9baa1f7911410bf9d73f` |
| `@mlightcad/libredwg-web@0.7.9` | `libredwg-web.wasm` | `d8b78f6d5e63e6e178cf7343cfd08ebe798d75b6754c593e15d8f948b823e038` |
| `libarchive-wasm@1.2.0` | `libarchive.wasm` | `99889a4e7c3d1968303ef334a0ca89efffaf8867eb7cbd7c265602d8e0b50e63` |

DWG conversion runs in a dedicated worker. Cancelling conversion terminates
that worker. The binary identifies itself as
`LibreDWG 0.13.3.7825.246_0c9ab_dirty`. The upstream package specifies
`-s MALLOC=mimalloc` in its build script. Before distribution, verify the
matching source tree, local changes and toolchain against the binary.

The archive worker uses libarchive for RAR files. See
[archive sources](../../licenses/NOTICE-ARCHIVE-RUNTIME.md) and
[third-party notices](../../licenses/THIRD_PARTY_LICENSES.md). Both files are also
packaged in the app's `licenses/` directory.
