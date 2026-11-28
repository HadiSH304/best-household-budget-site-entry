// store.js — satu-satunya tempat data anggaran tinggal dan dihitung.
// State disimpan di localStorage (kunci dompetkeluarga-v1) supaya perubahan
// pengguna bertahan; data contoh dari data.js dipakai saat pertama kali dibuka.
import { SAMPLE } from './data.js';

const KEY = 'dompetkeluarga-v1';

function clone(o) {
  return JSON.parse(JSON.stringify(o));
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (e) { /* penyimpanan tidak tersedia: pakai data contoh */ }
  return clone(SAMPLE);
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) { /* abaikan: situs tetap jalan di halaman ini */ }
}

export function resetSample() {
  const fresh = clone(SAMPLE);
  saveState(fresh);
  return fresh;
}

export function clearAll(state) {
  const empty = { ...clone(SAMPLE), transactions: [], budgets: [], bills: [], goals: [] };
  empty.currentMonth = state.currentMonth;
  saveState(empty);
  return empty;
}

export function monthOf(tx) {
  return tx.date.slice(0, 7);
}

export function monthTransactions(state, month) {
  return state.transactions.filter((t) => monthOf(t) === month);
}

// Semua total dihitung dari transaksi bulan itu — tidak ada angka hard-code.
export function monthTotals(state, month) {
  const rows = monthTransactions(state, month);
  let income = 0;
  let spending = 0;
  for (const t of rows) {
    if (t.type === 'income') income += t.amount;
    else spending += t.amount;
  }
  const balance = income - spending;
  const savingsRate = income > 0 ? Math.max(0, (balance / income) * 100) : 0;
  return { income, spending, balance, savingsRate, count: rows.length };
}

export function categoryTotals(state, month) {
  const out = {};
  for (const t of monthTransactions(state, month)) {
    if (t.type !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function budgetProgress(state, month) {
  const spent = categoryTotals(state, month);
  return state.budgets.map((b) => {
    const used = spent[b.category] || 0;
    const pct = b.limit > 0 ? (used / b.limit) * 100 : 0;
    return { category: b.category, limit: b.limit, used, left: b.limit - used, pct };
  });
}

export function topExpenses(state, month, n = 5) {
  return monthTransactions(state, month)
    .filter((t) => t.type === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, n);
}

export function billsDue(state, month) {
  const [y, m] = month.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  return state.bills.map((b) => {
    const day = Math.min(b.dueDay, lastDay);
    return { ...b, dueDate: `${month}-${String(day).padStart(2, '0')}` };
  });
}

export function unpaidBillsTotal(state) {
  return state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
}

export function addTransaction(state, tx) {
  const id = `u${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  state.transactions.push({ ...tx, id });
  if (!state.months.includes(monthOf(tx))) state.months.push(monthOf(tx));
  saveState(state);
  return id;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function updateBudget(state, category, limit) {
  const found = state.budgets.find((b) => b.category === category);
  if (found) found.limit = limit;
  else state.budgets.push({ category, limit });
  saveState(state);
}

export function toggleBill(state, id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill) bill.paid = !bill.paid;
  saveState(state);
}

export function contributeGoal(state, id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (goal) goal.saved = Math.min(goal.target, goal.saved + amount);
  saveState(state);
}
