/*
 * main.js - Logika utama dashboard (Tahap 1 + 2).
 * Tahap 2: tombol AKTIFKAN meminta izin mikrofon, menyalakan gelombang suara asli,
 * dan menjalankan pengenalan suara. Hasilnya ditampilkan di kotak "Yang terdengar".
 */
(function () {
  var app = document.getElementById("app");
  var powerBtn = document.getElementById("powerBtn");
  var powerLabel = document.getElementById("powerLabel");
  var statusLabel = document.getElementById("statusLabel");
  var statusText = document.getElementById("statusText");
  var coreText = document.getElementById("coreText");
  var interimEl = document.getElementById("interim");
  var heardList = document.getElementById("heardList");
  var online = false;
  var busy = false;
  var heard = [];                 // hanya di memori, maksimal 4 baris

  function say(text) { statusText.textContent = text; }

  function setLed(name, cls, text) {
    document.getElementById("led" + name).className = "led " + (cls || "");
    document.getElementById("val" + name).textContent = text;
  }

  // ---------- Jam & tanggal ----------
  function tickClock() {
    var now = new Date();
    document.getElementById("clockTime").textContent = now.toLocaleTimeString("id-ID", { hour12: false });
    document.getElementById("clockDate").textContent =
      now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  tickClock();
  setInterval(tickClock, 1000);

  // ---------- Kotak "Yang terdengar" ----------
  function renderHeard() {
    heardList.textContent = "";
    if (!heard.length) {
      var li = document.createElement("li");
      li.className = "empty";
      li.textContent = "Belum ada suara yang terdengar.";
      heardList.appendChild(li);
      return;
    }
    heard.forEach(function (t) {
      var li = document.createElement("li");
      li.textContent = "\u201C" + t + "\u201D";
      heardList.appendChild(li);
    });
  }
  renderHeard();

  // ---------- Pesan kesalahan ----------
  function micErrorMessage(err) {
    switch (err && err.name) {
      case "NotAllowedError":
      case "SecurityError":
        return "Izin mikrofon ditolak. Klik ikon gembok di sebelah alamat situs, izinkan Mikrofon, lalu muat ulang halaman.";
      case "NotFoundError":
        return "Mikrofon tidak ditemukan. Pastikan mikrofon terpasang.";
      case "NotReadableError":
        return "Mikrofon sedang dipakai aplikasi lain atau tidak bisa dibaca.";
      case "NotSupportedError":
        return "Mikrofon hanya bisa dipakai lewat HTTPS atau localhost.";
      default:
        return "Mikrofon tidak bisa diaktifkan.";
    }
  }
  function speechErrorMessage(code) {
    switch (code) {
      case "not-allowed":
      case "service-not-allowed": return "Izin pengenalan suara ditolak oleh browser.";
      case "network": return "Pengenalan suara butuh internet. Periksa koneksi Anda.";
      case "audio-capture": return "Tidak ada suara masuk dari mikrofon.";
      case "language-not-supported": return "Bahasa Indonesia tidak didukung browser ini.";
      default: return "Pengenalan suara bermasalah (" + code + ").";
    }
  }

  // ---------- Tampilan ONLINE / OFFLINE ----------
  function renderPower() {
    app.classList.toggle("online", online);
    powerBtn.setAttribute("aria-pressed", String(online));
    powerLabel.textContent = online ? "NONAKTIFKAN" : "AKTIFKAN";
    statusLabel.textContent = online ? "ONLINE" : "OFFLINE";
    coreText.textContent = online ? "ON" : "OFF";
    window.JarvisWave.setActive(online);
  }

  function turnOn() {
    if (busy) return;
    busy = true;
    powerBtn.disabled = true;
    say("Meminta izin mikrofon... Pilih \"Izinkan\" pada kotak yang muncul.");

    window.JarvisMic.start().then(function () {
      busy = false; powerBtn.disabled = false;
      online = true;
      renderPower();
      setLed("Mic", "ok", "Aktif");
      window.JarvisHistory.add("Sistem diaktifkan. Mikrofon aktif.", "sistem");

      if (window.JarvisSpeech.supported()) {
        window.JarvisSpeech.start();
      } else {
        setLed("Speech", "bad", "Tidak didukung");
        say("Mikrofon aktif, tetapi browser ini tidak mendukung pengenalan suara. Gunakan Google Chrome.");
        window.JarvisHistory.add("Pengenalan suara tidak didukung browser ini.", "peringatan");
      }
    }).catch(function (err) {
      busy = false; powerBtn.disabled = false;
      var msg = micErrorMessage(err);
      setLed("Mic", "bad", "Gagal");
      say(msg);
      window.JarvisHistory.add(msg, "peringatan");
    });
  }

  function turnOff(reason) {
    window.JarvisSpeech.stop();
    window.JarvisMic.stop();
    online = false;
    renderPower();
    setLed("Mic", "", "Mati");
    setLed("Speech", "", "Mati");
    interimEl.textContent = "";
    say(reason || "Sistem offline. Tekan tombol untuk mengaktifkan.");
    window.JarvisHistory.add("Sistem dinonaktifkan.", "sistem");
  }

  powerBtn.addEventListener("click", function () {
    if (online) turnOff(); else turnOn();
  });

  // ---------- Handler pengenalan suara ----------
  window.JarvisSpeech.on({
    onState: function (state) {
      if (!online) return;
      if (state === "listening") {
        setLed("Speech", "ok", "Mendengarkan");
        say("Mendengarkan... silakan bicara.");
      } else if (state === "restarting") {
        setLed("Speech", "", "Menyambung");
      }
    },
    onInterim: function (text) { interimEl.textContent = text + " ..."; },
    onFinal: function (text) {
      interimEl.textContent = "";
      heard.push(text);
      if (heard.length > 4) heard.shift();
      renderHeard();
      window.JarvisHistory.add("Terdengar: \u201C" + text + "\u201D", "info");
    },
    onError: function (code) {
      var msg = speechErrorMessage(code);
      say(msg);
      window.JarvisHistory.add(msg, "peringatan");
    },
    onFatal: function (code) {
      turnOff(speechErrorMessage(code) + " Sistem dinonaktifkan.");
    }
  });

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

  var hasRecognition = window.JarvisSpeech.supported();
  var hasSynthesis = "speechSynthesis" in window;
  var secure = window.isSecureContext;

  addCompat("Pengenalan suara", hasRecognition, "Tersedia", "Tidak ada");
  addCompat("Suara keluaran", hasSynthesis, "Tersedia", "Tidak ada");
  addCompat("Koneksi aman (HTTPS)", secure, "Aman", "Tidak aman");

  var hint = document.getElementById("compatHint");
  if (!hasRecognition) {
    hint.textContent = "Browser ini tidak mendukung pengenalan suara. Gunakan Google Chrome.";
  } else if (!secure) {
    hint.textContent = "Mikrofon hanya bisa dipakai lewat HTTPS atau localhost. Deploy ke Vercel untuk mencobanya.";
  } else {
    hint.textContent = "Browser Anda siap. Tekan AKTIFKAN lalu izinkan mikrofon.";
  }

  window.JarvisHistory.add("Dashboard dimuat.", "info");
})();
