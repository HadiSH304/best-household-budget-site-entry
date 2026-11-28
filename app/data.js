// Data contoh Keluarga Hartono — satu rumah tangga di Jakarta, November 2026.
// Semua angka di halaman dihitung dari data ini oleh store.js; tidak ada angka
// tampilan yang ditulis tangan di tempat lain.
export const CATEGORIES = {
  income: ['Gaji', 'Usaha sampingan', 'Lainnya'],
  expense: ['Belanja', 'Transport', 'Utilitas', 'Sekolah', 'Makan di luar', 'Kesehatan', 'Hiburan', 'Rumah tangga'],
};

export const CATEGORY_COLORS = {
  Belanja: '#1e6b4a',
  Transport: '#2f7fb8',
  Utilitas: '#b7791f',
  Sekolah: '#7a4fa3',
  'Makan di luar': '#c65d3a',
  Kesehatan: '#3a9e8f',
  Hiburan: '#a34d7a',
  'Rumah tangga': '#6b7c5e',
  Gaji: '#1e6b4a',
  'Usaha sampingan': '#2f7fb8',
  Lainnya: '#8a8a8a',
};

function tx(id, date, type, category, amount, note) {
  return { id, date, type, category, amount, note };
}

export const SAMPLE = {
  household: 'Keluarga Hartono',
  months: ['2026-09', '2026-10', '2026-11'],
  currentMonth: '2026-11',
  transactions: [
    // --- November 2026: bulan berjalan, data lengkap ---
    tx('t01', '2026-11-01', 'income', 'Gaji', 12500000, 'Gaji bulanan — Ayah'),
    tx('t02', '2026-11-01', 'income', 'Gaji', 4200000, 'Gaji bulanan — Ibu (paruh waktu)'),
    tx('t03', '2026-11-02', 'expense', 'Belanja', 486000, 'Belanja mingguan di pasar'),
    tx('t04', '2026-11-02', 'expense', 'Transport', 150000, 'Bensin motor seminggu'),
    tx('t05', '2026-11-03', 'expense', 'Sekolah', 850000, 'SPP anak pertama'),
    tx('t06', '2026-11-03', 'expense', 'Sekolah', 650000, 'SPP anak kedua'),
    tx('t07', '2026-11-04', 'expense', 'Utilitas', 412000, 'Listrik PLN'),
    tx('t08', '2026-11-05', 'expense', 'Makan di luar', 185000, 'Makan malam keluarga'),
    tx('t09', '2026-11-06', 'expense', 'Belanja', 324000, 'Belanja mingguan di supermarket'),
    tx('t10', '2026-11-07', 'expense', 'Transport', 98000, 'Tol + parkir'),
    tx('t11', '2026-11-08', 'income', 'Usaha sampingan', 750000, 'Pesanan kue — akhir pekan'),
    tx('t12', '2026-11-09', 'expense', 'Kesehatan', 215000, 'Obat + vitamin apotek'),
    tx('t13', '2026-11-10', 'expense', 'Belanja', 512000, 'Belanja mingguan di pasar'),
    tx('t14', '2026-11-10', 'expense', 'Utilitas', 185000, 'Air PDAM'),
    tx('t15', '2026-11-12', 'expense', 'Rumah tangga', 275000, 'Sabun, detergen, tisu'),
    tx('t16', '2026-11-13', 'expense', 'Transport', 150000, 'Bensin motor seminggu'),
    tx('t17', '2026-11-14', 'expense', 'Hiburan', 165000, 'Nonton bioskop berempat'),
    tx('t18', '2026-11-15', 'income', 'Usaha sampingan', 620000, 'Pesanan kue — akhir pekan'),
    tx('t19', '2026-11-16', 'expense', 'Belanja', 438000, 'Belanja mingguan di pasar'),
    tx('t20', '2026-11-17', 'expense', 'Makan di luar', 142000, 'Makan siang keluarga'),
    tx('t21', '2026-11-18', 'expense', 'Utilitas', 249000, 'Internet + TV kabel'),
    tx('t22', '2026-11-19', 'expense', 'Kesehatan', 185000, 'Periksa gigi anak'),
    tx('t23', '2026-11-20', 'expense', 'Belanja', 389000, 'Belanja mingguan di supermarket'),
    tx('t24', '2026-11-21', 'expense', 'Transport', 150000, 'Bensin motor seminggu'),
    tx('t25', '2026-11-22', 'expense', 'Hiburan', 95000, 'Langganan streaming keluarga'),
    tx('t26', '2026-11-23', 'expense', 'Belanja', 296000, 'Belanja mingguan di pasar'),
    tx('t27', '2026-11-24', 'expense', 'Rumah tangga', 148000, 'Perbaikan keran dapur'),
    tx('t28', '2026-11-25', 'expense', 'Makan di luar', 210000, 'Makan malam keluarga'),
    tx('t29', '2026-11-26', 'expense', 'Transport', 76000, 'Ojek online — rapat sekolah'),
    tx('t30', '2026-11-27', 'expense', 'Belanja', 341000, 'Belanja mingguan di pasar'),
    tx('t28b', '2026-11-28', 'expense', 'Belanja', 120000, 'Belanja tambahan akhir bulan'),
    // --- Oktober 2026: untuk perbandingan bulan ke bulan ---
    tx('t31', '2026-10-01', 'income', 'Gaji', 12500000, 'Gaji bulanan — Ayah'),
    tx('t32', '2026-10-01', 'income', 'Gaji', 4200000, 'Gaji bulanan — Ibu (paruh waktu)'),
    tx('t33', '2026-10-05', 'expense', 'Belanja', 2215000, 'Belanja bulanan'),
    tx('t34', '2026-10-06', 'expense', 'Sekolah', 1500000, 'SPP dua anak'),
    tx('t35', '2026-10-08', 'expense', 'Utilitas', 792000, 'Listrik + air + internet'),
    tx('t36', '2026-10-12', 'expense', 'Transport', 640000, 'Bensin + tol sebulan'),
    tx('t37', '2026-10-15', 'expense', 'Makan di luar', 512000, 'Makan di luar — 3 kali'),
    tx('t38', '2026-10-18', 'expense', 'Kesehatan', 320000, 'Periksa dokter + obat'),
    tx('t39', '2026-10-20', 'expense', 'Hiburan', 240000, 'Bioskop + streaming'),
    tx('t40', '2026-10-22', 'expense', 'Rumah tangga', 385000, 'Peralatan rumah'),
    tx('t41', '2026-10-25', 'income', 'Usaha sampingan', 1150000, 'Pesanan kue sebulan'),
    // --- September 2026: untuk grafik tren tiga bulan ---
    tx('t42', '2026-09-01', 'income', 'Gaji', 12500000, 'Gaji bulanan — Ayah'),
    tx('t43', '2026-09-01', 'income', 'Gaji', 4200000, 'Gaji bulanan — Ibu (paruh waktu)'),
    tx('t44', '2026-09-07', 'expense', 'Belanja', 2380000, 'Belanja bulanan'),
    tx('t45', '2026-09-08', 'expense', 'Sekolah', 1500000, 'SPP dua anak'),
    tx('t46', '2026-09-10', 'expense', 'Utilitas', 845000, 'Listrik + air + internet'),
    tx('t47', '2026-09-14', 'expense', 'Transport', 720000, 'Bensin + tol sebulan'),
    tx('t48', '2026-09-16', 'expense', 'Makan di luar', 468000, 'Makan di luar'),
    tx('t49', '2026-09-19', 'expense', 'Kesehatan', 150000, 'Vitamin'),
    tx('t50', '2026-09-21', 'expense', 'Hiburan', 180000, 'Streaming + mainan anak'),
    tx('t51', '2026-09-24', 'expense', 'Rumah tangga', 290000, 'Peralatan rumah'),
    tx('t52', '2026-09-28', 'income', 'Usaha sampingan', 980000, 'Pesanan kue sebulan'),
  ],
  budgets: [
    { category: 'Belanja', limit: 2800000 },
    { category: 'Transport', limit: 650000 },
    { category: 'Utilitas', limit: 900000 },
    { category: 'Sekolah', limit: 1500000 },
    { category: 'Makan di luar', limit: 600000 },
    { category: 'Kesehatan', limit: 400000 },
    { category: 'Hiburan', limit: 300000 },
    { category: 'Rumah tangga', limit: 450000 },
  ],
  bills: [
    { id: 'b1', name: 'Listrik PLN', amount: 412000, dueDay: 4, paid: true },
    { id: 'b2', name: 'Air PDAM', amount: 185000, dueDay: 10, paid: true },
    { id: 'b3', name: 'Internet + TV kabel', amount: 249000, dueDay: 18, paid: true },
    { id: 'b4', name: 'SPP anak pertama', amount: 850000, dueDay: 3, paid: true },
    { id: 'b5', name: 'SPP anak kedua', amount: 650000, dueDay: 3, paid: true },
    { id: 'b6', name: 'BPJS Kesehatan', amount: 210000, dueDay: 28, paid: false },
    { id: 'b7', name: 'Cicilan motor', amount: 875000, dueDay: 27, paid: false },
    { id: 'b8', name: 'Iuran RT + keamanan', amount: 75000, dueDay: 15, paid: false },
  ],
  goals: [
    { id: 'g1', name: 'Dana darurat', target: 10000000, saved: 6400000, note: 'Enam bulan pengeluaran pokok' },
    { id: 'g2', name: 'Liburan keluarga ke Yogyakarta', target: 6000000, saved: 2350000, note: 'Berangkat libur sekolah Juni' },
    { id: 'g3', name: 'Laptop baru untuk anak', target: 7500000, saved: 1800000, note: 'Untuk tugas sekolah dan les coding' },
  ],
};

// Jumlah transaksi contoh November yang dipakai cek hitung di build-state:
// pemasukan 12.500.000 + 4.200.000 + 750.000 + 620.000 = 18.070.000
// pengeluaran November: dihitung oleh store.js (lihat cek hitung).
