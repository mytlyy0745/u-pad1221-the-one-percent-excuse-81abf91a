// Entry program for the make.fun competition "u-pad1221-the-one-percent-excuse-81abf91a".
// Reads entry.txt (one line), enforces the competition gate, and writes it
// byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// Node 22+, standard library only. Deterministic: no network, no randomness.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 200;
const MAX_WORDS = 0; // 0 = no word cap for this competition

const here = dirname(fileURLToPath(import.meta.url));
const entryPath = join(here, "entry.txt");

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

// Improvement B: validate the gate BEFORE writing. All gate checks live in
// this one function, which runs before any output directory is created or
// any file is written, so a violating entry.txt fails fast with a clear
// message and leaves no partial output behind.
function validateEntry(text: string): void {
  if (text.length === 0) fail("entry.txt is empty");
  if (text.length > MAX_CHARS) {
    fail(`entry is ${text.length} characters, over the ${MAX_CHARS} cap`);
  }
  if (text.trim().length === 0) fail("entry is only white space");
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line with no newline");
  }
  if (text !== text.trim()) fail("entry has leading or trailing white space");
  // Control characters (other than the newline forms already rejected above)
  // must never reach the output: they are invisible and break single-line
  // rendering of the entry.
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    fail("entry contains control characters");
  }
  if (MAX_WORDS > 0) {
    const words = text.split(/\s+/).filter(Boolean).length;
    if (words > MAX_WORDS) {
      fail(`entry is ${words} words, over the ${MAX_WORDS}-word cap`);
    }
  }
}

const bytes = readFileSync(entryPath);
let text: string;
try {
  text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
} catch {
  fail("entry.txt is not valid UTF-8");
}

// Gate validated up front, before any output side effect.
validateEntry(text);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");

// Improvement A: verify the output file's parent directory exists (create it
// if missing) BEFORE writing, and fail fast with a clear message if the path
// is blocked: a file where the parent directory should be, or a directory
// where the output file should be.
const parentDir = dirname(outPath);
if (existsSync(parentDir) && !statSync(parentDir).isDirectory()) {
  fail(`output parent ${parentDir} exists but is not a directory`);
}
mkdirSync(parentDir, { recursive: true });
if (!statSync(parentDir).isDirectory()) {
  fail(`output parent ${parentDir} is not a directory after creation`);
}
if (existsSync(outPath) && statSync(outPath).isDirectory()) {
  fail(`output path ${outPath} exists but is a directory`);
}
writeFileSync(outPath, bytes);

const written = readFileSync(outPath);
if (!written.equals(bytes)) {
  fail("output does not match entry.txt byte for byte");
}

console.log(`ok: wrote ${bytes.length} bytes to ${outPath}`);
