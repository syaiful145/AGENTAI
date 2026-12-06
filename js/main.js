/*
 * visualizer.js - Visualisasi gelombang suara pada elemen <canvas>.
 * Tahap 1: gelombang hanya animasi demo (belum membaca mikrofon).
 * Tahap 2: kita akan memanggil JarvisWave.setLevel(0..1) dengan volume mikrofon asli.
 */
(function () {
  var canvas = document.getElementById("wave");
  var ctx = canvas.getContext("2d");
  var active = false;     // ON / OFF
  var level = 0;          // 0..1, tinggi gelombang (target)
  var shown = 0;          // nilai yang digambar (dihaluskan)
  var t = 0;

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    var w = canvas.clientWidth, h = canvas.clientHeight, mid = h / 2;
    ctx.clearRect(0, 0, w, h);

    // Saat aktif tanpa input suara, beri gelombang "bernapas" yang lembut
    var target = active ? Math.max(level, 0.12 + 0.05 * Math.sin(t / 25)) : 0.02;
    shown += (target - shown) * 0.08;
    t += 1;

    var layers = [
      { alpha: 1.0, amp: 1.0, freq: 0.020, speed: 0.06, width: 2 },
      { alpha: 0.5, amp: 0.7, freq: 0.032, speed: -0.045, width: 1.5 },
      { alpha: 0.3, amp: 0.45, freq: 0.050, speed: 0.08, width: 1 }
    ];
    layers.forEach(function (L) {
      ctx.beginPath();
      for (var x = 0; x <= w; x += 3) {
        var envelope = Math.sin((x / w) * Math.PI);           // ujung kiri/kanan mengecil
        var y = mid + Math.sin(x * L.freq + t * L.speed) * (mid * 0.9) * shown * L.amp * envelope;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = active ? "rgba(0,229,255," + L.alpha + ")" : "rgba(0,229,255,0.25)";
      ctx.lineWidth = L.width;
      ctx.shadowColor = "#00e5ff";
      ctx.shadowBlur = active ? 10 : 0;
      ctx.stroke();
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);

  window.JarvisWave = {
    setActive: function (v) { active = !!v; if (!v) level = 0; },
    setLevel: function (v) { level = Math.max(0, Math.min(1, v)); }
  };
})();
