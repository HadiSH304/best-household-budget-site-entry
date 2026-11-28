// views.js — HTML tiap halaman, dibangun dari angka yang dihitung store.js.
// Setiap halaman punya tautan ke halaman lain lewat nav utama; tidak ada
// halaman kosong: semua bagian menampilkan data nyata bulan yang dipilih.
import { rupiah, monthLabel, dateLabel, escapeHtml } from './format.js';
import { CATEGORY_COLORS } from './data.js';
import {
  monthTotals, categoryTotals, budgetProgress, topExpenses,
  billsDue, unpaidBillsTotal, monthTransactions,
} from './store.js';

function monthSelect(state) {
  const options = [...state.months].sort().reverse().map((m) =>
    `<option value="${escapeHtml(m)}" ${m === state.currentMonth ? 'selected' : ''}>${monthLabel(m)}</option>`).join('');
  return `<label class="monthswitch">Bulan <select id="monthSel" aria-label="Pilih bulan">${options}</select></label>`;
}

function pageHead(title, sub, state) {
  return `<div class="pagehead"><div><h1>${escapeHtml(title)}</h1><p class="muted">${sub}</p></div>${monthSelect(state)}</div>`;
}

export function dashboard(state) {
  const m = state.currentMonth;
  const t = monthTotals(state, m);
  const spent = categoryTotals(state, m);
  const entries = Object.entries(spent).map(([category, value]) => ({ category, value }))
    .sort((a, b) => b.value - a.value);
  const budgets = budgetProgress(state, m);
  const over = budgets.filter((b) => b.pct > 100);
  const due = billsDue(state, m).filter((b) => !b.paid);
  const top = topExpenses(state, m, 3);
  const trendMonths = [...state.months].sort().slice(-3).map((mm) => {
    const tt = monthTotals(state, mm);
    return { label: monthLabel(mm).split(' ')[0], income: tt.income, spending: tt.spending };
  });

  const statCards = `
    <section class="grid grid-4" aria-label="Ringkasan bulan ini">
      <div class="card stat"><div class="label">Pemasukan ${monthLabel(m)}</div>
        <div class="value num pos">${rupiah(t.income)}</div>
        <div class="sub">${t.count} transaksi tercatat</div></div>
      <div class="card stat"><div class="label">Pengeluaran</div>
        <div class="value num neg">${rupiah(t.spending)}</div>
        <div class="sub">${entries.length} kategori terpakai</div></div>
      <div class="card stat"><div class="label">Sisa / saldo</div>
        <div class="value num ${t.balance >= 0 ? 'pos' : 'neg'}">${rupiah(t.balance)}</div>
        <div class="sub">${t.balance >= 0 ? 'Masih di jalur hemat' : 'Pengeluaran melebihi pemasukan'}</div></div>
      <div class="card stat"><div class="label">Tingkat tabungan</div>
        <div class="value num">${t.savingsRate.toFixed(1)}%</div>
        <div class="sub">dari pemasukan disisihkan</div></div>
    </section>`;

  const warn = over.length
    ? `<div class="callout warn"><strong>Perhatian:</strong> ${over.map((b) => `${escapeHtml(b.category)} lewat anggaran ${rupiah(-b.left)}`).join('; ')}.
       <a href="#/anggaran">Lihat anggaran</a></div>`
    : `<div class="callout"><strong>Semua anggaran aman.</strong> Tidak ada kategori yang melewati batas bulan ini.</div>`;

  const legend = entries.map((e) => {
    const color = CATEGORY_COLORS[e.category] || '#8a8a8a';
    const pct = t.spending > 0 ? ((e.value / t.spending) * 100).toFixed(0) : 0;
    return `<li><span class="dot" style="background:${color}"></span>${escapeHtml(e.category)} — <span class="num">${rupiah(e.value)}</span> (${pct}%)</li>`;
  }).join('');

  const billsHtml = due.length
    ? due.map((b) => `<li>${escapeHtml(b.name)} — <span class="num">${rupiah(b.amount)}</span>, jatuh tempo ${dateLabel(b.dueDate)}</li>`).join('')
    : '<li>Semua tagihan bulan ini sudah lunas.</li>';

  const goalsHtml = state.goals.map((g) => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    return `<div class="budget-row"><div class="budget-head"><strong>${escapeHtml(g.name)}</strong>
      <span class="num">${rupiah(g.saved)} dari ${rupiah(g.target)} (${pct.toFixed(0)}%)</span></div>
      <div class="bar"><i style="width:${pct.toFixed(1)}%"></i></div></div>`;
  }).join('');

  const topHtml = top.map((x) =>
    `<li>${dateLabel(x.date)} — ${escapeHtml(x.note || x.category)}: <span class="num">${rupiah(x.amount)}</span></li>`).join('');

  return `
    ${pageHead('Dasbor anggaran', `${escapeHtml(state.household)} · semua angka dihitung dari transaksi ${monthLabel(m)}`, state)}
    ${statCards}
    <div style="height:1rem"></div>
    ${warn}
    <section class="grid grid-2">
      <div class="card">
        <h2>Belanja per kategori</h2>
        <div class="chart-wrap"><canvas id="donutChart" aria-label="Grafik donat pengeluaran per kategori"></canvas></div>
        <ul class="legend">${legend}</ul>
      </div>
      <div class="card">
        <h2>Tren tiga bulan</h2>
        <div class="chart-wrap"><canvas id="trendChart" aria-label="Grafik batang pemasukan dan pengeluaran tiga bulan"></canvas></div>
        <p class="muted">Batang hijau pemasukan, batang oranye pengeluaran (angka dalam jutaan rupiah).</p>
      </div>
      <div class="card">
        <h2>Tagihan belum lunas</h2>
        <p>Total belum dibayar: <strong class="num">${rupiah(unpaidBillsTotal(state))}</strong> · <a href="#/tagihan">Kelola tagihan</a></p>
        <ul class="tips">${billsHtml}</ul>
      </div>
      <div class="card">
        <h2>Tujuan menabung</h2>
        ${goalsHtml}
        <p><a href="#/tujuan">Lihat semua tujuan &rarr;</a></p>
        <h3>Pengeluaran terbesar bulan ini</h3>
        <ul class="tips">${topHtml}</ul>
      </div>
    </section>
    <p class="muted" style="margin-top:1rem">Data contoh Keluarga Hartono — tambahkan transaksi sendiri lewat tombol “+ Transaksi”,
    atau hapus semua data dari kaki halaman. Semua perubahan tersimpan di peramban ini.</p>`;
}

