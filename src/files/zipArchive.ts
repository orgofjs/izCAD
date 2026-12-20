import { Inflate, strFromU8 } from "fflate";
import { archiveEntry, ARCHIVE_LIMITS, ArchiveError, validateArchiveEntries, type ArchiveEntry } from "./archiveRules";
export type ZipEntry = ArchiveEntry & { compression: number; dataStart: number; dataEnd: number; crc: number };

/** Verify both copies of each header before showing the archive preview. */
function localDataRange(
  view: DataView, central: number, centralStart: number, name: Uint8Array,
): { offset: number; dataStart: number; dataEnd: number } {
  const offset = view.getUint32(central + 42, true);
  if (offset + 30 > centralStart || view.getUint32(offset, true) !== 0x04034b50) {
    throw new ArchiveError("OPEN_FAILED");
  }
  const flags = view.getUint16(offset + 6, true);
  if (flags & 1) throw new ArchiveError("ENCRYPTED");
  const length = view.getUint16(offset + 26, true);
  const dataStart = offset + 30 + length + view.getUint16(offset + 28, true);
  const dataEnd = dataStart + view.getUint32(central + 20, true);
  if (dataEnd > centralStart || flags !== view.getUint16(central + 8, true) ||
      view.getUint16(offset + 8, true) !== view.getUint16(central + 10, true) ||
      length !== name.length || name.some((value, index) => value !== view.getUint8(offset + 30 + index))) {
    throw new ArchiveError("OPEN_FAILED");
  }
  // With a data descriptor, the local CRC and lengths can be zero.
  if (!(flags & 8) && (view.getUint32(offset + 14, true) !== view.getUint32(central + 16, true) ||
      view.getUint32(offset + 18, true) !== view.getUint32(central + 20, true) ||
      view.getUint32(offset + 22, true) !== view.getUint32(central + 24, true))) {
    throw new ArchiveError("OPEN_FAILED");
  }
  return { offset, dataStart, dataEnd };
}

export function parseZip(data: Uint8Array): ZipEntry[] {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let end = data.length - 22;
  for (; end >= Math.max(0, data.length - 65557); end--) {
    if (view.getUint32(end, true) === 0x06054b50 && end + 22 + view.getUint16(end + 20, true) === data.length) break;
  }
  if (end < Math.max(0, data.length - 65557)) throw new ArchiveError("OPEN_FAILED");
  const count = view.getUint16(end + 10, true);
  if (view.getUint16(end + 4, true) || view.getUint16(end + 6, true) || view.getUint16(end + 8, true) !== count || count === 65535) throw new ArchiveError("OPEN_FAILED");
  if (count > ARCHIVE_LIMITS.entries) throw new ArchiveError("LIMIT_EXCEEDED");
  let offset = view.getUint32(end + 16, true);
  const centralStart = offset;
  const centralEnd = offset + view.getUint32(end + 12, true);
  if (centralEnd > end || offset > data.length) throw new ArchiveError("OPEN_FAILED");
  const result: ZipEntry[] = [];
  const ranges: { offset: number; dataEnd: number }[] = [];
  for (let i = 0; i < count; i++) {
    if (offset + 46 > centralEnd || view.getUint32(offset, true) !== 0x02014b50) throw new ArchiveError("OPEN_FAILED");
    const flags = view.getUint16(offset + 8, true);
    if (flags & 1) throw new ArchiveError("ENCRYPTED");
    const nameLength = view.getUint16(offset + 28, true);
    const next = offset + 46 + nameLength + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true);
    if (next > centralEnd || view.getUint16(offset + 34, true) !== 0) throw new ArchiveError("OPEN_FAILED");
    const nameData = data.subarray(offset + 46, offset + 46 + nameLength);
    const range = localDataRange(view, offset, centralStart, nameData);
    ranges.push(range);
    const rawPath = flags & 0x800 ? new TextDecoder("utf-8", { fatal: true }).decode(nameData) : strFromU8(nameData, true);
    const mode = view.getUint32(offset + 38, true) >>> 16;
    const fileType = mode & 0o170000;
    const directory = rawPath.endsWith("/") || fileType === 0o040000;
    const regular = !fileType || fileType === 0o100000;
    const compression = view.getUint16(offset + 10, true);
    const item = archiveEntry(rawPath, view.getUint32(offset + 24, true), directory, regular);
    result.push({
      ...item, supported: item.supported && (compression === 0 || compression === 8),
      compression, dataStart: range.dataStart, dataEnd: range.dataEnd, crc: view.getUint32(offset + 16, true),
    });
    offset = next;
  }
  if (offset !== centralEnd) throw new ArchiveError("OPEN_FAILED");
  ranges.sort((a, b) => a.offset - b.offset);
  for (let index = 1; index < ranges.length; index++) {
    if (ranges[index].offset < ranges[index - 1].dataEnd) throw new ArchiveError("OPEN_FAILED");
  }
  validateArchiveEntries(result);
  return result;
}

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});
function crc32(data: Uint8Array): number {
  let value = 0xffffffff;
  for (const byte of data) value = crcTable[(value ^ byte) & 255] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
}

export function extractZip(bytes: Uint8Array, entry: ZipEntry): Uint8Array<ArrayBuffer> {
  if (entry.dataEnd > bytes.length) throw new ArchiveError("OPEN_FAILED");
  const compressed = bytes.subarray(entry.dataStart, entry.dataEnd);
  if (entry.compression === 0) {
    if (compressed.length !== entry.size || crc32(compressed) !== entry.crc) throw new ArchiveError("OPEN_FAILED");
    return new Uint8Array(compressed);
  }
  if (entry.compression !== 8) throw new ArchiveError("OPEN_FAILED");
  // A fixed-size inflateSync output can silently truncate a larger stream.
  // Feed bounded blocks and stop on the first excess byte instead.
  const data = new Uint8Array(entry.size);
  let written = 0;
  const inflate = new Inflate((chunk) => {
    if (written + chunk.length > data.length) throw new ArchiveError("LIMIT_EXCEEDED");
    data.set(chunk, written);
    written += chunk.length;
  });
  const block = 8192;
  for (let pos = 0; pos < compressed.length; pos += block) {
    inflate.push(compressed.subarray(pos, pos + block), pos + block >= compressed.length);
  }
  if (written !== entry.size || crc32(data) !== entry.crc) throw new ArchiveError("OPEN_FAILED");
  return data;
}

