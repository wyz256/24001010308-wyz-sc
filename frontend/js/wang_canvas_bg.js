/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页 canvas 背景动画（踏雪寻梅：飘雪 + 零星梅瓣），纯原生实现，无任何第三方库。
 */
(function () {
  var wangCanvas = document.getElementById('wangCanvas');
  if (!wangCanvas) {
    return;
  }

  var wangCtx = wangCanvas.getContext('2d');
  var wangWidth = 0;
  var wangHeight = 0;
  var wangFlakes = [];
  var wangPetals = [];
  var wangRafId = 0;
  var wangLastTime = 0;

  function wangResize() {
    var wangDpr = window.devicePixelRatio || 1;
    wangWidth = window.innerWidth;
    wangHeight = window.innerHeight;
    wangCanvas.width = wangWidth * wangDpr;
    wangCanvas.height = wangHeight * wangDpr;
    wangCtx.setTransform(wangDpr, 0, 0, wangDpr, 0, 0);
    wangCreateParticles();
  }

  // 雪花：数量随视口面积变化，越靠近镜头的雪花越大越快
  function wangCreateFlakes() {
    var wangCount = Math.min(150, Math.max(60, Math.round((wangWidth * wangHeight) / 11000)));
    wangFlakes = [];
    for (var wangI = 0; wangI < wangCount; wangI++) {
      wangFlakes.push({
        wangX: Math.random() * wangWidth,
        wangY: Math.random() * wangHeight,
        wangR: 0.8 + Math.random() * 2.3,
        wangVy: 0.26 + Math.random() * 0.9,
        wangVx: -0.24 + Math.random() * 0.48,
        wangSwing: 0.35 + Math.random() * 1.05,
        wangPhase: Math.random() * Math.PI * 2,
        wangAlpha: 0.35 + Math.random() * 0.5
      });
    }
  }

  // 梅瓣：几片花瓣随风缓慢飘落并自转
  function wangCreatePetals() {
    wangPetals = [];
    var wangPetalCount = 7;
    for (var wangI = 0; wangI < wangPetalCount; wangI++) {
      wangPetals.push(wangCreatePetal(Math.random() * wangHeight));
    }
  }

  function wangCreatePetal(wangStartY) {
    return {
      wangX: Math.random() * wangWidth,
      wangY: wangStartY == null ? -20 : wangStartY,
      wangR: 3.4 + Math.random() * 2.6,
      wangVy: 0.5 + Math.random() * 0.7,
      wangVx: 0.28 + Math.random() * 0.5,
      wangRot: Math.random() * Math.PI * 2,
      wangRotSpeed: (Math.random() - 0.5) * 0.03,
      wangAlpha: 0.55 + Math.random() * 0.35
    };
  }

  function wangCreateParticles() {
    wangCreateFlakes();
    wangCreatePetals();
  }

  function wangDrawFlake(wangFlake) {
    // 外层淡蓝光晕 + 内层雪点，保证浅色背景下也有层次
    wangCtx.beginPath();
    wangCtx.arc(wangFlake.wangX, wangFlake.wangY, wangFlake.wangR * 2.2, 0, Math.PI * 2);
    wangCtx.fillStyle = 'rgba(139, 170, 205, ' + (wangFlake.wangAlpha * 0.28).toFixed(2) + ')';
    wangCtx.fill();

    wangCtx.beginPath();
    wangCtx.arc(wangFlake.wangX, wangFlake.wangY, wangFlake.wangR, 0, Math.PI * 2);
    wangCtx.fillStyle = 'rgba(255, 255, 255, ' + wangFlake.wangAlpha.toFixed(2) + ')';
    wangCtx.fill();
  }

  function wangDrawPetal(wangPetal) {
    wangCtx.save();
    wangCtx.translate(wangPetal.wangX, wangPetal.wangY);
    wangCtx.rotate(wangPetal.wangRot);
    wangCtx.beginPath();
    wangCtx.ellipse(0, 0, wangPetal.wangR * 1.6, wangPetal.wangR, 0, 0, Math.PI * 2);
    wangCtx.fillStyle = 'rgba(226, 138, 160, ' + wangPetal.wangAlpha.toFixed(2) + ')';
    wangCtx.fill();
    wangCtx.restore();
  }

  function wangDraw(wangNow) {
    var wangDelta = wangLastTime && wangNow ? Math.min((wangNow - wangLastTime) / 16.67, 3) : 1;
    wangLastTime = wangNow || 0;

    wangCtx.clearRect(0, 0, wangWidth, wangHeight);

    var wangI;

    // 飘雪
    for (wangI = 0; wangI < wangFlakes.length; wangI++) {
      var wangFlake = wangFlakes[wangI];
      wangFlake.wangPhase += 0.012 * wangDelta;
      wangFlake.wangX += (wangFlake.wangVx + Math.sin(wangFlake.wangPhase) * wangFlake.wangSwing) * wangDelta;
      wangFlake.wangY += wangFlake.wangVy * wangDelta;

      if (wangFlake.wangY > wangHeight + 6) {
        wangFlake.wangY = -6;
        wangFlake.wangX = Math.random() * wangWidth;
      }
      if (wangFlake.wangX < -8) {
        wangFlake.wangX = wangWidth + 8;
      } else if (wangFlake.wangX > wangWidth + 8) {
        wangFlake.wangX = -8;
      }

      wangDrawFlake(wangFlake);
    }

    // 梅瓣
    for (wangI = 0; wangI < wangPetals.length; wangI++) {
      var wangPetal = wangPetals[wangI];
      wangPetal.wangX += wangPetal.wangVx * wangDelta;
      wangPetal.wangY += wangPetal.wangVy * wangDelta;
      wangPetal.wangRot += wangPetal.wangRotSpeed * wangDelta;

      if (wangPetal.wangY > wangHeight + 30 || wangPetal.wangX > wangWidth + 30) {
        wangPetals[wangI] = wangCreatePetal(-20);
        continue;
      }

      wangDrawPetal(wangPetal);
    }

    wangRafId = window.requestAnimationFrame(wangDraw);
  }

  window.addEventListener('resize', wangResize);

  // 页面隐藏时暂停动画，降低资源占用
  document.addEventListener('visibilitychange', function () {
    window.cancelAnimationFrame(wangRafId);
    if (!document.hidden) {
      wangLastTime = 0;
      wangDraw();
    }
  });

  wangResize();
  wangDraw();
})();
