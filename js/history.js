/*
 * history.js - Panel Riwayat Aktivitas.
 * Tahap 1: riwayat hanya disimpan di memori halaman (hilang saat refresh).
 * Tahap 7 nanti: sebagian aktivitas penting akan disimpan ke database Neon.
 */
(function () {
  var MAX_ENTRIES = 50;          // batas agar daftar tidak menumpuk
  var entries = [];
  var listEl = document.getElementById("historyList");

  function pad(n) { return String(n).padStart(2, "0"); }
  function timeNow() {
    var d = new Date();
    return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }

  function render() {
    listEl.textContent = "";
    if (entries.length === 0) {
      var empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "Belum ada aktivitas.";
      listEl.appendChild(empty);
      return;
    }
    entries.forEach(function (e) {
      var li = document.createElement("li");
      li.className = "t-" + e.type;
      var t = document.createElement("time");
      t.textContent = e.time;
      var msg = document.createElement("span");
      msg.textContent = e.text;       // textContent = aman dari injeksi HTML
      li.appendChild(t);
      li.appendChild(msg);
      listEl.appendChild(li);
    });
  }

  // type: "info" | "sistem" | "peringatan"
  function add(text, type) {
    entries.unshift({ text: text, type: type || "info", time: timeNow() });
    if (entries.length > MAX_ENTRIES) entries.length = MAX_ENTRIES;
    render();
  }

  function clear() {
    entries = [];
    render();
  }

  document.getElementById("clearHistory").addEventListener("click", function () {
    clear();
  });

  window.JarvisHistory = { add: add, clear: clear };
  render();
})();
