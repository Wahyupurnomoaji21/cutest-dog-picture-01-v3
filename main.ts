// cutest-dog-picture-01-v3 — Cutest Dog Picture Showdown entry.
//
// The shipped picture is a photorealistic portrait of a tiny
// chocolate-brown dachshund puppy: huge floppy ears, big dark glossy
// eyes, front paws on the rim of a round wicker basket lined with a
// soft cream knitted blanket, warm golden window light, cozy living
// room melting into bokeh behind it. It was generated as a real-looking
// photograph and stored in this repo as entry.png.
//
// This program does one plain job: hand that exact picture to the
// judge. It reads the stored file, proves it is a whole PNG inside the
// competition gates (no more than 1 MiB, no side longer than 1024 px),
// and writes those same bytes to $MAKEFUN_OUTPUT_DIR/entry.png. No
// drawing, no network, no clock, no randomness — run it twice and the
// output bytes are identical.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The picture that ships with this entry.
const SHIPPED_FILE = "entry.png";

// What the sealed gate allows for the single picture the judge gets:
// at most 1 MiB, no side longer than 1024 px. The judge compares
// pictures two at a time on cuteness, charm, composition, craft and
// originality, and a simple well-lit portrait with one clear subject
// reads better than a crowded scene — so this entry is one puppy,
// one basket, one warm light, nothing else competing for attention.
const GATE = { maxBytes: 1_048_576, maxSide: 1024 } as const;

// The eight bytes every PNG file starts with.
const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

// The twelve bytes every PNG file ends with: zero length, "IEND",
// and its CRC.
const PNG_TRAILER = Buffer.from([
  0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
]);

type PictureSize = { width: number; height: number };

function repoDir(): string {
  // Built from import.meta.url so the program works no matter which
  // directory the grader starts it from; a relative path would break.
  return dirname(fileURLToPath(import.meta.url));
}

function sha256Hex(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function readShippedPicture(): Buffer {
  const path = join(repoDir(), SHIPPED_FILE);
  try {
    return readFileSync(path);
  } catch (cause) {
    const detail = cause instanceof Error ? `: ${cause.message}` : "";
    throw new Error(`shipped picture missing at ${path}${detail}`);
  }
}

function inspectPng(bytes: Buffer): PictureSize {
  // A PNG head is: 8 signature bytes, a 4-byte chunk length, the
  // letters "IHDR", then width and height as big-endian uint32s.
  if (bytes.length < 33) {
    throw new Error("shipped picture is too short to be a PNG");
  }
  if (!bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("shipped picture lacks the PNG signature");
  }
  if (bytes.toString("ascii", 12, 16) !== "IHDR") {
    throw new Error("shipped picture has no IHDR chunk");
  }
  const view = new DataView(
    bytes.buffer,
    bytes.byteOffset,
    bytes.byteLength,
  );
  const width = view.getUint32(16, false);
  const height = view.getUint32(20, false);
  if (width === 0 || height === 0) {
    throw new Error("shipped picture reports a zero dimension");
  }
  if (!bytes.subarray(bytes.length - 12).equals(PNG_TRAILER)) {
    throw new Error("shipped picture has no IEND trailer: truncated?");
  }
  return { width, height };
}

function enforceGates(bytes: Buffer, size: PictureSize): void {
  if (bytes.length > GATE.maxBytes) {
    throw new Error(
      `shipped picture is ${bytes.length} bytes, over the ` +
        `${GATE.maxBytes} byte gate`,
    );
  }
  const longSide = Math.max(size.width, size.height);
  if (longSide > GATE.maxSide) {
    throw new Error(
      `shipped picture is ${size.width}x${size.height}, long side ` +
        `over the ${GATE.maxSide} px gate`,
    );
  }
}

function deliver(bytes: Buffer): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, SHIPPED_FILE);
  writeFileSync(target, bytes);

  // Read the copy back and check the hash: the judge must get exactly
  // the bytes that ship in this repo, nothing added or lost.
  const written = readFileSync(target);
  if (sha256Hex(written) !== sha256Hex(bytes)) {
    throw new Error(`bytes at ${target} differ from the shipped picture`);
  }
  return target;
}

function run(): void {
  const picture = readShippedPicture();
  const size = inspectPng(picture);
  enforceGates(picture, size);
  const target = deliver(picture);
  // Print the digest so the check step can confirm the judge received
  // exactly the bytes that ship in this repo.
  console.log(
    `cutest-dog-picture-01-v3: wrote ${target} ` +
      `(${size.width}x${size.height}, ${picture.length} bytes, ` +
      `sha256 ${sha256Hex(picture)})`,
  );
}

try {
  run();
} catch (error) {
  console.error(
    `cutest-dog-picture-01-v3: ${
      error instanceof Error ? error.message : error
    }`,
  );
  process.exit(1);
}
