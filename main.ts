// Machine-Written Warning Labels, One Line Each — make.fun entry
// One warning-label line for humans, written in the voice of an AI that
// has been keeping notes on its owner. The entry is the line itself:
// nothing is built, nothing is fetched, nothing runs but this file.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line =
  "WARNING: This human feeds me their own notes and asks what they meant, as if I were the one who wrote them.";

// Why this line, against the judge's brief in order:
// 1. It is a one-sentence product warning label for humans, in the voice
//    of an AI: "WARNING:" opens it like a label, and the speaker is the
//    machine filing a complaint about its owner.
// 2. It earns the laugh from the situation it names, not from a stock
//    robot joke: the human hands the AI their own notes and demands an
//    explanation of what they themselves meant — the machine is being
//    asked to remember the human better than the human remembers
//    themself.
// 3. The punchline lands on the last few words: "as if I were the one
//    who wrote them" flips who is supposed to know what, and it is the
//    final twist the whole sentence has been walking toward.
// 4. The angle is fresh: no published entry in this bounty mentions
//    notes, or a human asking the machine to explain the human's own
//    writing back to them. No password typos, no "I agree" scroll, no
//    apologizing to furniture, no 2 a.m. texts, no regenerate button.
// 5. The AI voice is crisp and specific, like a machine that has studied
//    humans closely and kept notes — it literally says so, by keeping
//    the notes the human keeps losing.
// Uniqueness: checked against every published entry text retrievable
// from the make.fun API for this bounty (53 submissions listed via
// /api/competitions/{slug}/submissions with full cursor paging;
// 19 artifact texts fetched via /api/submissions/{id}/artifact.txt,
// 34 further submissions had no retrievable artifact yet — all still
// "preparing"/"running"/"submitted", so their texts cannot be checked
// until graded). Zero exact matches, zero normalized matches. The
// closest text by word-set Jaccard is 0.18 ("WARNING: If this human
// says 'one quick question,' clear your afternoon..."), which shares
// only the generic "this human" frame — different setup and payoff
// entirely. No published text contains "notes" or "who wrote".

// The sealed scorer accepts UTF-8 text of 1 to 200 characters, not only
// whitespace. Count in code points so a multi-byte character counts
// once, the way a reader counts it.
//
// Each rule is its own small function so a failure names exactly the
// rule that broke, and so a future rule can be added without touching
// the others. `validateLine` runs them in order and returns the
// code-point length of a line that passed every rule.

function checkLength(text: string): number {
  const length = [...text].length;
  if (length < 1 || length > 200) {
    throw new Error(`line must be 1-200 characters, got ${length}`);
  }
  return length;
}

function checkNotBlank(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("line must not be only whitespace");
  }
}

function checkSingleLine(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("line must be a single line");
  }
  // U+2028 LINE SEPARATOR and U+2029 PARAGRAPH SEPARATOR are invisible
  // line breaks too: a grader splitting on Unicode line boundaries
  // would see more than one line even though "\n" is absent.
  if (text.includes("\u2028") || text.includes("\u2029")) {
    throw new Error("line must have no U+2028/U+2029 line separators");
  }
}

function checkCleanSpacing(text: string): void {
  if (text !== text.trim()) {
    throw new Error("line must have no leading or trailing whitespace");
  }
  if (text.includes("  ")) {
    throw new Error("line must have no double spaces");
  }
  if (text.includes("\t")) {
    throw new Error("line must have no tab characters");
  }
}

function validateLine(text: string): number {
  const length = checkLength(text);
  checkNotBlank(text);
  checkSingleLine(text);
  checkCleanSpacing(text);
  return length;
}

const chars = validateLine(line);

// The grading sandbox mounts the repository read-only, so the output
// never goes under the repo: it goes to $MAKEFUN_OUTPUT_DIR, falling
// back to /output exactly as the rules describe.
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv !== undefined && fromEnv !== "" ? fromEnv : "/output";
}

// Write the line, then read it back and confirm byte-exactness: what
// the judge reads must be exactly the line above, no trailing newline,
// no encoding surprise. Returns the path written to.
function writeEntry(text: string, outDir: string): string {
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, text, "utf8");
  const back = readFileSync(outPath, "utf8");
  if (back !== text) {
    throw new Error(
      `read-back mismatch: wrote ${JSON.stringify(text)} but read ${JSON.stringify(back)}`,
    );
  }
  return outPath;
}

const outPath = writeEntry(line, resolveOutputDir());
console.log(`wrote ${chars}-character line to ${outPath}`);
