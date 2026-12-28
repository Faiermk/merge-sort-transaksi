// ================= MERGE SORT REKURSIF =================
let jumlahBanding = 0;

function merge(kiri, kanan) {
  const hasil = [];
  let i = 0, j = 0;
  while (i < kiri.length && j < kanan.length) {
    jumlahBanding++;
    // "<=" membuat pengurutan stabil: jika sama, elemen kiri didahulukan
    if (kiri[i].nilai <= kanan[j].nilai) hasil.push(kiri[i++]);
    else hasil.push(kanan[j++]);
  }
  while (i < kiri.length) hasil.push(kiri[i++]);
  while (j < kanan.length) hasil.push(kanan[j++]);
  return hasil;
}

function mergeSort(data) {
  if (data.length <= 1) return data;            // kondisi dasar
  const tengah = Math.floor(data.length / 2);   // bagi dua (divide)
  const kiri = mergeSort(data.slice(0, tengah));
  const kanan = mergeSort(data.slice(tengah));
  return merge(kiri, kanan);                    // gabungkan (conquer)
}

