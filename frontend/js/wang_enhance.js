/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-06 | 大模型：DeepSeek-V4.1-Flash
 * 说明：全站通用交互增强 —— 返回顶部、下拉刷新、图片懒加载、空列表骨架屏、页面淡入动画。
 *       引入即自动生效，不依赖任何第三方库。
 */
(function () {
  'use strict';

  /* ==================== 注入样式 ==================== */
  var wangStyle = document.createElement('style');
  wangStyle.id = 'wangEnhanceStyle';
  wangStyle.textContent = [
    /* 页面淡入（仅用 opacity，避免 transform 使 fixed 定位元素相对容器定位） */
    '.wang-page-enter{animation:wangPageFade .3s ease both;}',
    '@keyframes wangPageFade{from{opacity:0;}to{opacity:1;}}',
    /* 返回顶部 */
    '.wang-backtop{position:fixed;right:16px;bottom:80px;width:42px;height:42px;border-radius:50%;',
    'background:#fff;color:#FF2442;font-size:20px;line-height:42px;text-align:center;cursor:pointer;',
    'box-shadow:0 4px 14px rgba(0,0,0,.16);z-index:900;opacity:0;visibility:hidden;transform:translateY(12px);',
    'transition:opacity .25s,transform .25s,visibility .25s;-webkit-user-select:none;user-select:none;}',
    '.wang-backtop.show{opacity:1;visibility:visible;transform:none;}',
    '.wang-backtop:active{background:#FF2442;color:#fff;}',
    '@media(min-width:520px){.wang-backtop{right:calc(50% - 240px + 18px);}}',
    /* 下拉刷新提示 */
    '.wang-ptr{position:fixed;top:0;left:50%;transform:translate(-50%,-60px);z-index:910;',
    'padding:7px 18px;border-radius:0 0 18px 18px;background:#FF2442;color:#fff;font-size:12px;',
    'box-shadow:0 4px 12px rgba(255,36,66,.3);opacity:0;transition:opacity .18s;}',
    '.wang-ptr.show{opacity:1;}',
    /* 骨架屏 */
    '.wang-skeleton-item{background:#fff;border-radius:12px;overflow:hidden;margin-bottom:10px;',
    'break-inside:avoid;box-shadow:0 1px 6px rgba(0,0,0,.04);}',
    '.wang-sk-cover{height:150px;background:#f2f2f2;',
    'background-image:linear-gradient(90deg,#f2f2f2 25%,#e9e9e9 37%,#f2f2f2 63%);',
    'background-size:400% 100%;animation:wangShimmer 1.3s ease infinite;}',
    '.wang-sk-line{height:12px;margin:12px 14px 0;border-radius:6px;background:#f2f2f2;',
    'background-image:linear-gradient(90deg,#f2f2f2 25%,#e9e9e9 37%,#f2f2f2 63%);',
    'background-size:400% 100%;animation:wangShimmer 1.3s ease infinite;}',
    '.wang-sk-line.short{width:55%;margin-bottom:14px;}',
    '@keyframes wangShimmer{0%{background-position:100% 50%;}100%{background-position:0 50%;}}'
  ].join('');
  document.head.appendChild(wangStyle);

  /* ==================== 页面淡入 ==================== */
  var wangShell = document.querySelector('.wang-shell, .wang-mobile-shell');
  if (wangShell) {
    wangShell.classList.add('wang-page-enter');
    wangShell.addEventListener('animationend', function () {
      wangShell.classList.remove('wang-page-enter');
    }, { once: true });
  }

  /* ==================== 图片懒加载 ==================== */
  function wangMarkLazy(scope) {
    (scope || document).querySelectorAll('img:not([loading])').forEach(function (img) {
      img.setAttribute('loading', 'lazy');
    });
  }
  wangMarkLazy(document);

  // 监听后续动态插入的图片 / 清理已填充容器的骨架屏
  if (window.MutationObserver) {
    var wangObserver = new MutationObserver(function (records) {
      records.forEach(function (rec) {
        // 容器一旦有真实子元素，移除残留骨架屏
        if (rec.addedNodes.length && rec.target && rec.target.children) {
          var box = rec.target;
          var skel = [];
          var real = false;
          for (var i = 0; i < box.children.length; i++) {
            var c = box.children[i];
            if (c.classList && c.classList.contains('wang-skeleton-item')) skel.push(c);
            else real = true;
          }
          if (real && skel.length) skel.forEach(function (s) { s.parentNode.removeChild(s); });
        }
        // 图片懒加载
        rec.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.tagName === 'IMG' && !node.getAttribute('loading')) {
            node.setAttribute('loading', 'lazy');
          } else if (node.querySelectorAll) {
            wangMarkLazy(node);
          }
        });
      });
    });
    wangObserver.observe(document.body, { childList: true, subtree: true });
  }

  /* ==================== 空列表骨架屏 ==================== */
  var wangSkeletonTargets = ['#wangWaterfall', '#wangGrid', '#wangFollowList', '#wangShop'];
  function wangRenderSkeletons() {
    wangSkeletonTargets.forEach(function (sel) {
      var box = document.querySelector(sel);
      // 容器为空时才注入，真实数据渲染会 innerHTML 覆盖，自动消失
      if (!box || box.children.length) return;
      var html = '';
      for (var i = 0; i < 6; i++) {
        html += '<div class="wang-skeleton-item">' +
          '<div class="wang-sk-cover"></div>' +
          '<div class="wang-sk-line"></div>' +
          '<div class="wang-sk-line short"></div>' +
          '</div>';
      }
      box.innerHTML = html;
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wangRenderSkeletons);
  } else {
    wangRenderSkeletons();
  }

  /* ==================== 返回顶部 ==================== */
  var wangTopBtn = document.createElement('div');
  wangTopBtn.className = 'wang-backtop';
  wangTopBtn.innerHTML = '↑';
  wangTopBtn.title = '返回顶部';
  document.body.appendChild(wangTopBtn);

  var wangLastScroller = null;
  function wangScrollTopOf(el) {
    if (!el || el === document || el === document.documentElement || el === document.body) {
      return window.pageYOffset || document.documentElement.scrollTop || 0;
    }
    return el.scrollTop || 0;
  }
  // 捕获阶段监听，兼容 window 与内部滚动容器
  window.addEventListener('scroll', function (e) {
    var t = e.target;
    if (t === document) t = document.scrollingElement || document.documentElement;
    wangLastScroller = t;
    var top = wangScrollTopOf(t);
    wangTopBtn.classList.toggle('show', top > 300);
  }, true);

  wangTopBtn.addEventListener('click', function () {
    var el = wangLastScroller;
    if (!el || el === document.scrollingElement || el === document.documentElement || el === document.body) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (el.scrollTo) el.scrollTo({ top: 0, behavior: 'smooth' });
      else el.scrollTop = 0;
    }
  });

  /* ==================== 下拉刷新（触摸设备） ==================== */
  (function () {
    if (!('ontouchstart' in window)) return;
    var startY = 0, pulling = false, dist = 0;
    var ptr = document.createElement('div');
    ptr.className = 'wang-ptr';
    ptr.textContent = '下拉刷新';
    document.body.appendChild(ptr);

    function wangScroller() {
      return document.querySelector('.wang-shell, .wang-mobile-shell');
    }
    function wangTop() {
      var el = wangScroller();
      if (el && el.scrollHeight > el.clientHeight + 2) return el.scrollTop || 0;
      return window.pageYOffset || document.documentElement.scrollTop || 0;
    }

    document.addEventListener('touchstart', function (e) {
      if (wangTop() <= 0) {
        startY = e.touches[0].clientY;
        pulling = true;
        dist = 0;
      } else {
        pulling = false;
      }
    }, { passive: true });

    document.addEventListener('touchmove', function (e) {
      if (!pulling) return;
      var dy = e.touches[0].clientY - startY;
      if (dy > 0) {
        dist = Math.min(dy * 0.5, 80);
        ptr.style.transform = 'translate(-50%,' + dist + 'px)';
        ptr.classList.add('show');
        ptr.textContent = dist > 58 ? '松开刷新' : '下拉刷新';
        if (dy > 20 && e.cancelable) e.preventDefault();
      }
    }, { passive: false });

    document.addEventListener('touchend', function () {
      if (!pulling) return;
      pulling = false;
      if (dist > 58) {
        ptr.textContent = '刷新中...';
        setTimeout(function () { location.reload(); }, 300);
      } else {
        ptr.classList.remove('show');
        ptr.style.transform = 'translate(-50%,-60px)';
      }
    });
  })();
})();