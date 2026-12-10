// Writes src-tauri/resources/chime.wav: a soft two-note chime, 16-bit mono PCM.
// The app plays it itself so Focus assist cannot silence an alert (ADR 0015).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sampleRate = 44_100;
const durationSeconds = 1.4;
const notes = [
  { frequency: 659.25, startSeconds: 0 },
  { frequency: 880, startSeconds: 0.22 },
];

function noteSample(note, timeSeconds) {
  const elapsed = timeSeconds - note.startSeconds;
  if (elapsed < 0) {
    return 0;
  }
  const attack = Math.min(1, elapsed / 0.008);
  const envelope = attack * Math.exp(-elapsed * 3.2);
  const fundamental = Math.sin(2 * Math.PI * note.frequency * elapsed);
  const overtone = 0.25 * Math.sin(2 * Math.PI * note.frequency * 2 * elapsed);
  return envelope * (fundamental + overtone);
}

const sampleCount = Math.round(sampleRate * durationSeconds);
const pcm = Buffer.alloc(sampleCount * 2);
for (let sampleIndex = 0; sampleIndex < sampleCount; sampleIndex++) {
  const timeSeconds = sampleIndex / sampleRate;
  const mixed = notes.reduce((sum, note) => sum + noteSample(note, timeSeconds), 0) * 0.32;
  const clamped = Math.max(-1, Math.min(1, mixed));
  pcm.writeInt16LE(Math.round(clamped * 32_767), sampleIndex * 2);
}

const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + pcm.length, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(sampleRate, 24);
header.writeUInt32LE(sampleRate * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(pcm.length, 40);

const here = path.dirname(fileURLToPath(import.meta.url));
const output = path.resolve(here, "..", "src-tauri", "resources", "chime.wav");
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, Buffer.concat([header, pcm]));
console.warn(`wrote ${output} (${header.length + pcm.length} bytes)`);
