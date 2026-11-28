// charts.js — grafik digambar di canvas dari data yang dihitung store.js.
// Tanpa pustaka luar: donat per kategori dan batang tren bulanan.
import { rupiah } from './format.js';

const PALETTE = ['#1e6b4a', '#2f7fb8', '#b7791f', '#7a4fa3', '#c65d3a', '#3a9e8f', '#a34d7a', '#6b7c5e'];

function setupCanvas(canvas, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 600;
  const height = cssHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.font = '12px system-ui, sans-serif';
  return { ctx, width, height };
}

// Donat: porsi tiap kategori dari total pengeluaran bulan itu.
export function drawDonut(canvas, entries) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  const total = entries.reduce((s, e) => s + e.value, 0);
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#5d6f66';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada pengeluaran bulan ini', width / 2, height / 2);
    return;
  }
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) / 2 - 14;
  let angle = -Math.PI / 2;
  entries.forEach((e, i) => {
    const sweep = (e.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = PALETTE[i % PALETTE.length];
    ctx.fill();
    angle += sweep;
  });
  // Lubang tengah + total di tengah.
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = '#22302a';
  ctx.textAlign = 'center';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(rupiah(total), cx, cy - 2);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#5d6f66';
  ctx.fillText('total belanja', cx, cy + 16);
}

// Batang: pemasukan vs pengeluaran per bulan (tiga bulan terakhir).
export function drawTrend(canvas, months) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  ctx.clearRect(0, 0, width, height);
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.spending]));
  const padL = 8;
  const padB = 34;
  const plotH = height - padB - 18;
  const slot = (width - padL * 2) / months.length;
  const barW = Math.min(34, slot / 3);
  ctx.textAlign = 'center';
  months.forEach((m, i) => {
    const x0 = padL + i * slot + slot / 2;
    const hIn = (m.income / max) * plotH;
    const hOut = (m.spending / max) * plotH;
    ctx.fillStyle = '#1e6b4a';
    ctx.fillRect(x0 - barW - 3, height - padB - hIn, barW, hIn);
    ctx.fillStyle = '#c65d3a';
    ctx.fillRect(x0 + 3, height - padB - hOut, barW, hOut);
    ctx.fillStyle = '#22302a';
    ctx.fillText(m.label, x0, height - 18);
    ctx.fillStyle = '#5d6f66';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`${Math.round(m.income / 1000000)} jt`, x0 - barW / 2 - 3, height - padB - hIn - 5);
    ctx.fillText(`${Math.round(m.spending / 1000000)} jt`, x0 + barW / 2 + 3, height - padB - hOut - 5);
    ctx.font = '12px system-ui, sans-serif';
  });
  // Keterangan warna ada di teks HTML di bawah grafik, bukan di dalam canvas,
  // supaya label angka di atas batang tidak pernah bertabrakan dengan legenda.
  ctx.strokeStyle = '#d9e2db';
  ctx.beginPath();
  ctx.moveTo(padL, height - padB);
  ctx.lineTo(width - padL, height - padB);
  ctx.stroke();
}
