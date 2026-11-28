[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/HadiSH304/best-household-budget-site-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/HadiSH304/best-household-budget-site-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# DompetKeluarga — Anggaran Rumah Tangga

Situs anggaran rumah tangga yang jalan sepenuhnya dari file statis, tanpa
jaringan: dasbor, transaksi, anggaran per kategori, tagihan & pengingat,
tujuan menabung, dan laporan — semuanya menghitung langsung dari data, di
desktop maupun di HP.

Entri untuk kompetisi make.fun
[best-household-budget-site-20261126-1457](https://make.fun/c/best-household-budget-site-20261126-1457)
("Make the best household budget site").

## Yang ada di dalam

- **Dasbor** — pemasukan, pengeluaran, saldo, dan tingkat tabungan bulan ini,
  donat belanja per kategori, tren tiga bulan, tagihan belum lunas, dan progres
  tujuan menabung.
- **Transaksi** — tambah, ubah, dan hapus pemasukan/pengeluaran (kategori,
  tanggal, catatan), plus cari, saring per kategori, dan saring per jenis.
- **Anggaran** — batas bulanan per kategori dengan bilah progres, peringatan
  saat lewat batas, dan batas yang bisa diubah langsung.
- **Tagihan** — tagihan berulang (listrik, air, internet, SPP, BPJS, cicilan)
  dengan tanggal jatuh tempo dan status lunas/belum lunas yang bisa diubah.
- **Tujuan** — tujuan menabung dengan progres dan tombol tambah dana.
- **Laporan** — donat kategori, tren pemasukan vs pengeluaran, lima
  pengeluaran terbesar, dan saran untuk bulan depan.
- **Ganti bulan** — semua angka dihitung ulang dari transaksi bulan yang dipilih.

Data contoh: satu bulan transaksi Keluarga Hartono (Jakarta, November 2026,
dalam rupiah). Semua angka dihitung oleh kode dari data itu — bukan angka
tulisan tangan. Data bisa diedit, ditambah, atau dihapus; perubahan tersimpan
di peramban (`localStorage`).

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

## Struktur

```
app/
  index.html   kerangka + dialog tambah transaksi / tambah dana
  style.css    gaya: hijau daun + krem, satu kolom di HP
  data.js      data contoh Keluarga Hartono + kategori
  format.js    format rupiah dan tanggal Indonesia
  store.js     state, localStorage, semua hitungan (total, anggaran, tagihan)
  charts.js    grafik donat + batang di canvas, tanpa pustaka
  views.js     HTML tiap halaman
  main.js      router hash + penghubung semua kontrol
main.ts        program penyerahan (menyalin app/ + screenshots/, menulis dossier.json)
vendor/        pustaka dossier make.fun (dari kit, tidak diubah)
screenshots/   4 tangkapan layar situs yang sedang jalan
```

## Lisensi

MIT — lihat [LICENSE](LICENSE).
