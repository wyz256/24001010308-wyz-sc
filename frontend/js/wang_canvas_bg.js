/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页 canvas 背景动画（粒子连线），纯原生实现，无任何第三方库。
 */
(function () {
  var wangCanvas = document.getElementById('wangCanvas');
  if (!wangCanvas) {
    return;
  }

  var wangCtx = wangCanvas.getContext('2d');
  var wangParticles = [];
  var wangWidth = 0;
  var wangHeight = 0;
  var wangDpr = 1;
  var wangRafId = 0;
  var wangLinkDist = 132;
  var wangMouse = { wangX: null, wangY: null, wangActive: false };

  // 按视口大小计算画布尺寸与粒子数量
  function wangResize() {
    wangDpr = window.devicePixelRatio || 1;
    wangWidth = window.innerWidth;
    wangHeight = window.innerHeight;
    wangCanvas.width = wangWidth * wangDpr;
    wangCanvas.height = wangHeight * wangDpr;
    wangCtx.setTransform(wangDpr, 0, 0, wangDpr, 0, 0);
    wangCreateParticles();
  }

  function wangCreateParticles() {
    var wangCount = Math.min(96, Math.max(34, Math.floor((wangWidth * wangHeight) / 17000)));
    wangParticles = [];
    for (var wangI = 0; wangI < wangCount; wangI++) {
      wangParticles.push({
        wangX: Math.random() * wangWidth,
        wangY: Math.random() * wangHeight,
        wangVx: (Math.random() - 0.5) * 0.42,
        wangVy: (Math.random() - 0.5) * 0.42,
        wangR: Math.random() * 1.6 + 0.9
      });
    }
  }

  // 计算鼠标与粒子距离，产生轻微吸附效果
  function wangAttract(wangParticle) {
    if (!wangMouse.wangActive) {
      return;
    }
    var wangDx = wangMouse.wangX - wangParticle.wangX;
    var wangDy = wangMouse.wangY - wangParticle.wangY;
    var wangDistance = Math.sqrt(wangDx * wangDx + wangDy * wangDy);
    if (wangDistance < 150 && wangDistance > 0.1) {
      wangParticle.wangX += (wangDx / wangDistance) * 0.22;
      wangParticle.wangY += (wangDy / wangDistance) * 0.22;
    }
  }

  function wangDraw() {
    wangCtx.clearRect(0, 0, wangWidth, wangHeight);

    var wangI;
    var wangJ;
    // 粒子连线
    for (wangI = 0; wangI < wangParticles.length; wangI++) {
      for (wangJ = wangI + 1; wangJ < wangParticles.length; wangJ++) {
        var wangA = wangParticles[wangI];
        var wangB = wangParticles[wangJ];
        var wangDx = wangA.wangX - wangB.wangX;
        var wangDy = wangA.wangY - wangB.wangY;
        var wangDist = Math.sqrt(wangDx * wangDx + wangDy * wangDy);
        if (wangDist < wangLinkDist) {
          var wangAlpha = (1 - wangDist / wangLinkDist) * 0.34;
          wangCtx.strokeStyle = 'rgba(79, 140, 255, ' + wangAlpha.toFixed(3) + ')';
          wangCtx.lineWidth = 0.8;
          wangCtx.beginPath();
          wangCtx.moveTo(wangA.wangX, wangA.wangY);
          wangCtx.lineTo(wangB.wangX, wangB.wangY);
          wangCtx.stroke();
        }
      }
    }

    // 粒子本体
    for (wangI = 0; wangI < wangParticles.length; wangI++) {
      var wangP = wangParticles[wangI];
      wangP.wangX += wangP.wangVx;
      wangP.wangY += wangP.wangVy;

      if (wangP.wangX < 0 || wangP.wangX > wangWidth) {
        wangP.wangVx = -wangP.wangVx;
      }
      if (wangP.wangY < 0 || wangP.wangY > wangHeight) {
        wangP.wangVy = -wangP.wangVy;
      }

      wangAttract(wangP);

      wangCtx.beginPath();
      wangCtx.arc(wangP.wangX, wangP.wangY, wangP.wangR, 0, Math.PI * 2);
      wangCtx.fillStyle = 'rgba(147, 197, 255, 0.72)';
      wangCtx.fill();
    }

    wangRafId = window.requestAnimationFrame(wangDraw);
  }

  window.addEventListener('resize', wangResize);
  window.addEventListener('mousemove', function (wangEvent) {
    wangMouse.wangX = wangEvent.clientX;
    wangMouse.wangY = wangEvent.clientY;
    wangMouse.wangActive = true;
  });
  window.addEventListener('mouseleave', function () {
    wangMouse.wangActive = false;
  });

  // 页面隐藏时暂停动画，降低资源占用
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      window.cancelAnimationFrame(wangRafId);
    } else {
      window.cancelAnimationFrame(wangRafId);
      wangDraw();
    }
  });

  wangResize();
  wangDraw();
})();
