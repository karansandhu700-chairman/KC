/* Makes vendor/silero/vad.bin (small whole numbers) from Silero's own weights, for kc-hear.js.
   Get the source: https://raw.githubusercontent.com/snakers4/silero-vad/master/src/silero_vad/data/silero_vad_16k.safetensors
   Run: node scripts/build-hear.mjs silero_vad_16k.safetensors
   Each row of a table is kept as 8-bit numbers with one scale (32-bit); the biases stay exact. The sound-to-frequency table is plain maths and is made in kc-hear.js. */
import { readFileSync, writeFileSync } from "node:fs";
const b = readFileSync(process.argv[2]), n = Number(b.readBigUInt64LE(0)), head = JSON.parse(b.subarray(8, 8 + n)), get = k => { const [a, z] = head[k].data_offsets; return new Float32Array(new Uint8Array(b.subarray(8 + n + a, 8 + n + z)).buffer); };
/* the frequency table must be the one kc-hear.js makes, or the numbers would be wrong without a sound */
const st = get("stft_conv.weight"); let off = 0; for (let k = 0; k < 129; k++) for (let i = 0; i < 256; i++) { const w = .5 - .5 * Math.cos(2 * Math.PI * i / 256), a = 2 * Math.PI * k * i / 256; off = Math.max(off, Math.abs(st[k * 256 + i] - w * Math.cos(a)), Math.abs(Math.abs(st[(k + 129) * 256 + i]) - Math.abs(w * Math.sin(a)))); }
if (off > 1e-4) throw new Error("another frequency table: " + off);
const parts = [], T = [["conv1", 128, 387], ["conv2", 64, 384], ["conv3", 64, 192], ["conv4", 128, 192]], row = (w, rows, cols) => { const s = new Float32Array(rows), q = new Int8Array(rows * cols); for (let r = 0; r < rows; r++) { let m = 0; for (let c = 0; c < cols; c++) m = Math.max(m, Math.abs(w[r * cols + c])); s[r] = m / 127 || 1; for (let c = 0; c < cols; c++) q[r * cols + c] = Math.round(w[r * cols + c] / s[r]); } parts.push(Buffer.from(s.buffer), Buffer.from(q.buffer)); }, plain = f => parts.push(Buffer.from(f.buffer));
for (const [k, r, c] of T) { row(get(k + ".weight"), r, c); plain(get(k + ".bias")); }
const ih = get("lstm_cell.bias_ih"), hh = get("lstm_cell.bias_hh"); row(get("lstm_cell.weight_ih"), 512, 128); row(get("lstm_cell.weight_hh"), 512, 128); plain(ih.map((x, i) => x + hh[i])); plain(get("final_conv.weight")); plain(get("final_conv.bias"));
const out = Buffer.concat(parts); writeFileSync(new URL("../vendor/silero/vad.bin", import.meta.url), out); console.log("vendor/silero/vad.bin", out.length, "bytes, frequency table off by", off);
