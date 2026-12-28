// ================= SIMULASI MERGE SORT =================
// Semua langkah direkam dulu sebagai "frame", lalu diputar seperti animasi.
const $ = id => document.getElementById(id);
let frames = [], posisi = 0, timer = null, jumlahElemen = 0;

function rekamLangkah(angka, turun) {
  let fase = 0, meja = null;
  const hasilFrame = [];
  const simpul = [];          // kotak-kotak pada pohon
  const susunan = [...angka]; // isi grafik batang
  let banding = 0;

  // simpan salinan keadaan saat ini
  function rekam(teks, sorot = {}) {
    hasilFrame.push({
      teks, banding, fase,
      meja: meja && JSON.parse(JSON.stringify(meja)),
      simpul: simpul.map(s => ({ ...s, isi: [...s.isi], terpakai: [...s.terpakai] })),
      susunan: [...susunan],
      aktif: sorot.aktif || null,   // [awal, akhir) bagian yang dikerjakan
      sorot: sorot.batang || [],    // indeks batang yang dibandingkan
      kotak: sorot.kotak || []      // [idSimpul, indeks] yang dibandingkan
    });
  }

  function buat(isi, awal, dalam) {
    const s = { id: simpul.length, isi: [...isi], awal, dalam, terurut: isi.length === 1, terpakai: [] };
    simpul.push(s);
    return s;
  }

  const tulis = a => "[" + a.join(", ") + "]";

  function urutkan(s) {
    const aktif = [s.awal, s.awal + s.isi.length];
    if (s.isi.length === 1) {
      fase = 1; meja = { satu: s.isi[0] };
      rekam(`<b>Kondisi dasar:</b> ${tulis(s.isi)} hanya 1 elemen, jadi sudah terurut.`, { aktif });
      return s.isi;
    }
    const tengah = Math.floor(s.isi.length / 2);
    const kiri = buat(s.isi.slice(0, tengah), s.awal, s.dalam + 1);
    const kanan = buat(s.isi.slice(tengah), s.awal + tengah, s.dalam + 1);
    fase = 1; meja = { asal: s.isi, kiri: kiri.isi, kanan: kanan.isi };
    rekam(`<b>Bagi (divide):</b> ${tulis(s.isi)} dipecah menjadi ${tulis(kiri.isi)} dan ${tulis(kanan.isi)}.`, { aktif });

    const a = urutkan(kiri), b = urutkan(kanan);
    const hasil = [];
    let i = 0, j = 0;
    s.isi = Array(a.length + b.length).fill(null);

    // isi "meja gabung" untuk ditampilkan
    function aturMeja(pilih) {
      fase = 2; meja = { gabung: true, a, b, i, j, hasil, pilih };
    }

    // perbarui kotak induk dan grafik batang
    function perbarui() {
      hasil.forEach((v, k) => s.isi[k] = v);
      [...hasil, ...a.slice(i), ...b.slice(j)].forEach((v, k) => susunan[s.awal + k] = v);
    }

    aturMeja(null);
    rekam(`<b>Gabung (merge):</b> siapkan tempat untuk menggabungkan ${tulis(a)} dan ${tulis(b)}.`, { aktif });

    while (i < a.length && j < b.length) {
      banding++;
      const ambilKiri = turun ? a[i] >= b[j] : a[i] <= b[j];
      aturMeja(ambilKiri ? "kiri" : "kanan");
      const depan = s.awal + hasil.length;
      rekam(`<b>Bandingkan</b> ${a[i]} (kiri) dengan ${b[j]} (kanan). ` +
            `${ambilKiri ? a[i] : b[j]} diambil${a[i] === b[j] ? " (nilai sama, kiri didahulukan)" : (turun ? " karena lebih besar" : " karena lebih kecil")}.`,
            { aktif, kotak: [[kiri.id, i], [kanan.id, j]], batang: [depan, depan + a.length - i] });
      if (ambilKiri) { hasil.push(a[i]); kiri.terpakai.push(i++); }
      else { hasil.push(b[j]); kanan.terpakai.push(j++); }
      perbarui();
    }
    while (i < a.length) { hasil.push(a[i]); kiri.terpakai.push(i++); }
    while (j < b.length) { hasil.push(b[j]); kanan.terpakai.push(j++); }
    perbarui();
    s.terurut = true;
    aturMeja(null);
    rekam(`Sisa elemen langsung disalin. Hasil gabungan: <b>${tulis(hasil)}</b>.`, { aktif });
    return hasil;
  }

  const akar = buat(angka, 0, 0);
  rekam(`Data awal: ${tulis(angka)}. Tekan <b>Putar</b> atau <b>Maju</b> untuk mulai.`);
  const hasil = urutkan(akar);
  fase = 3; meja = { selesai: hasil };
  rekam(`<b>Selesai!</b> Data terurut: <b>${tulis(hasil)}</b> dengan ${banding} perbandingan.`);
  return hasilFrame;
}

