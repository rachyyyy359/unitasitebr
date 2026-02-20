(function () {
  'use strict';

  var canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var fontSize = 16;
  var columns = 0;
  var drops = [];
  var trailLength = 18;
  var targetFps = 30;
  var running = true;
  var lastFrameAt = 0;
  var isLowPower = false;
  var cssW = 0;
  var cssH = 0;

  // Matrix-style: numbers + Latin + katakana
  var chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var charArr = chars.split('');

  function detectLowPower() {
    try {
      var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      var saveData = !!(conn && conn.saveData);
      var dm = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : 0;
      var hc = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 0;
      isLowPower = saveData || (dm && dm <= 4) || (hc && hc <= 4);
    } catch (_) {
      isLowPower = false;
    }

    if (isLowPower) {
      targetFps = 20;
      fontSize = 18;
      trailLength = 12;
      canvas.style.opacity = '0.65';
    } else {
      targetFps = 30;
      fontSize = 16;
      trailLength = 18;
      canvas.style.opacity = '0.85';
    }
  }

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    if (isLowPower) dpr = Math.min(dpr, 1.25);
    else dpr = Math.min(dpr, 1.5);

    cssW = window.innerWidth;
    cssH = window.innerHeight;

    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    columns = Math.floor(cssW / fontSize);
    drops = [];
    for (var i = 0; i < columns; i++) {
      drops[i] = Math.random() * -30;
    }
  }

  function draw() {
    // Fade trail (semi-transparent black)
    ctx.fillStyle = 'rgba(6, 9, 15, 0.055)';
    ctx.fillRect(0, 0, cssW, cssH);

    ctx.font = fontSize + 'px monospace';

    for (var c = 0; c < columns; c++) {
      var x = c * fontSize;
      var headY = drops[c] * fontSize;

      // Trail: characters above the head, darker green
      for (var t = 1; t <= trailLength; t++) {
        var trailY = headY - t * fontSize;
        if (trailY < -fontSize) continue;
        var alpha = 1 - (t / trailLength) * 0.9;
        ctx.fillStyle = 'rgba(0, 255, 65, ' + (alpha * 0.35) + ')';
        ctx.fillText(charArr[Math.floor(Math.random() * charArr.length)], x, trailY);
      }

      // Head: bright matrix green, sometimes white
      var headChar = charArr[Math.floor(Math.random() * charArr.length)];
      ctx.fillStyle = Math.random() > 0.97 ? '#f8e809' : '#ffe600';
      ctx.fillText(headChar, x, headY);

      if (headY > cssH + trailLength * fontSize && Math.random() > 0.97) {
        drops[c] = 0;
      }
      drops[c]++;
    }
  }

  function loop() {
    if (!running) {
      requestAnimationFrame(loop);
      return;
    }

    var now = performance.now();
    var frameMs = 1000 / targetFps;
    if (now - lastFrameAt >= frameMs) {
      lastFrameAt = now;
      try {
        draw();
      } catch (_) {
        running = false;
      }
    }
    requestAnimationFrame(loop);
  }

  function onVisibilityChange() {
    running = !document.hidden;
    if (running) lastFrameAt = 0;
  }

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibilityChange);

  detectLowPower();
  resize();
  loop();
})();