export function transactions(state) {
  const m = state.currentMonth;
  const rows = monthTransactions(state, m).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  const t = monthTotals(state, m);
  const list = rows.map((x) => `
    <tr>
      <td class="num">${dateLabel(x.date)}</td>
      <td>${escapeHtml(x.note || '—')}</td>
      <td><span class="chip ${x.type}">${x.type === 'income' ? 'Masuk' : 'Keluar'}</span> ${escapeHtml(x.category)}</td>
      <td class="amount num ${x.type === 'income' ? 'pos' : 'neg'}">${x.type === 'income' ? '+' : '−'}${rupiah(x.amount)}</td>
      <td class="row-actions">
        <button class="btn btn-small" data-edit="${x.id}" type="button">Ubah</button>
        <button class="btn btn-small btn-danger" data-del="${x.id}" type="button">Hapus</button>
      </td>
    </tr>`).join('');
  return `
    ${pageHead('Transaksi', `${rows.length} transaksi di ${monthLabel(m)} · pemasukan ${rupiah(t.income)}, pengeluaran ${rupiah(t.spending)}`, state)}
    <div class="toolbar">
      <div class="field"><label for="fSearch">Cari</label>
        <input id="fSearch" type="search" placeholder="cth. pasar, SPP, bensin"></div>
      <div class="field"><label for="fCat">Kategori</label>
        <select id="fCat"><option value="">Semua kategori</option>
          ${[...new Set(rows.map((r) => r.category))].map((c) => `<option>${escapeHtml(c)}</option>`).join('')}
        </select></div>
      <div class="field"><label for="fKind">Jenis</label>
        <select id="fKind"><option value="">Semua</option><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select></div>
      <button class="btn btn-primary" id="addTx" type="button">+ Tambah transaksi</button>
    </div>
    <div class="card" style="padding:0.2rem 1rem">
      ${rows.length ? `<table>
        <thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th class="amount">Jumlah</th><th></th></tr></thead>
        <tbody id="txBody">${list}</tbody>
      </table>` : `<p class="empty">Belum ada transaksi di ${monthLabel(m)}. Tekan “+ Tambah transaksi” untuk mencatat yang pertama.</p>`}
    </div>`;
}