// deretan kotak besar; kelas(k) memberi warna tiap kotak
function deret(judul, isi, kelas) {
  return `<div class="kelompok"><small>${judul}</small><div class="deret">` +
    isi.map((v, k) => `<div class="ubin ${kelas(k)}">${v ?? ""}</div>`).join("") + "</div></div>";
}

function gambarMeja(m) {
  if (!m) return deret("Data awal", frames[0].susunan, () => "bagi");
  if (m.satu !== undefined) return deret("Tinggal 1 angka = sudah terurut", [m.satu], () => "urut");
  if (m.selesai) return deret("Hasil akhir", m.selesai, () => "urut");
  if (!m.gabung) return deret("Sebelum dibagi", m.asal, () => "bagi") + '<div class="panah">⬇ dibagi dua</div>' +
    '<div class="sisi">' + deret("Kiri", m.kiri, () => "bagi") + deret("Kanan", m.kanan, () => "bagi") + "</div>";
  const warna = (nama, depan) => k =>
    k < depan ? "terpakai" : k === depan && m.pilih ? "banding" + (m.pilih === nama ? " dipilih" : "") : "bagi";
  const total = m.a.length + m.b.length;
  return '<div class="sisi">' + deret("Kiri", m.a, warna("kiri", m.i)) + deret("Kanan", m.b, warna("kanan", m.j)) +
    '</div><div class="panah">⬇ yang terpilih masuk ke hasil</div>' +
    deret("Hasil gabungan", Array.from({ length: total }, (_, k) => m.hasil[k]), k => k < m.hasil.length ? "urut" : "kosong");
}

