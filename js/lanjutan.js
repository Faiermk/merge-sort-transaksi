// ================= TAMPILAN RINGKAS + FITUR LANJUTAN =================
(() => {
  const q = s => document.querySelector(s);
  document.head.insertAdjacentHTML("beforeend", `<style>
    body { padding: 12px; font-size: 14px; }
    main { max-width: 1100px; }
    main > h1 { font-size: 1.4rem; }
    main > p { margin: 2px 0 8px; }
    .card { padding: 12px; margin-top: 8px; }
    .card h2 { font-size: 1.1rem; margin: 0 0 8px; }
    input, select, button { padding: 5px 10px; }
    th, td { padding: 4px 8px; }
    .tabs { display: flex; gap: 4px; border-bottom: 2px solid #2563eb; }
    .tabs button { background: #e4e7eb; color: #1f2933; border-radius: 6px 6px 0 0; }
    .tabs button.on { background: #2563eb; color: #fff; }
    [hidden] { display: none !important; }
    .dua-sim { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 12px; }
    #meja { min-height: 175px; padding: 8px; }
    .ubin { min-width: 36px; height: 36px; }
    .fase { margin-top: 8px; } .fase span { display: none; }
    #simPenjelasan { min-height: 44px; padding: 8px; margin: 8px 0; }
    .gulir { overflow-y: hidden; padding-bottom: 4px; }
    #kode { background: #1f2933; color: #cbd2d9; padding: 8px 0; border-radius: 8px; font: 12px/1.7 monospace; overflow-x: auto; }
    #kode div { padding: 0 10px; white-space: pre; }
    #kode div.on { background: #fbbf24; color: #1f2933; font-weight: 700; }
    .statistik { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; }
    .statistik div { background: #eff6ff; border-radius: 8px; padding: 8px; font-size: .8rem; }
    .statistik b { display: block; font-size: 1.05rem; }
    #grafikGaris { width: 100%; max-width: 700px; font-size: 11px; }
    @media (max-width: 800px) { .dua-sim { grid-template-columns: minmax(0, 1fr); } }
  </style>`);

  // ---------- TAB ----------
  const simulasi = q("#simulasi"), banding = q("#banding");
  const judulData = [...document.querySelectorAll("main > h2")][0];
  const kartuData = [judulData.nextElementSibling, judulData.nextElementSibling.nextElementSibling];
  judulData.remove();
  const halamanTab = { "Simulasi": [simulasi], "Data Transaksi": kartuData, "Perbandingan": [banding] };
  simulasi.insertAdjacentHTML("beforebegin", '<nav class="tabs"></nav>');
  function bukaTab(nama) {
    Object.entries(halamanTab).forEach(([n, isi]) => isi.forEach(x => x.hidden = n !== nama));
    document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.textContent === nama));
  }
  Object.keys(halamanTab).forEach(nama => {
    const b = document.createElement("button");
    b.textContent = nama;
    b.addEventListener("click", () => bukaTab(nama));
    q(".tabs").appendChild(b);
  });
  q("#btnKeSimulasi").addEventListener("click", () => { bukaTab("Simulasi"); window.scrollTo(0, 0); });

  // ---------- SIMULASI: dua kolom + kode berjalan ----------
  const kiri = document.createElement("div"), kanan = document.createElement("div");
  const bungkus = document.createElement("div");
  bungkus.className = "dua-sim";
  bungkus.append(kiri, kanan);
  const fase = q(".fase");
  simulasi.insertBefore(bungkus, fase);
  while (bungkus.nextSibling) kiri.appendChild(bungkus.nextSibling);
  // peta proses dan grafik diletakkan di bawah dengan lebar penuh
  const judul = [...kiri.querySelectorAll("h3")];
  let n = judul[0];
  while (n) { const lanjut = n.nextSibling; simulasi.appendChild(n); n = lanjut; }
  kiri.prepend(fase);

  const kode = [
    "function mergeSort(data) {",
    "  if (data.length <= 1) return data;",
    "  bagi data menjadi kiri dan kanan",
    "  kiri  = mergeSort(kiri)",
    "  kanan = mergeSort(kanan)",
    "  while (kiri dan kanan masih ada)",
    "    ambil angka terdepan yang sesuai",
    "  salin sisa elemen",
    "  return hasil",
    "}"
  ];
  kanan.insertAdjacentHTML("afterbegin", '<h3>Baris kode yang berjalan</h3><div id="kode"></div>');
  kode.forEach(t => q("#kode").appendChild(document.createElement("div")).textContent = t);
  function sorotKode() {
    const m = frames[posisi].meja;
    let baris = 0;
    if (m) {
      if (m.satu !== undefined) baris = 1;
      else if (m.selesai) baris = 8;
      else if (!m.gabung) baris = 2;
      else if (m.pilih) baris = 6;
      else baris = m.hasil.length ? 7 : 5;
    }
    [...q("#kode").children].forEach((d, i) => d.classList.toggle("on", i === baris));
  }
  new MutationObserver(sorotKode).observe(q("#simLangkah"), { childList: true });
  sorotKode();

  // ---------- DATA: statistik, filter, unduh ----------
  kartuData[1].insertAdjacentHTML("afterbegin", `
    <div class="statistik" id="statistik"></div>
    <div class="baris" style="margin:8px 0">
      <label>Filter:
        <select id="saring">
          <option value="semua">Semua transaksi</option>
          <option value="jual">Penjualan (nilai &gt; 0)</option>
          <option value="retur">Retur (nilai &lt; 0)</option>
        </select>
      </label>
      <button id="btnUnduh">Unduh hasil (CSV)</button>
    </div>`);
  function statistik() {
    let total = 0, retur = 0, min = Infinity, maks = -Infinity;
    for (const t of data) {
      total += t.nilai;
      if (t.nilai < 0) retur++;
      if (t.nilai < min) min = t.nilai;
      if (t.nilai > maks) maks = t.nilai;
    }
    const ada = data.length > 0;
    q("#statistik").innerHTML = [
      ["Jumlah baris", data.length.toLocaleString("id-ID")],
      ["Baris retur", retur.toLocaleString("id-ID")],
      ["Total nilai", ada ? rupa(total) : "-"],
      ["Nilai terkecil", ada ? rupa(min) : "-"],
      ["Nilai terbesar", ada ? rupa(maks) : "-"]
    ].map(([a, b]) => `<div>${a}<b>${b}</b></div>`).join("");
    q("#saring").value = "semua";
    q("#saring").disabled = q("#btnUnduh").disabled = !ada;
  }
  new MutationObserver(statistik).observe(q("#status"), { childList: true });
  statistik();

  q("#saring").addEventListener("change", e => {
    const v = e.target.value;
    hasilCari = v === "semua" ? null : data.filter(t => v === "jual" ? t.nilai > 0 : t.nilai < 0);
    halaman = 0;
    el("cari").value = "";
    el("info").textContent = hasilCari ? `${hasilCari.length.toLocaleString("id-ID")} baris sesuai filter.` : "";
    tampilkan();
  });
  el("btnReset").addEventListener("click", () => q("#saring").value = "semua");

  // mengunduh baris yang sedang ditampilkan, sesuai arah urutan
  q("#btnUnduh").addEventListener("click", () => {
    const isi = [...(hasilCari || data)];
    if (sudahUrut && el("arah").value === "turun") isi.reverse();
    const teks = "InvoiceNo,Quantity,UnitPrice,NilaiTransaksi\n" +
      isi.map(t => `"${t.invoice.replace(/"/g, '""')}",${t.qty},${t.harga},${t.nilai}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([teks], { type: "text/csv" }));
    a.download = "hasil_urut.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  // ---------- PERBANDINGAN: grafik garis terhadap n log n ----------
  new MutationObserver(() => {
    const wadah = q("#bandingHasil");
    const baris = [...wadah.querySelectorAll("table")[0]?.tBodies[0].rows || []];
    if (!baris.length || q("#grafikGaris")) return; // cukup digambar sekali
    const d = baris.map(r => ({
      n: Number(r.cells[0].textContent.replace(/\./g, "")),
      it: Number(r.cells[1].textContent), re: Number(r.cells[2].textContent)
    }));
    const akhir = d[d.length - 1];
    const maks = Math.max(...d.map(r => Math.max(r.it, r.re))) || 1;
    const x = n => 50 + n / akhir.n * 620, y = t => 220 - t / maks * 200;
    const garis = (nilai, warna, putus = "") =>
      `<polyline fill="none" stroke="${warna}" stroke-width="2" stroke-dasharray="${putus}" points="${
        d.map(r => `${x(r.n)},${y(nilai(r))}`).join(" ")}"/>`;
    // kurva acuan n log n, disamakan dengan waktu rekursif pada n terbesar
    const acuan = r => akhir.re * (r.n * Math.log2(r.n)) / (akhir.n * Math.log2(akhir.n));

    // ringkas: pindahkan grafik batang ke dalam bagian yang bisa dibuka
    const h3 = [...wadah.querySelectorAll("h3")];
    const rinci = document.createElement("details");
    rinci.innerHTML = "<summary>Grafik batang per ukuran data</summary>";
    let s = h3[1].nextSibling;
    while (s && s !== h3[2]) { const lanjut = s.nextSibling; rinci.appendChild(s); s = lanjut; }
    h3[1].textContent = "Grafik waktu terhadap n";
    h3[1].insertAdjacentHTML("afterend", `
      <svg id="grafikGaris" viewBox="0 0 700 250">
        <path d="M50 10V220H680" fill="none" stroke="#9aa5b1"/>
        <text x="5" y="24">${maks.toFixed(0)} ms</text><text x="35" y="224">0</text>
        <text x="670" y="238" text-anchor="end">n = ${akhir.n.toLocaleString("id-ID")}</text>
        ${garis(r => r.it, "#f59e0b")}${garis(r => r.re, "#2563eb")}${garis(acuan, "#6b7280", "6 4")}
        <text x="70" y="24" fill="#b45309">■ Iteratif</text><text x="150" y="24" fill="#2563eb">■ Rekursif</text>
        <text x="240" y="24" fill="#6b7280">- - Acuan n log n</text>
      </svg>`);
    h3[2].before(rinci);
  }).observe(q("#bandingHasil"), { childList: true });

  bukaTab("Simulasi");
})();