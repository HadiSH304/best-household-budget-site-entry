// main.js — router hash + penghubung semua kontrol ke store.js.
// Rute: #/ dasbor, #/transaksi, #/anggaran, #/tagihan, #/tujuan, #/laporan.
// window.__shotReady menandai halaman selesai dirender untuk screenshot.
import { CATEGORIES } from './data.js';
import { loadState, saveState, resetSample, clearAll, addTransaction, deleteTransaction,
  updateBudget, toggleBill, contributeGoal, monthTotals, categoryTotals } from './store.js';
import { drawDonut, drawTrend } from './charts.js';
import * as views from './views.js';

const app = document.getElementById('app');
let state = loadState();
let editingId = null;

const $ = (sel, root = document) => root.querySelector(sel);

function currentRoute() {
  const hash = location.hash || '#/';
  const path = hash.replace(/^#\/?/, '').split('?')[0];
  return path === '' ? 'dashboard' : path;
}

function drawCharts() {
  const donut = $('#donutChart');
  if (donut) {
    const spent = categoryTotals(state, state.currentMonth);
    const entries = Object.entries(spent)
      .map(([category, value]) => ({ category, value }))
      .sort((a, b) => b.value - a.value);
    drawDonut(donut, entries);
  }
  const trend = $('#trendChart');
  if (trend) {
    const months = [...state.months].sort().slice(-3).map((mm) => {
      const t = monthTotals(state, mm);
      return { label: mm.split('-')[1] === '09' ? 'Sep' : mm.split('-')[1] === '10' ? 'Okt' : 'Nov',
        income: t.income, spending: t.spending };
    });
    drawTrend(trend, months);
  }
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  const pages = {
    dashboard: views.dashboard,
    transaksi: views.transactions,
    anggaran: views.budgets,
    tagihan: views.bills,
    tujuan: views.goals,
    laporan: views.reports,
  };
  const page = pages[route] || views.missing;
  document.title = `${route === 'dashboard' ? 'Dasbor' : route[0].toUpperCase() + route.slice(1)} | DompetKeluarga`;
  app.innerHTML = page(state);
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === route || (route === 'dashboard' && a.dataset.nav === 'dashboard'));
  });
  wirePage(route);
  drawCharts();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wirePage(route) {
  const monthSel = $('#monthSel');
  if (monthSel) {
    monthSel.addEventListener('change', () => {
      state.currentMonth = monthSel.value;
      saveState(state);
      render();
    });
  }
  if (route === 'transaksi') wireTransactions();
  if (route === 'anggaran') wireBudgets();
  if (route === 'tagihan') wireBills();
  if (route === 'tujuan') wireGoals();
}

function wireTransactions() {
  const search = $('#fSearch');
  const cat = $('#fCat');
  const kind = $('#fKind');
  const body = $('#txBody');
  if (!body) return;
  const rows = [...body.querySelectorAll('tr')];
  const apply = () => {
    const q = (search.value || '').toLowerCase();
    const c = cat.value;
    const k = kind.value;
    rows.forEach((tr) => {
      const text = tr.textContent.toLowerCase();
      const catCell = tr.children[2].textContent;
      const isIncome = tr.querySelector('.chip').classList.contains('income');
      const ok = (!q || text.includes(q))
        && (!c || catCell.includes(c))
        && (!k || (k === 'income') === isIncome);
      tr.style.display = ok ? '' : 'none';
    });
  };
  search.addEventListener('input', apply);
  cat.addEventListener('change', apply);
  kind.addEventListener('change', apply);
  $('#addTx').addEventListener('click', () => openTxDialog(null));
  body.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      if (confirm('Hapus transaksi ini?')) {
        deleteTransaction(state, del.dataset.del);
        render();
      }
      return;
    }
    const edit = e.target.closest('[data-edit]');
    if (edit) openTxDialog(edit.dataset.edit);
  });
}