function gambar() {
  const f = frames[posisi];
  const selesai = posisi === frames.length - 1;
  const kolom = `repeat(${jumlahElemen}, 1fr)`;
  $("simPenjelasan").innerHTML = f.teks; // aman: teks hanya berisi angka hasil Number()
  $("simBanding").textContent = f.banding;
  $("simLangkah").textContent = `Langkah ${posisi + 1} dari ${frames.length}`;
  $("simGeser").value = posisi;
  $("meja").innerHTML = gambarMeja(f.meja);
  [1, 2, 3].forEach(n => $("fase" + n).classList.toggle("nyala", f.fase === n));

  // Grafik batang (garis nol dipakai agar nilai negatif turun ke bawah)
  const maks = Math.max(0, ...f.susunan), min = Math.min(0, ...f.susunan);
  const rentang = maks - min || 1;
  const nol = -min / rentang * 100;
  const grafik = $("grafik");
  if (grafik.children.length !== jumlahElemen) {
    grafik.style.gridTemplateColumns = kolom;
    grafik.innerHTML = '<div class="kolom"><div class="area"><div class="batang"></div><div class="nol"></div></div><span></span></div>'
      .repeat(jumlahElemen);
  }
  [...grafik.children].forEach((k, i) => {
    const v = f.susunan[i];
    const batang = k.querySelector(".batang");
    batang.style.height = Math.abs(v) / rentang * 100 + "%";
    batang.style.bottom = (v >= 0 ? nol : nol - Math.abs(v) / rentang * 100) + "%";
    batang.className = "batang";
    if (selesai) batang.classList.add("urut");
    else if (f.sorot.includes(i)) batang.classList.add("banding");
    else if (f.aktif && i >= f.aktif[0] && i < f.aktif[1]) batang.classList.add("aktif");
    k.querySelector(".nol").style.bottom = nol + "%";
    k.querySelector("span").textContent = v;
  });

  // Pohon
  const pohon = $("pohon");
  pohon.style.gridTemplateColumns = kolom;
  pohon.textContent = "";
  for (const s of f.simpul) {
    const div = document.createElement("div");
    div.className = "simpul";
    div.style.gridColumn = `${s.awal + 1} / span ${s.isi.length}`;
    div.style.gridRow = s.dalam + 1;
    s.isi.forEach((v, i) => {
      const kotak = document.createElement("div");
      kotak.className = "kotak";
      if (v === null) kotak.classList.add("kosong");
      else {
        kotak.textContent = kotak.title = v;
        if (f.kotak.some(([id, k]) => id === s.id && k === i)) kotak.classList.add("banding");
        else if (s.terurut || s.isi.includes(null)) kotak.classList.add("urut");
        if (s.terpakai.includes(i)) kotak.classList.add("terpakai");
      }
      div.appendChild(kotak);
    });
    pohon.appendChild(div);
  }
}

function berhenti() {
  clearInterval(timer);
  timer = null;
  $("simPutar").textContent = "▶ Putar";
}

function pindah(ke) {
  posisi = Math.min(Math.max(ke, 0), frames.length - 1);
  gambar();
}

function putar() {
  if (posisi === frames.length - 1) pindah(0);
  $("simPutar").textContent = "⏸ Jeda";
  const jeda = [2200, 1500, 1000, 600, 300][$("simCepat").value - 1];
  timer = setInterval(() => {
    pindah(posisi + 1);
    if (posisi === frames.length - 1) berhenti();
  }, jeda);
}

function muatSimulasi(angka) {
  berhenti();
  $("simInput").value = angka.join(", ");
  jumlahElemen = angka.length;
  frames = rekamLangkah(angka, $("simArah").value === "turun");
  $("simGeser").max = frames.length - 1;
  $("grafik").textContent = "";
  pindah(0);
}

function dariInput() {
  const teks = $("simInput").value.split(/[,;\s]+/).filter(Boolean);
  const angka = teks.map(Number);
  if (angka.length < 2 || angka.length > 12 || !angka.every(Number.isFinite)) {
    berhenti();
    $("simPenjelasan").textContent = "Masukan tidak valid: isi 2 sampai 12 angka, dipisahkan koma.";
    return;
  }
  muatSimulasi(angka);
}

$("simMulai").addEventListener("click", dariInput);
$("simArah").addEventListener("change", dariInput);
$("simInput").addEventListener("keydown", e => { if (e.key === "Enter") dariInput(); });
$("simAcak").addEventListener("click", () =>
  muatSimulasi(Array.from({ length: 8 }, () => Math.floor(Math.random() * 120) - 20)));
$("simPutar").addEventListener("click", () => timer ? berhenti() : putar());
$("simMaju").addEventListener("click", () => { berhenti(); pindah(posisi + 1); });
$("simMundur").addEventListener("click", () => { berhenti(); pindah(posisi - 1); });
$("simAwal").addEventListener("click", () => { berhenti(); pindah(0); });
$("simGeser").addEventListener("input", e => { berhenti(); pindah(Number(e.target.value)); });
$("simCepat").addEventListener("input", () => { if (timer) { berhenti(); putar(); } });
dariInput();