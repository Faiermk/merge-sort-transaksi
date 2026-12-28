# Merge Sort Transaksi

Website untuk memahami dan memakai Merge Sort rekursif (HTML, CSS, JavaScript tanpa library).

## Fitur
- Simulasi beranimasi: grafik batang dan pohon pembagian/penggabungan
- Unggah CSV transaksi, diurutkan menurut Quantity × UnitPrice
- Pencarian InvoiceNo
- Data diproses di browser, tidak dikirim ke server

## Struktur
```
index.html          halaman utama
css/style.css       tampilan
js/mergesort.js     algoritma Merge Sort rekursif
js/simulasi.js      animasi simulasi
js/app.js           baca CSV, tabel, pencarian
data/contoh.csv     data contoh untuk uji coba
```

## Menjalankan
Buka `index.html` di browser.

## Format CSV
Wajib memiliki kolom `InvoiceNo`, `Quantity`, dan `UnitPrice`.

## Deploy ke GitHub Pages
1. Buat repository baru (Public), misalnya `merge-sort-transaksi`.
2. Unggah semua isi folder ini. `index.html` harus berada di halaman utama repository.
3. Buka **Settings → Pages**.
4. Pada **Source** pilih **Deploy from a branch**, lalu branch `main` dan folder `/ (root)`. Klik **Save**.
5. Tunggu beberapa menit. Alamatnya `https://USERNAME.github.io/merge-sort-transaksi/`.
