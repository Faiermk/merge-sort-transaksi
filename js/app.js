// ================= MEMBACA CSV =================
// Menangani tanda kutip, koma di dalam teks, dan baris baru di dalam kutip
function parseCSV(teks, pemisah) {
  const baris = [];
  let kolom = [], nilai = "", dalamKutip = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (dalamKutip) {
      if (c === '"') {
        if (teks[i + 1] === '"') { nilai += '"'; i++; }
        else dalamKutip = false;
      } else nilai += c;
    } else if (c === '"') dalamKutip = true;
    else if (c === pemisah) { kolom.push(nilai); nilai = ""; }
    else if (c === "\n") { kolom.push(nilai); baris.push(kolom); kolom = []; nilai = ""; }
    else if (c !== "\r") nilai += c;
  }
  if (nilai !== "" || kolom.length) { kolom.push(nilai); baris.push(kolom); }
  return baris;
}

function olahData(teks) {
  const barisPertama = teks.slice(0, teks.indexOf("\n"));
  const pemisah = barisPertama.split(";").length > barisPertama.split(",").length ? ";" : ",";
  const baris = parseCSV(teks, pemisah);
  const header = (baris.shift() || []).map(h => h.replace("\uFEFF", "").trim().toLowerCase());
  const iInv = header.indexOf("invoiceno");
  const iQty = header.indexOf("quantity");
  const iHarga = header.indexOf("unitprice");
  if (iInv < 0 || iQty < 0 || iHarga < 0)
    throw new Error("Kolom InvoiceNo, Quantity, dan UnitPrice harus ada.");

  // CSV berpemisah ";" biasanya memakai koma sebagai desimal
  const angka = s => {
    s = (s || "").trim();
    if (pemisah === ";") s = s.replace(",", ".");
    return s === "" ? NaN : Number(s);
  };

  const data = [];
  let dibuang = 0;
  for (const b of baris) {
    if (b.length === 1 && b[0] === "") continue;
    const invoice = (b[iInv] || "").trim();
    const qty = angka(b[iQty]);
    const harga = angka(b[iHarga]);
    if (!invoice || !Number.isFinite(qty) || !Number.isFinite(harga)) { dibuang++; continue; }
    // nilai negatif tetap dipertahankan (retur/pembatalan)
    data.push({ invoice, qty, harga, nilai: Math.round(qty * harga * 100) / 100 });
  }
  return { data, dibuang };
}

// ================= TAMPILAN =================
const el = id => document.getElementById(id);
const PER_HALAMAN = 25;
const rupa = n => n.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
let data = [], hasilCari = null, halaman = 0, sudahUrut = false;

function tampilkan() {
  el("arah").disabled = !sudahUrut;
  const sumber = hasilCari || data;
  const total = Math.max(1, Math.ceil(sumber.length / PER_HALAMAN));
  halaman = Math.min(Math.max(halaman, 0), total - 1);
  const turun = sudahUrut && el("arah").value === "turun";
  const tbody = el("isi");
  tbody.textContent = "";
  const awal = halaman * PER_HALAMAN;
  for (let k = awal; k < Math.min(awal + PER_HALAMAN, sumber.length); k++) {
    const t = sumber[turun ? sumber.length - 1 - k : k];
    const tr = tbody.insertRow();
    [k + 1, t.invoice, t.qty, rupa(t.harga), rupa(t.nilai)].forEach((v, i) => {
      const td = tr.insertCell();
      td.textContent = v;
      if (i >= 2) td.className = "angka";
      if (i === 4 && t.nilai < 0) td.classList.add("negatif");
    });
  }
  el("halaman").textContent = `Halaman ${halaman + 1} dari ${total}`;
  el("prev").disabled = halaman === 0;
  el("next").disabled = halaman >= total - 1;
}

el("file").addEventListener("change", async e => {
  const file = e.target.files[0];
  if (!file) return;
  el("status").textContent = "Membaca file...";
  el("btnUrut").disabled = el("btnCari").disabled = el("btnReset").disabled = el("btnKeSimulasi").disabled = true;
  data = []; hasilCari = null; halaman = 0; sudahUrut = false;
  el("info").textContent = "";
  try {
    const buffer = await file.arrayBuffer();
    let teks;
    try { teks = new TextDecoder("utf-8", { fatal: true }).decode(buffer); }
    catch { teks = new TextDecoder("windows-1252").decode(buffer); }
    const hasil = olahData(teks);
    data = hasil.data;
    el("status").textContent =
      `${data.length.toLocaleString("id-ID")} baris terbaca, ${hasil.dibuang.toLocaleString("id-ID")} baris dibuang.`;
    el("btnUrut").disabled = el("btnCari").disabled = el("btnReset").disabled = el("btnKeSimulasi").disabled = data.length === 0;
  } catch (err) {
    el("status").textContent = "Gagal: " + err.message;
  }
  tampilkan();
});

el("btnUrut").addEventListener("click", () => {
  el("status").textContent = "Mengurutkan...";
  el("btnUrut").disabled = true;
  setTimeout(() => {            // beri waktu browser menampilkan status
    jumlahBanding = 0;
    const mulai = performance.now();
    data = mergeSort(data);
    const waktu = performance.now() - mulai;
    sudahUrut = true; hasilCari = null; halaman = 0;
    el("info").textContent = "";
    el("status").textContent =
      `${data.length.toLocaleString("id-ID")} baris diurutkan dalam ${waktu.toFixed(2)} ms ` +
      `dengan ${jumlahBanding.toLocaleString("id-ID")} perbandingan.`;
    el("btnUrut").disabled = false;
    tampilkan();
  }, 50);
});

function cariInvoice() {
  const kunci = el("cari").value.trim().toUpperCase();
  if (!kunci || !data.length) return;
  // data diurutkan menurut nilai (bukan InvoiceNo), jadi dipakai pencarian linear O(n)
  hasilCari = data.filter(t => t.invoice.toUpperCase() === kunci);
  halaman = 0;
  const jumlah = hasilCari.reduce((s, t) => s + t.nilai, 0);
  el("info").textContent = hasilCari.length
    ? `InvoiceNo ${kunci}: ${hasilCari.length} baris, total ${rupa(jumlah)}`
    : `InvoiceNo ${kunci} tidak ditemukan.`;
  tampilkan();
}

el("btnCari").addEventListener("click", cariInvoice);
el("cari").addEventListener("keydown", e => { if (e.key === "Enter") cariInvoice(); });
el("btnReset").addEventListener("click", () => {
  hasilCari = null; halaman = 0; el("cari").value = ""; el("info").textContent = ""; tampilkan();
});
el("arah").addEventListener("change", () => { halaman = 0; tampilkan(); });
el("prev").addEventListener("click", () => { halaman--; tampilkan(); });
el("next").addEventListener("click", () => { halaman++; tampilkan(); });
tampilkan();

// Kirim 8 nilai acak dari CSV ke simulasi
el("btnKeSimulasi").addEventListener("click", () => {
  // ambil baris berbeda secara acak (tanpa pengulangan)
  const indeks = new Set();
  while (indeks.size < Math.min(8, data.length)) indeks.add(Math.floor(Math.random() * data.length));
  const acak = [...indeks].map(i => data[i].nilai);
  if (acak.length < 2) return;
  muatSimulasi(acak);
  el("simulasi").scrollIntoView({ behavior: "smooth" });
});
