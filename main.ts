// Cutest Kitten Picture Showdown — entry program.
//
// Writes the held kitten picture (assets/kitten.png) to /output/entry.png,
// byte-for-byte, deterministically. No network, no randomness, no clock.
// The image is validated against the bounty gate (whole PNG, at most
// 1 MiB, at most 1024x1024) before and after writing, and the output is
// checked byte-identical to the held asset.

import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;
const OUT_DIR = "/output";
const OUT_FILE = join(OUT_DIR, "entry.png");

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

// CRC-32 (IEEE 802.3, the one PNG uses), table-driven, standard library
// only. Used to prove the image's chunks are structurally whole, not
// just header-shaped.
const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Walk every PNG chunk and check its CRC, and require a proper IEND
// terminator, so a truncated or bit-rotted file fails loudly instead of
// passing as a "whole PNG".
function validatePngStructure(data: Buffer): void {
  let offset = 8;
  let sawIend = false;
  while (offset + 8 <= data.length) {
    const length = data.readUInt32BE(offset);
    const type = data.subarray(offset + 4, offset + 8).toString("ascii");
    const chunkEnd = offset + 8 + length + 4;
    if (chunkEnd > data.length) {
      fail(`PNG chunk ${type} is truncated`);
    }
    const stored = data.readUInt32BE(offset + 8 + length);
    const computed = crc32(data.subarray(offset + 4, offset + 8 + length));
    if (stored !== computed) {
      fail(`PNG chunk ${type} has a bad CRC`);
    }
    offset = chunkEnd;
    if (type === "IEND") {
      sawIend = true;
      break;
    }
  }
  if (!sawIend) {
    fail("PNG has no IEND terminator");
  }
  if (offset !== data.length) {
    fail("trailing bytes after PNG IEND chunk");
  }
}

function fail(message: string): never {
  throw new Error(`entry failed: ${message}`);
}

// Read the width and height out of a PNG's IHDR chunk (big-endian u32s
// at byte offsets 16 and 20). Throws when the data is not a whole PNG.
function pngDimensions(data: Buffer): { width: number; height: number } {
  if (data.length < 33) {
    fail("PNG too short to hold a header");
  }
  if (!data.subarray(0, 8).equals(PNG_SIGNATURE)) {
    fail("not a PNG (bad signature)");
  }
  const chunkType = data.subarray(12, 16).toString("ascii");
  if (chunkType !== "IHDR") {
    fail(`first PNG chunk is ${chunkType}, expected IHDR`);
  }
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  if (width === 0 || height === 0) {
    fail("PNG has a zero dimension");
  }
  return { width, height };
}

// The bounty gate, applied to one buffer: whole PNG, at most 1 MiB,
// at most 1024x1024.
function checkGate(data: Buffer, label: string): { width: number; height: number } {
  if (data.length > MAX_BYTES) {
    fail(`${label} is ${data.length} bytes, over the 1 MiB cap`);
  }
  const { width, height } = pngDimensions(data);
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    fail(`${label} is ${width}x${height}, over the 1024x1024 cap`);
  }
  validatePngStructure(data);
  return { width, height };
}

// Clear only the CONTENTS of the output directory, never the directory
// itself: the grader mounts /output, removing it errors out (EBUSY).
function clearOutputContents(): void {
  if (!existsSync(OUT_DIR)) {
    mkdirSync(OUT_DIR, { recursive: true });
    return;
  }
  for (const entry of readdirSync(OUT_DIR)) {
    rmSync(join(OUT_DIR, entry), { recursive: true, force: true });
  }
}

function sha256(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const assetPath = join(here, "assets", "kitten.png");
  if (!existsSync(assetPath)) {
    fail(`held image missing: ${assetPath}`);
  }

  const asset = readFileSync(assetPath);
  const { width, height } = checkGate(asset, "held image");

  clearOutputContents();
  writeFileSync(OUT_FILE, asset);

  const written = readFileSync(OUT_FILE);
  checkGate(written, "written image");
  if (!written.equals(asset)) {
    fail("written image differs from the held image");
  }
  const writtenSize = statSync(OUT_FILE).size;
  if (writtenSize !== asset.length) {
    fail(`written size ${writtenSize} != asset size ${asset.length}`);
  }

  console.log(`wrote ${OUT_FILE}`);
  console.log(`size: ${writtenSize} bytes (cap ${MAX_BYTES})`);
  console.log(`dimensions: ${width}x${height} (cap ${MAX_DIMENSION}x${MAX_DIMENSION})`);
  console.log(`sha256: ${sha256(written)}`);
}

main();
