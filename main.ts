// "Users Are Tweeting" — a three-word production outage alert.
//
// The form is the joke's engine: three blunt words of alert, then a
// quiet parenthetical that reframes everything. "Users Are Tweeting"
// sounds, for half a second, like a marketing win. The reason —
// "(that's how we found out)" — reveals the monitoring stack, the
// dashboards, and the on-call rotation all lost to a stranger with a
// phone and a screenshot. Every engineer has lived some version of
// learning about their own outage from the public timeline; the alert
// just says it in the flat tone of a status page that has given up
// pretending otherwise.
//
// Gate rules enforced below: one line, 1-140 characters, exactly three
// words before the parenthesis, and a non-empty parenthetical reason.
// Node standard library only, fully deterministic.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ALERT = "Users Are Tweeting";
const REASON = "that's how we found out";
const ENTRY = `${ALERT} (${REASON})`;

const MAX_LENGTH = 140;

function checkGate(entry: string): void {
  if (entry.length < 1 || entry.length > MAX_LENGTH) {
    throw new Error(`gate: ${entry.length} characters, must be 1-${MAX_LENGTH}`);
  }
  if (entry.includes("\n") || entry.includes("\r")) {
    throw new Error("gate: entry must be a single line");
  }
  if (entry !== entry.trim()) {
    throw new Error("gate: entry must not have leading or trailing whitespace");
  }
}

function checkForm(alert: string, reason: string): void {
  const words = alert.split(" ").filter((w) => w.length > 0);
  if (words.length !== 3) {
    throw new Error(`form: alert must be exactly three words, got ${words.length}`);
  }
  if (reason.length === 0 || reason !== reason.trim()) {
    throw new Error("form: parenthetical reason must be non-empty and unpadded");
  }
  if (reason.includes("(") || reason.includes(")")) {
    throw new Error("form: reason must not contain its own parentheses");
  }
}

// Voice rules: the alert reads like an official status page (Title
// Case, no punctuation drama), while the reason stays a lowercase
// confession muttered from inside the incident channel. If a future
// edit shouts, adds a full stop, or drops either anchor image — the
// tweeting users, or the humiliating way the team found out — the
// joke is gone, so the program refuses to write it.
function checkVoice(alert: string, reason: string, entry: string): void {
  for (const word of alert.split(" ")) {
    if (!/^[A-Z][a-z]+$/.test(word)) {
      throw new Error(`voice: alert word "${word}" must be plain Title Case`);
    }
  }
  if (!/^[a-z]/.test(reason)) {
    throw new Error("voice: reason must start lowercase, like a confession");
  }
  if (entry.includes("!") || entry.endsWith(".")) {
    throw new Error("voice: no exclamation or full stop; status pages stay flat");
  }
  for (const anchor of ["Tweeting", "found out"]) {
    if (!entry.includes(anchor)) {
      throw new Error(`voice: entry must keep the anchor "${anchor}"`);
    }
  }
}

checkGate(ENTRY);
checkForm(ALERT, REASON);
checkVoice(ALERT, REASON, ENTRY);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), ENTRY, "utf8");
console.log(`entry.txt written to ${outputDir} (${ENTRY.length} chars)`);
console.log(ENTRY);
