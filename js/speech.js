/*
 * speech.js - Pengenalan suara bahasa Indonesia dengan Web Speech API (Tahap 2).
 * Chrome menghentikan pengenalan sendiri setelah diam beberapa detik, jadi
 * file ini otomatis menyalakannya lagi selama pengguna masih ingin mendengarkan.
 * Teks hasil pengenalan dikirim ke main.js lewat handler; tidak disimpan di sini.
 */
(function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null;
  var wanted = false;          // true = pengguna ingin JARVIS mendengarkan
  var errorStreak = 0;         // jumlah error beruntun (untuk berhenti jika terus gagal)
  var restartTimer = null;
  var MAX_ERRORS = 5;
  var h = { onState: function () {}, onInterim: function () {}, onFinal: function () {},
            onError: function () {}, onFatal: function () {} };

  function create() {
    rec = new SR();
    rec.lang = "id-ID";
    rec.continuous = true;        // terus mendengarkan, tidak berhenti setelah satu kalimat
    rec.interimResults = true;    // tampilkan teks sementara saat masih bicara
    rec.maxAlternatives = 1;

    rec.onstart = function () { h.onState("listening"); };

    rec.onresult = function (event) {
      var interim = "", finalText = "";
      for (var i = event.resultIndex; i < event.results.length; i++) {
        var r = event.results[i];
        if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript;
      }
      if (interim) h.onInterim(interim.trim());
      if (finalText.trim()) { errorStreak = 0; h.onFinal(finalText.trim()); }
    };

    rec.onerror = function (event) {
      var code = event.error;
      if (code === "no-speech" || code === "aborted") return;   // normal, bukan masalah
      errorStreak++;
      h.onError(code);
      if (code === "not-allowed" || code === "service-not-allowed") {
        wanted = false; h.onFatal(code);
      } else if (errorStreak >= MAX_ERRORS) {
        wanted = false; h.onFatal(code);
      }
    };

    rec.onend = function () {
      if (!wanted) { h.onState("stopped"); return; }
      h.onState("restarting");
      var delay = Math.min(300 + errorStreak * 500, 3000);
      clearTimeout(restartTimer);
      restartTimer = setTimeout(function () {
        if (!wanted) return;
        try { rec.start(); } catch (e) { /* sudah berjalan */ }
      }, delay);
    };
  }

  function start() {
    if (!SR) return false;
    wanted = true;
    errorStreak = 0;
    if (!rec) create();
    try { rec.start(); } catch (e) { /* sudah berjalan */ }
    return true;
  }

  function stop() {
    wanted = false;
    clearTimeout(restartTimer);
    if (rec) { try { rec.abort(); } catch (e) {} }
  }

  window.JarvisSpeech = {
    supported: function () { return !!SR; },
    on: function (handlers) { for (var k in handlers) h[k] = handlers[k]; },
    start: start,
    stop: stop
  };
})();