export function budgets(state) {
  const m = state.currentMonth;
  const rows = budgetProgress(state, m);
  const t = monthTotals(state, m);
  const totalLimit = rows.reduce((s, b) => s + b.limit, 0);
  const html = rows.map((b) => {
    const cls = b.pct > 100 ? 'over' : b.pct > 80 ? 'warn' : '';
    const badge = b.pct > 100
      ? `<span class="badge-over">LEWAT ${rupiah(-b.left)}</span>`
      : `<span class="badge-ok">Sisa ${rupiah(b.left)}</span>`;
    return `<div class="budget-row">
      <div class="budget-head"><strong>${escapeHtml(b.category)}</strong>
        <span><span class="num">${rupiah(b.used)}</span> dari <span class="num">${rupiah(b.limit)}</span> (${b.pct.toFixed(0)}%)${badge}</span></div>
      <div class="bar"><i class="${cls}" style="width:${Math.min(100, b.pct).toFixed(1)}%"></i></div>
      <div class="budget-edit"><label for="limit-${escapeHtml(b.category)}" style="margin:0">Batas baru (Rp)</label>
        <input id="limit-${escapeHtml(b.category)}" type="number" min="0" step="1000" value="${b.limit}" data-limit="${escapeHtml(b.category)}">
        <button class="btn btn-small" type="button" data-save-limit="${escapeHtml(b.category)}">Simpan batas</button>
        <span class="hint">Ubah batas, bilah langsung bergerak.</span></div>
    </div>`;
  }).join('');
  return `
    ${pageHead('Anggaran bulanan', `Total batas semua kategori ${rupiah(totalLimit)} · pengeluaran ${monthLabel(m)} ${rupiah(t.spending)}`, state)}
    <div class="card">${rows.length ? html : '<p class="empty">Belum ada anggaran. Tambahkan transaksi berkategori dulu, atau pulihkan data contoh.</p>'}</div>
    <p class="muted" style="margin-top:0.8rem">Aturan praktis keluarga ini: belanja 50% kebutuhan, 30% keinginan, 20% tabungan.
    Batas di atas mengikuti patokan itu dari pemasukan ${rupiah(t.income)} bulan ini.</p>`;
}

export function bills(state) {
  const m = state.currentMonth;
  const rows = billsDue(state, m);
  const unpaid = rows.filter((b) => !b.paid);
  const paidSum = rows.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaidSum = unpaid.reduce((s, b) => s + b.amount, 0);
  const today = '2026-11-28';
  const html = rows.map((b) => {
    const dueCls = !b.paid && b.dueDate < today ? 'late' : !b.paid && b.dueDate <= '2026-12-02' ? 'soon' : '';
    const dueText = !b.paid && b.dueDate < today
      ? `Terlambat — jatuh tempo ${dateLabel(b.dueDate)}`
      : `Jatuh tempo ${dateLabel(b.dueDate)}`;
    return `<div class="bill">
      <div><strong>${escapeHtml(b.name)}</strong><div class="due ${dueCls}">${dueText}</div></div>
      <div><span class="num">${rupiah(b.amount)}</span>
      <span class="pill ${b.paid ? 'paid' : 'unpaid'}">${b.paid ? 'Lunas' : 'Belum lunas'}</span>
      <button class="btn btn-small" type="button" data-bill="${b.id}">${b.paid ? 'Batalkan lunas' : 'Tandai lunas'}</button></div>
    </div>`;
  }).join('');
  return `
    ${pageHead('Tagihan & pengingat', `Sudah dibayar ${rupiah(paidSum)} · masih menunggu ${rupiah(unpaidSum)}`, state)}
    <div class="card">${rows.length ? html : '<p class="empty">Belum ada tagihan.</p>'}</div>
    <p class="muted" style="margin-top:0.8rem">Tagihan berulang tiap bulan: listrik, air, internet, SPP, BPJS, cicilan, dan iuran RT.
    Tekan “Tandai lunas” saat sudah dibayar — total di atas langsung berubah.</p>`;
}