function wireBudgets() {
  app.querySelectorAll('[data-save-limit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const catName = btn.dataset.saveLimit;
      const input = $(`[data-limit="${CSS.escape(catName)}"]`);
      const value = Number(input.value);
      if (!Number.isFinite(value) || value < 0) {
        input.focus();
        return;
      }
      updateBudget(state, catName, Math.round(value));
      render();
    });
  });
}

function wireBills() {
  app.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleBill(state, btn.dataset.bill);
      render();
    });
  });
}

function wireGoals() {
  const dialog = $('#goalDialog');
  app.querySelectorAll('[data-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const goal = state.goals.find((g) => g.id === btn.dataset.goal);
      if (!goal) return;
      $('#goalDialogText').textContent = `${goal.name}: sudah Rp ${goal.saved.toLocaleString('id-ID')} dari target Rp ${goal.target.toLocaleString('id-ID')}.`;
      $('#gAmount').value = '';
      $('#goalFormErr').hidden = true;
      dialog.dataset.goalId = goal.id;
      dialog.showModal();
    });
  });
  $('#goalCancel').addEventListener('click', () => dialog.close());
  $('#goalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Number($('#gAmount').value);
    if (!Number.isFinite(amount) || amount <= 0) {
      const err = $('#goalFormErr');
      err.textContent = 'Masukkan jumlah dana yang valid (lebih dari Rp 0).';
      err.hidden = false;
      return;
    }
    contributeGoal(state, dialog.dataset.goalId, Math.round(amount));
    dialog.close();
    render();
  });
}

// --- Dialog tambah/ubah transaksi ---
const txDialog = $('#txDialog');
const txForm = $('#txForm');

function fillCategoryOptions(type) {
  const sel = $('#fCategory');
  sel.innerHTML = CATEGORIES[type].map((c) => `<option>${c}</option>`).join('');
}

function openTxDialog(id) {
  editingId = id;
  const tx = id ? state.transactions.find((t) => t.id === id) : null;
  $('#txDialogTitle').textContent = tx ? 'Ubah transaksi' : 'Tambah transaksi';
  $('#txFormErr').hidden = true;
  if (tx) {
    $('#fType').value = tx.type;
    fillCategoryOptions(tx.type);
    $('#fAmount').value = tx.amount;
    $('#fCategory').value = tx.category;
    $('#fDate').value = tx.date;
    $('#fNote').value = tx.note || '';
  } else {
    $('#fType').value = 'expense';
    fillCategoryOptions('expense');
    $('#fAmount').value = '';
    $('#fDate').value = `${state.currentMonth}-28`;
    $('#fNote').value = '';
  }
  txDialog.showModal();
}

$('#fType').addEventListener('change', () => fillCategoryOptions($('#fType').value));
$('#txCancel').addEventListener('click', () => txDialog.close());
txForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const amount = Number($('#fAmount').value);
  const date = $('#fDate').value;
  const err = $('#txFormErr');
  if (!Number.isFinite(amount) || amount <= 0) {
    err.textContent = 'Masukkan jumlah yang valid (lebih dari Rp 0).';
    err.hidden = false;
    return;
  }
  if (!date) {
    err.textContent = 'Pilih tanggal transaksi.';
    err.hidden = false;
    return;
  }
  const tx = {
    type: $('#fType').value,
    category: $('#fCategory').value,
    amount: Math.round(amount),
    date,
    note: $('#fNote').value.trim(),
  };
  if (editingId) {
    const old = state.transactions.find((t) => t.id === editingId);
    if (old) Object.assign(old, tx);
    saveState(state);
  } else {
    addTransaction(state, tx);
  }
  state.currentMonth = tx.date.slice(0, 7);
  saveState(state);
  txDialog.close();
  render();
});

$('#addQuick').addEventListener('click', () => openTxDialog(null));
$('#resetSample').addEventListener('click', () => {
  if (confirm('Kembalikan semua data contoh? Perubahan Anda akan hilang.')) {
    state = resetSample();
    render();
  }
});
$('#clearAll').addEventListener('click', () => {
  if (confirm('Hapus SEMUA data (transaksi, anggaran, tagihan, tujuan)?')) {
    state = clearAll(state);
    render();
  }
});

window.addEventListener('hashchange', render);
render();
