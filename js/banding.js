// ================= PERBANDINGAN ITERATIF vs REKURSIF =================
// Memakai merge(), mergeSort(), olahData(), rupa() dari file sebelumnya.

// Merge Sort iteratif (bottom-up): gabungkan bagian berukuran 1, 2, 4, 8, ...
function mergeSortIteratif(data) {
  let hasil = data.slice();
  for (let lebar = 1; lebar < hasil.length; lebar *= 2) {
    const baru = [];
    for (let i = 0; i < hasil.length; i += 2 * lebar) {
      const gabungan = merge(hasil.slice(i, i + lebar), hasil.slice(i + lebar, i + 2 * lebar));
      for (const x of gabungan) baru.push(x);
    }
    hasil = baru;
  }
  return hasil;
}

(() => {
  // tampilan dibuat dari sini, jadi index.html cukup ditambah satu baris <script>
  document.head.insertAdjacentHTML("beforeend", `<style>
    #banding h3 { margin-top: 20px; }
    .bar { height: 14px; border-radius: 4px; min-width: 2px; }
    .bar.it { background: #f59e0b; }
    .bar.re { background: #2563eb; }
    .label-bar { display: grid; grid-template-columns: 90px 1fr 100px; gap: 8px; align-items: center; font-size: .85rem; margin: 3px 0; }
    .dua { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
  </style>`);
  document.querySelector("main").insertAdjacentHTML("beforeend", `
    <section class="card" id="banding">
      <h2>Perbandingan Iteratif vs Rekursif</h2>
      <p>Pilih file CSV di bagian Data Transaksi, lalu klik tombol ini. Waktu adalah nilai tengah dari 3 kali uji.</p>
      <button id="btnBanding">Bandingkan</button>
      <p id="bandingStatus"></p>
      <div id="bandingHasil"></div>
    </section>`);

  const angka = n => n.toLocaleString("id-ID");
  const jeda = () => new Promise(r => setTimeout(r, 30));

  function uji(fungsi, data) {
    const waktu = [];
    let hasil;
    for (let k = 0; k < 3; k++) {
      jumlahBanding = 0;
      const mulai = performance.now();
      hasil = fungsi(data);
      waktu.push(performance.now() - mulai);
    }
    waktu.sort((a, b) => a - b);
    return { hasil, waktu: waktu[1], banding: jumlahBanding };
  }

  const tabel = (judul, baris) =>
    `<div class="tabel"><table><thead><tr>${judul.map(j => `<th>${j}</th>`).join("")}</tr></thead><tbody>` +
    baris.map(b => `<tr>${b.map(v => `<td>${v}</td>`).join("")}</tr>`).join("") + "</tbody></table></div>";

  const aman = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

  // 5 nilai terkecil dan 5 nilai terbesar
  function cuplikan(hasil) {
    const n = hasil.length;
    const pilih = n <= 10 ? hasil.map((_, i) => i) : [0, 1, 2, 3, 4, n - 5, n - 4, n - 3, n - 2, n - 1];
    return tabel(["Urutan", "InvoiceNo", "Nilai"],
      pilih.map(i => [angka(i + 1), aman(hasil[i].invoice), rupa(hasil[i].nilai)]));
  }

  const batang = (nama, kelas, nilai, maks, teks) =>
    `<div class="label-bar"><span>${nama}</span><div><div class="bar ${kelas}" style="width:${nilai / maks * 100}%"></div></div><span>${teks}</span></div>`;

  document.getElementById("btnBanding").addEventListener("click", async e => {
    const status = document.getElementById("bandingStatus");
    const wadah = document.getElementById("bandingHasil");
    const file = document.getElementById("file").files[0];
    if (!file) { status.textContent = "Pilih file CSV dulu."; return; }
    e.target.disabled = true;
    wadah.textContent = "";
    try {
      status.textContent = "Membaca file...";
      await jeda();
      // dibaca ulang agar urutannya masih asli (belum terurut)
      const buffer = await file.arrayBuffer();
      let teks;
      try { teks = new TextDecoder("utf-8", { fatal: true }).decode(buffer); }
      catch { teks = new TextDecoder("windows-1252").decode(buffer); }
      const data = olahData(teks).data;
      if (!data.length) throw new Error("tidak ada data yang bisa diurutkan.");

      const ukuran = [100, 1000, 5000, 10000, 50000, 100000].filter(n => n < data.length);
      ukuran.push(data.length);
      const rekap = [];
      let it, re;
      for (const n of ukuran) {
        status.textContent = `Menguji n = ${angka(n)}...`;
        await jeda();
        const bagian = data.slice(0, n);
        it = uji(mergeSortIteratif, bagian);
        re = uji(mergeSort, bagian);
        const sama = it.hasil.every((x, i) => x === re.hasil[i]);
        rekap.push({ n, it: it.waktu, re: re.waktu, bit: it.banding, bre: re.banding, sama });
      }

      const akhir = rekap[rekap.length - 1];
      const cepat = akhir.it < akhir.re ? "Iteratif" : "Rekursif";
      const semuaSama = rekap.every(r => r.sama);
      wadah.innerHTML =
        `<p id="kesimpulan">Pada ${angka(akhir.n)} baris, <b>${cepat}</b> lebih cepat ` +
        `${Math.abs(akhir.it - akhir.re).toFixed(2)} ms. Hasil urutan keduanya <b>${semuaSama ? "sama persis" : "berbeda"}</b>.</p>` +
        "<h3>Tabel perbandingan</h3>" +
        tabel(["n", "Waktu iteratif (ms)", "Waktu rekursif (ms)", "Banding iteratif", "Banding rekursif", "Hasil sama"],
          rekap.map(r => [angka(r.n), r.it.toFixed(2), r.re.toFixed(2), angka(r.bit), angka(r.bre), r.sama ? "✔" : "✘"])) +
        "<h3>Grafik waktu</h3>" +
        rekap.map(r => {
          const maks = Math.max(r.it, r.re) || 1;
          return `<p><b>n = ${angka(r.n)}</b></p>` +
            batang("Iteratif", "it", r.it, maks, r.it.toFixed(2) + " ms") +
            batang("Rekursif", "re", r.re, maks, r.re.toFixed(2) + " ms");
        }).join("") +
        "<h3>Hasil pengurutan (5 terkecil dan 5 terbesar)</h3>" +
        `<div class="dua"><div><b>Iteratif</b>${cuplikan(it.hasil)}</div><div><b>Rekursif</b>${cuplikan(re.hasil)}</div></div>`;
      status.textContent = "Selesai.";
    } catch (err) {
      status.textContent = "Gagal: " + err.message;
    }
    e.target.disabled = false;
  });
})();