export function goals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const html = state.goals.map((g) => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    const left = g.target - g.saved;
    return `<div class="goal"><div class="grow">
      <div class="budget-head"><strong>${escapeHtml(g.name)}</strong>
        <span class="num">${rupiah(g.saved)} / ${rupiah(g.target)} (${pct.toFixed(0)}%)</span></div>
      <div class="bar"><i style="width:${pct.toFixed(1)}%"></i></div>
      <p class="muted">${escapeHtml(g.note)} · ${left > 0 ? `kurang ${rupiah(left)} lagi` : 'Tercapai — selamat!'}</p></div>
      <div><button class="btn" type="button" data-goal="${g.id}">+ Tambah dana</button></div>
    </div>`;
  }).join('');
  return `
    ${pageHead('Tujuan menabung', `Total terkumpul ${rupiah(totalSaved)} dari target ${rupiah(totalTarget)}`, state)}
    <div class="card">${state.goals.length ? html : '<p class="empty">Belum ada tujuan menabung.</p>'}</div>
    <p class="muted" style="margin-top:0.8rem">Dana darurat dihitung dari enam bulan pengeluaran pokok keluarga.
    Menambah dana di sini langsung memperbarui bilah dan total di atas.</p>`;
}

export function reports(state) {
  const m = state.currentMonth;
  const t = monthTotals(state, m);
  const spent = categoryTotals(state, m);
  const entries = Object.entries(spent).map(([category, value]) => ({ category, value }))
    .sort((a, b) => b.value - a.value);
  const top = topExpenses(state, m, 5);
  const trendMonths = [...state.months].sort().slice(-3).map((mm) => {
    const tt = monthTotals(state, mm);
    return { label: monthLabel(mm).split(' ')[0], income: tt.income, spending: tt.spending };
  });
  const biggest = entries[0];
  const share = biggest && t.spending > 0 ? ((biggest.value / t.spending) * 100).toFixed(0) : 0;
  const legend = entries.map((e) => {
    const color = CATEGORY_COLORS[e.category] || '#8a8a8a';
    const pct = t.spending > 0 ? ((e.value / t.spending) * 100).toFixed(0) : 0;
    return `<li><span class="dot" style="background:${color}"></span>${escapeHtml(e.category)} — <span class="num">${rupiah(e.value)}</span> (${pct}%)</li>`;
  }).join('');
  const topHtml = top.map((x, i) =>
    `<tr><td>${i + 1}</td><td>${dateLabel(x.date)}</td><td>${escapeHtml(x.note || x.category)}</td><td class="amount num">${rupiah(x.amount)}</td></tr>`).join('');
  return `
    ${pageHead('Laporan', `Ringkasan ${monthLabel(m)} untuk ${escapeHtml(state.household)}`, state)}
    <section class="grid grid-2">
      <div class="card">
        <h2>Pengeluaran per kategori</h2>
        <div class="chart-wrap"><canvas id="donutChart" aria-label="Grafik donat pengeluaran per kategori"></canvas></div>
        <ul class="legend">${legend}</ul>
        ${biggest ? `<p>Kategori terbesar: <strong>${escapeHtml(biggest.category)}</strong> — ${share}% dari semua pengeluaran (${rupiah(biggest.value)}).</p>` : ''}
      </div>
      <div class="card">
        <h2>Tren pemasukan vs pengeluaran</h2>
        <div class="chart-wrap"><canvas id="trendChart" aria-label="Grafik batang pemasukan dan pengeluaran tiga bulan"></canvas></div>
        <p class="muted">Tiga bulan terakhir, dalam jutaan rupiah. Bulan ini keluarga menyisihkan ${t.savingsRate.toFixed(1)}% pemasukan.</p>
        <h3>Lima pengeluaran terbesar</h3>
        <table><thead><tr><th>#</th><th>Tanggal</th><th>Catatan</th><th class="amount">Jumlah</th></tr></thead>
        <tbody>${topHtml}</tbody></table>
      </div>
    </section>
    <div class="card" style="margin-top:1rem">
      <h2>Yang bisa dilakukan bulan depan</h2>
      <ul class="tips">
        <li>Belanja mingguan di pasar rata-rata ${rupiah((spent.Belanja || 0) / 4)} per minggu — tetap di bawah batas ${rupiah(2800000)} sebulan.</li>
        <li>Tagihan yang belum lunas bulan ini: <strong class="num">${rupiah(unpaidBillsTotal(state))}</strong> — lunasi sebelum jatuh tempo di halaman <a href="#/tagihan">Tagihan</a>.</li>
        <li>Dengan tingkat tabungan ${t.savingsRate.toFixed(1)}%, dana darurat ${rupiah(6400000)} dari target ${rupiah(10000000)} bisa penuh dalam beberapa bulan.</li>
      </ul>
    </div>`;
}

export function missing() {
  return `<h1>Halaman tidak ditemukan</h1>
  <p>Halaman yang dicari tidak ada. <a href="#/">Kembali ke dasbor</a>.</p>`;
}
