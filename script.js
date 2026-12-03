var NOMOR_WA = "6287765502369";              // ganti dengan nomor WhatsApp Anda
var URL_SHEET = "https://script.google.com/macros/s/AKfycbzuXV76Zyuw2p07kBrRoJ5V3V_GNEomL_oyoVUMOZAcmZhVBeLjAftfkdHe1nY4K6flVA/exec"; // URL /exec dari Apps Script

function val(id) {
  var el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

// Tanggal tidak boleh sebelum hari ini (dilewati kalau elemennya tidak ada)
var inputTanggal = document.getElementById("tanggal");
if (inputTanggal) {
  var hariIni = new Date();
  hariIni.setMinutes(hariIni.getMinutes() - hariIni.getTimezoneOffset());
  inputTanggal.min = hariIni.toISOString().split("T")[0];
}

function pilih(layanan) {
  var el = document.getElementById("layanan-sel");
  if (el) el.value = layanan;
}

function tampilkanHasil(teks, linkWA) {
  var box = document.getElementById("hasil");
  if (!box) { window.open(linkWA, "_blank"); return; }
  box.innerHTML = "";
  var p = document.createElement("p");
  p.textContent = teks;
  box.appendChild(p);
  var a = document.createElement("a");
  a.className = "btn small";
  a.href = linkWA;
  a.target = "_blank";
  a.textContent = "Konfirmasi via WhatsApp";
  box.appendChild(a);
  box.hidden = false;
}

async function kirim() {
  if (val("website")) return; // jebakan spam

  var d = {
    nama: val("nama"), hp: val("hp"), layanan: val("layanan-sel"),
    alamat: val("alamat"), tanggal: val("tanggal"), jam: val("jam"),
    jumlah: val("jumlah"), cat: val("cat")
  };

  if (!d.nama || !d.hp || !d.alamat) {
    alert("Mohon lengkapi nama, no. HP, dan alamat.");
    return;
  }

  var jadwal = d.tanggal
    ? new Date(d.tanggal + "T00:00:00").toLocaleDateString("id-ID", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
      }) + ", pukul " + d.jam
    : "belum ditentukan";

  var pesanWA =
    "Halo GoHelp, saya ingin memesan jasa.\n\n" +
    "Nama: " + d.nama + "\n" +
    "No. HP: " + d.hp + "\n" +
    "Layanan: " + d.layanan + "\n" +
    "Alamat: " + d.alamat + "\n" +
    "Jadwal: " + jadwal +
    (d.jumlah ? "\nJumlah kamar: " + d.jumlah : "") +
    (d.cat ? "\nCatatan: " + d.cat : "");
  var linkWA = "https://wa.me/" + NOMOR_WA + "?text=" + encodeURIComponent(pesanWA);

  // Kalau Google Sheets belum disiapkan, langsung ke WhatsApp
  if (URL_SHEET.indexOf("https://script.google.com") !== 0) {
    window.open(linkWA, "_blank");
    return;
  }

  var btn = document.getElementById("btn-kirim");
  if (btn) { btn.disabled = true; btn.textContent = "Mengirim..."; }

  try {
    await fetch(URL_SHEET, {
      method: "POST",
      mode: "no-cors",
      body: new URLSearchParams(d)
    });
    tampilkanHasil("Terima kasih " + d.nama + "! Pesanan Anda sudah kami terima. Kami akan segera menghubungi Anda.", linkWA);
    var f = document.getElementById("f");
    if (f) f.reset();
  } catch (err) {
    tampilkanHasil("Pesanan belum terkirim. Silakan kirim lewat WhatsApp.", linkWA);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "Kirim Pesanan"; }
  }
}