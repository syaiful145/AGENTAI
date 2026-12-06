/*
 * mic.js - Mengakses mikrofon dan mengukur volume suara (Tahap 2).
 * Volume dikirim ke gelombang suara (JarvisWave.setLevel).
 * PENTING: audio TIDAK direkam dan TIDAK disimpan; hanya diukur lalu dibuang.
 */
(function () {
  var stream = null, audioCtx = null, analyser = null, data = null;
  var running = false, rafId = 0;

  function loop() {
    if (!running) return;
    analyser.getByteTimeDomainData(data);
    var sum = 0;
    for (var i = 0; i < data.length; i++) {
      var v = (data[i] - 128) / 128;     // nilai -1..1
      sum += v * v;
    }
    var rms = Math.sqrt(sum / data.length);          // volume rata-rata
    window.JarvisWave.setLevel(Math.min(1, rms * 5)); // dikuatkan agar terlihat
    rafId = requestAnimationFrame(loop);
  }

  // Mengembalikan Promise. Gagal jika izin ditolak / tidak ada mikrofon / bukan HTTPS.
  function start() {
    if (running) return Promise.resolve();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      var e = new Error("getUserMedia tidak tersedia");
      e.name = "NotSupportedError";
      return Promise.reject(e);
    }
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true }
    }).then(function (s) {
      stream = s;
      var AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      var source = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      data = new Uint8Array(analyser.fftSize);
      running = true;
      loop();
    });
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
    if (stream) {
      stream.getTracks().forEach(function (t) { t.stop(); });   // mematikan lampu mikrofon
      stream = null;
    }
    if (audioCtx) { audioCtx.close(); audioCtx = null; }
    window.JarvisWave.setLevel(0);
  }

  window.JarvisMic = { start: start, stop: stop, isRunning: function () { return running; } };
})();
