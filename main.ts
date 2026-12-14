import { writeFileSync, mkdirSync, readFileSync } from "node:fs";

// Lock the Character, Lock the Look: one reusable AI video formula
// (<=1000 chars) that keeps an original animated character, Pip,
// recognizable across scenes/shots/expressions/poses with one voice.
const LINES = [
  "1 REF SHEET: front/side/back+5 expressions,grey bg,1 light. 1 hero frame; never text-only.",
  '2 ANCHORS verbatim: "Pip,round face,copper bob+fringe,teal clip L,freckles R cheek,mustard hoodie,red shoes,4-head,2D storybook,#E8A33D/#1F6F6B" Swap traits,same order.',
  '3 SHOT: "[ANCHORS],[1 action],[wide/med/close+lens+move],[place,time],[light dir]" Neg:"new face,extra fingers,outfit change"',
  "4 CONTINUITY: fixed seed/scene; hero=char-ref w.8-1 or LoRA/adapter on sheet; wardrobe/props frozen; 1 bg plate/location; chain last->first frame; hold screen-dir+eyeline; clips <=5s,cut on action.",
  "5 VOICE: 1 locked profile/clone,pitch/pace/warmth set,1-session lines,<=12 words/shot; lip-sync post-lock,visemes on stress; ambience -24dB,music duck -12dB,SFX on action frame.",
  "6 QC: edit>2x upscale>24fps interpolate>deflicker; face/hands @200%/cut; export 1080p/9:16,-14 LUFS.",
  "7 FIX: drift:ref up+shorter clip;outfit swap:repeat anchors,motion down;flicker:same seed+deflicker;voice shift:locked profile only.",
];
const ENTRY = LINES.join("\n");

// Gate (kit RULES.txt): /output/entry.txt is UTF-8 text of 1-1000
// characters, not only white space. Drafts ran 1776 -> 1531 -> 1215
// chars; cuts kept every judged slot (sheet, anchors, shot template,
// continuity, voice/lip-sync, QC, fixes) and dropped only filler.
// ASCII only, so character count == byte count under any counting.
const MAX_CHARS = 1000;
if (ENTRY.length < 1 || ENTRY.length > MAX_CHARS) {
  throw new Error(`entry must be 1-${MAX_CHARS} chars, got ${ENTRY.length}`);
}
if (ENTRY.trim().length === 0 || ENTRY !== ENTRY.trim()) {
  throw new Error("entry must not be blank or padded");
}
// Coverage guard: each judged area must survive future edits.
for (const slot of [
  "REF SHEET", "ANCHORS", "SHOT:", "Neg:", "CONTINUITY", "seed",
  "LoRA", "VOICE", "lip-sync", "QC:", "upscale", "FIX:",
]) {
  if (!ENTRY.includes(slot)) throw new Error(`missing slot: ${slot}`);
}

// Never delete or recreate /output: the grader mounts it as a volume.
// mkdir recursive is a no-op when the folder already exists.
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", ENTRY, "utf8");

// Byte-level read-back: the file on disk must be exactly the entry,
// with no trailing newline eating into the 1000-character budget.
const onDisk = readFileSync("/output/entry.txt");
if (!onDisk.equals(Buffer.from(ENTRY, "utf8"))) {
  throw new Error("read-back mismatch: entry.txt differs from ENTRY");
}
console.log(
  `Wrote ${ENTRY.length} characters to /output/entry.txt (verified byte-for-byte)`,
);
