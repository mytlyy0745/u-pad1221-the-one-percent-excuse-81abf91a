// Entry program for the make.fun competition "u-pad1221-the-one-percent-excuse-81abf91a".
// Reads entry.txt (one line), enforces the competition gate, and writes it
// byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// Node 22+, standard library only. Deterministic: no network, no randomness.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

const bytes = readFileSync(entryPath);
let text: string;
try {
  text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
} catch {
  fail("entry.txt is not valid UTF-8");
}

if (text.length === 0) fail("entry.txt is empty");
if (text.length > MAX_CHARS) {
  fail(`entry is ${text.length} characters, over the ${MAX_CHARS} cap`);
}
if (text.trim().length === 0) fail("entry is only white space");
if (text.includes("\n") || text.includes("\r")) {
  fail("entry must be a single line with no newline");
}
if (text !== text.trim()) fail("entry has leading or trailing white space");
if (MAX_WORDS > 0) {
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words > MAX_WORDS) {
    fail(`entry is ${words} words, over the ${MAX_WORDS}-word cap`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, bytes);

const written = readFileSync(outPath);
if (!written.equals(bytes)) {
  fail("output does not match entry.txt byte for byte");
}

console.log(`ok: wrote ${bytes.length} bytes to ${outPath}`);
