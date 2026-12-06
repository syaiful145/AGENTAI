/*
 * main.js - Logika utama dashboard (Tahap 1).
 * Isi: jam, tombol ON/OFF, status ONLINE/OFFLINE, dan cek kompatibilitas browser.
 */
(function () {
  var app = document.getElementById("app");
  var powerBtn = document.getElementById("powerBtn");
  var powerLabel = document.getElementById("powerLabel");
  var statusLabel = document.getElementById("statusLabel");
  var statusText = document.getElementById("statusText");
  var coreText = document.getElementById("coreText");
  var online = false;

  // ---------- Jam & tanggal ----------
  function tickClock() {
    var now = new Date();
    document.getElementById("clockTime").textContent =
      now.toLocaleTimeString("id-ID", { hour12: false });
    document.getElementById("clockDate").textContent =
      now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  tickClock();
  setInterval(tickClock, 1000);

  // ---------- Tombol ON / OFF ----------
  function setOnline(value) {
    online = value;
    app.classList.toggle("online", online);
    powerBtn.setAttribute("aria-pressed", String(online));
    powerLabel.textContent = online ? "NONAKTIFKAN" : "AKTIFKAN";
    statusLabel.textContent = online ? "ONLINE" : "OFFLINE";
    coreText.textContent = online ? "ON" : "OFF";
    statusText.textContent = online
      ? "Sistem online. Mikrofon belum terhubung (dibuat di Tahap 2)."
      : "Sistem offline. Tekan tombol untuk mengaktifkan.";
    window.JarvisWave.setActive(online);
    window.JarvisHistory.add(online ? "Sistem diaktifkan." : "Sistem dinonaktifkan.", "sistem");
  }
  powerBtn.addEventListener("click", function () { setOnline(!online); });

  // ---------- Cek kompatibilitas browser ----------
  function addCompat(label, ok, okText, badText) {
    var li = document.createElement("li");
    var led = document.createElement("span");
    led.className = "led " + (ok ? "ok" : "bad");
    var name = document.createElement("span");
    name.className = "sys-name";
    name.textContent = label;
    var val = document.createElement("span");
    val.className = "sys-val";
    val.textContent = ok ? okText : badText;
    li.appendChild(led); li.appendChild(name); li.appendChild(val);
    document.getElementById("compatList").appendChild(li);
  }

  var hasRecognition = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  var hasSynthesis = "speechSynthesis" in window;
  var secure = window.isSecureContext;   // true di HTTPS atau localhost

  addCompat("Pengenalan suara", hasRecognition, "Tersedia", "Tidak ada");
  addCompat("Suara keluaran", hasSynthesis, "Tersedia", "Tidak ada");
  addCompat("Koneksi aman (HTTPS)", secure, "Aman", "Tidak aman");

  var hint = document.getElementById("compatHint");
  if (!hasRecognition) {
    hint.textContent = "Browser ini tidak mendukung pengenalan suara. Gunakan Google Chrome.";
  } else if (!secure) {
    hint.textContent = "Mikrofon hanya bisa dipakai lewat HTTPS atau localhost. Setelah di-deploy ke Vercel ini akan aman.";
  } else {
    hint.textContent = "Browser Anda siap untuk Tahap 2.";
  }

  window.JarvisHistory.add("Dashboard dimuat.", "info");
})();
