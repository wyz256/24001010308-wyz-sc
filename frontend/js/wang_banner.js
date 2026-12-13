/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-13 | 大模型：DeepSeek-V4.1-Flash
 * 说明：发现 / 同城 / 市集共用的运营轮播位。
 *      原生横向滚动吸附实现左右滑动，4 秒自动播放，右下角圆点指示；图片全部取自本地 images/banner/。
 */

/* 三个页面的轮播内容：tag=角标，title=主标题，sub=副标题 */
var wangBannerData = {
  discover: [
    { img: 'images/banner/banner_food.jpg',    tag: '精选专题', title: '深夜食堂 · 城市里的 12 家小馆', sub: '美食 · 3.2 万人看过' },
    { img: 'images/banner/banner_travel.jpg',  tag: '周末去哪儿', title: '海边的日落只等你 20 分钟',    sub: '旅行 · 1.8 万人收藏' },
    { img: 'images/banner/banner_outfit.jpg',  tag: '秋冬穿搭', title: '一件大衣穿出三种风格',          sub: '穿搭 · 9,204 人收藏' }
  ],
  local: [
    { img: 'images/banner/banner_city.jpg',    tag: '同城探店', title: '星海广场周边 · 氛围感餐厅 8 家', sub: '大连 · 距你 1.2km' },
    { img: 'images/banner/banner_coffee.jpg',  tag: '咖啡地图', title: '一杯手冲，坐一下午',              sub: '大连 · 中山区 · 步行 900m' },
    { img: 'images/banner/banner_hike.jpg',    tag: '周末出行', title: '近郊徒步 3 条轻量路线',          sub: '大连 · 周边 40km 内' }
  ],
  market: [
    { img: 'images/banner/banner_store.jpg',   tag: '市集上新', title: '本周好货 · 潮牌店铺直降',        sub: '已售 1.2 万件' },
    { img: 'images/banner/banner_shopping.jpg', tag: '限时补贴', title: '秋冬新衣 · 满 299 减 60',       sub: '今日 24:00 结束' },
    { img: 'images/banner/banner_home.jpg',    tag: '家居好物', title: '小户型也能住得敞亮',              sub: '家居 · 好评率 98%' }
  ]
};

/**
 * 渲染轮播位
 * @param {string} boxId  容器 id
 * @param {string} preset discover / local / market
 */
function wangInitBanner(boxId, preset) {
  var box = document.getElementById(boxId);
  var list = wangBannerData[preset];
  if (!box || !list || !list.length) return;

  var track = document.createElement('div');
  track.className = 'wb-track';
  var dots = document.createElement('div');
  dots.className = 'wb-dots';

  list.forEach(function (s, i) {
    var a = document.createElement('a');
    a.className = 'wb-slide';
    a.href = 'javascript:;';
    a.setAttribute('aria-label', s.title);
    a.style.backgroundImage = 'url("' + s.img + '")';
    a.innerHTML =
      '<span class="wb-tag">' + s.tag + '</span>' +
      '<span class="wb-text"><span class="wb-title">' + s.title + '</span>' +
      '<span class="wb-sub">' + s.sub + '</span></span>';
    a.addEventListener('click', function () {
      if (typeof wangAlert === 'function') wangAlert(s.title);
      else console.log('[banner]', s.title);
    });
    track.appendChild(a);

    var d = document.createElement('i');
    if (i === 0) d.className = 'on';
    dots.appendChild(d);
  });

  box.appendChild(track);
  box.appendChild(dots);
  console.log('[banner]', preset, list.length + ' 张');

  var dotsList = dots.querySelectorAll('i');
  var current = 0;

  function syncDots() {
    var idx = Math.round(track.scrollLeft / track.clientWidth);
    if (idx === current) return;
    current = idx;
    for (var i = 0; i < dotsList.length; i++) {
      dotsList[i].className = (i === idx) ? 'on' : '';
    }
  }

  function goTo(idx) {
    track.scrollTo({ left: idx * track.clientWidth, behavior: 'smooth' });
  }

  track.addEventListener('scroll', syncDots, { passive: true });

  /* 自动播放：用户手动操作后暂停 6 秒再恢复 */
  var timer = null;
  function play() {
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      goTo((Math.round(track.scrollLeft / track.clientWidth) + 1) % list.length);
    }, 4000);
  }
  function pause() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  track.addEventListener('touchstart', pause, { passive: true });
  track.addEventListener('pointerdown', pause);
  track.addEventListener('touchend', function () { setTimeout(play, 6000); }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pause(); else play();
  });

  play();
}