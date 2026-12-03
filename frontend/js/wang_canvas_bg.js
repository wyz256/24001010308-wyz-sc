/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：canvas 背景粒子动画（跟随鼠标 + 品牌红粒子 + 文字水印）。
 *       纯原生实现，无任何第三方库，pointer-events:none 不阻塞交互。
 */
(function () {
  var wangCanvas = document.getElementById('wangCanvas');
  if (!wangCanvas) return;

  var wangCtx = wangCanvas.getContext('2d');
  var wangW = 0, wangH = 0;
  var wangDpr = window.devicePixelRatio || 1;
  var wangParticles = [];
  var wangMouse = { x: -9999, y: -9999 };
  var wangRafId = 0;
  var wangText = '小红书 · RED';

  function wangResize() {
    wangDpr = window.devicePixelRatio || 1;
    wangW = window.innerWidth;
    wangH = window.innerHeight;
    wangCanvas.width = wangW * wangDpr;
    wangCanvas.height = wangH * wangDpr;
    wangCanvas.style.width = wangW + 'px';
    wangCanvas.style.height = wangH + 'px';
    wangCtx.setTransform(wangDpr, 0, 0, wangDpr, 0, 0);
    wangCreateParticles();
  }

  function wangCreateParticles() {
    var count = Math.min(80, Math.max(30, Math.round((wangW * wangH) / 22000)));
    wangParticles = [];
    for (var i = 0; i < count; i++) {
      wangParticles.push({
        x: Math.random() * wangW,
        y: Math.random() * wangH,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: 1.5 + Math.random() * 2.2,
        color: Math.random() > 0.5 ? 'rgba(255,36,66,' : 'rgba(255,160,180,',
        alpha: 0.12 + Math.random() * 0.25
      });
    }
  }

  function wangDrawWatermark() {
    wangCtx.save();
    wangCtx.font = '500 42px "PingFang SC","Microsoft YaHei",sans-serif';
    wangCtx.fillStyle = 'rgba(255,36,66,0.035)';
    wangCtx.textAlign = 'center';
    wangCtx.textBaseline = 'middle';
    // 多行斜向水印
    for (var y = wangH * 0.2; y < wangH * 1.3; y += 140) {
      for (var x = -wangW * 0.5; x < wangW * 1.5; x += 260) {
        wangCtx.save();
        wangCtx.translate(x, y);
        wangCtx.rotate(-Math.PI / 12);
        wangCtx.fillText(wangText, 0, 0);
        wangCtx.restore();
      }
    }
    wangCtx.restore();
  }

  function wangLoop() {
    wangCtx.clearRect(0, 0, wangW, wangH);

    // 水印
    wangDrawWatermark();

    // 粒子
    for (var i = 0; i < wangParticles.length; i++) {
      var p = wangParticles[i];

      // 鼠标吸引（半径 120px）
      var dx = wangMouse.x - p.x;
      var dy = wangMouse.y - p.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120 && dist > 0) {
        var force = (120 - dist) / 120 * 0.6;
        p.vx += (dx / dist) * force * 0.08;
        p.vy += (dy / dist) * force * 0.08;
      }

      p.x += p.vx;
      p.y += p.vy;

      // 摩擦
      p.vx *= 0.98;
      p.vy *= 0.98;

      // 边界反弹
      if (p.x < 0) { p.x = 0; p.vx *= -1; }
      if (p.x > wangW) { p.x = wangW; p.vx *= -1; }
      if (p.y < 0) { p.y = 0; p.vy *= -1; }
      if (p.y > wangH) { p.y = wangH; p.vy *= -1; }

      // 粒子连线（距离 < 100px）
      for (var j = i + 1; j < wangParticles.length; j++) {
        var p2 = wangParticles[j];
        var ddx = p.x - p2.x;
        var ddy = p.y - p2.y;
        var dd = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dd < 100) {
          wangCtx.beginPath();
          wangCtx.strokeStyle = 'rgba(255,36,66,' + ((1 - dd / 100) * 0.08).toFixed(3) + ')';
          wangCtx.lineWidth = 0.6;
          wangCtx.moveTo(p.x, p.y);
          wangCtx.lineTo(p2.x, p2.y);
          wangCtx.stroke();
        }
      }

      // 绘制粒子
      wangCtx.beginPath();
      wangCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      wangCtx.fillStyle = p.color + p.alpha.toFixed(2) + ')';
      wangCtx.fill();
    }

    wangRafId = requestAnimationFrame(wangLoop);
  }

  window.addEventListener('mousemove', function (e) {
    wangMouse.x = e.clientX;
    wangMouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', function () {
    wangMouse.x = -9999;
    wangMouse.y = -9999;
  });
  // 移动端触摸也跟随
  window.addEventListener('touchmove', function (e) {
    if (e.touches[0]) {
      wangMouse.x = e.touches[0].clientX;
      wangMouse.y = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('resize', wangResize);
  document.addEventListener('visibilitychange', function () {
    cancelAnimationFrame(wangRafId);
    if (!document.hidden) wangLoop();
  });

  wangResize();
  wangLoop();
})();
