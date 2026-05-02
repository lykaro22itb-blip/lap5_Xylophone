import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'assets', 'sounds');
fs.mkdirSync(outDir, { recursive: true });

/** Tần số quãng tám thứ 4: Đô, Rê, Mi, Pha, Son, La, Si (Hz) */
const NOTES = [
  { name: 'c4', freq: 261.63 },
  { name: 'd4', freq: 293.66 },
  { name: 'e4', freq: 329.63 },
  { name: 'f4', freq: 349.23 },
  { name: 'g4', freq: 392.0 },
  { name: 'a4', freq: 440.0 },
  { name: 'b4', freq: 493.88 },
];

function writeWav(filePath, frequency, durationSec = 0.45) {
  const sampleRate = 22050;
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  const amplitude = 0.35;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const decay = Math.exp((-4 * t) / durationSec);
    const sample = amplitude * Math.sin(2 * Math.PI * frequency * t) * decay;
    const s = Math.max(-1, Math.min(1, sample));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
}

for (const { name, freq } of NOTES) {
  writeWav(path.join(outDir, `${name}.wav`), freq);
  console.log('Wrote', name + '.wav');
}
