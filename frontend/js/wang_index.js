/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页逻辑 —— 分类 Tab 横滑指示器 + 双列瀑布流 + 无限加载 + IntersectionObserver 节流。
 */
(function () {
  var API_BASE = 'http://localhost:9308/api';

  function wangFetch(url, opts) {
    opts = opts || {};
    return fetch(url.indexOf('http') === 0 ? url : API_BASE + url, {
      headers: { 'Content-Type': 'application/json' },
      method: opts.method || 'GET',
      body: opts.body || undefined
    }).then(function (r) { return r.json(); })
      .then(function (d) { console.log('[wang]', url, d); return d; })
      .catch(function (e) { console.error('[wang]', url, e); throw e; });
  }

  // ===== 分类 Tab =====
  var wangCategories = [];
  var wangActiveCatId = 0; // 0 = 全部
  var wangCatList = document.getElementById('wangCategoryList');
  var wangTabIndicator = document.getElementById('wangTabIndicator');

  function wangRenderCategories(list) {
    wangCategories = [{ id: 0, name: '全部' }].concat(list || []);
    wangCatList.innerHTML = '';
    wangCategories.forEach(function (cat, idx) {
      var el = document.createElement('span');
      el.className = 'wang_category_item' + (idx === 0 ? ' wang_category_active' : '');
      el.textContent = cat.name;
      el.dataset.id = cat.id;
      el.onclick = function () { wangSelectCategory(el, cat); };
      wangCatList.appendChild(el);
    });
    // 初始指示器位置
    setTimeout(function () { wangMoveIndicator(wangCatList.querySelector('.wang_category_active')); }, 30);
  }

  function wangMoveIndicator(target) {
    if (!target) return;
    var rect = target.getBoundingClientRect();
    var parentRect = wangCatList.getBoundingClientRect();
    wangTabIndicator.style.width = (rect.width - 4) + 'px';
    wangTabIndicator.style.transform = 'translateX(' + (rect.left - parentRect.left + wangCatList.scrollLeft + 2) + 'px)';
  }

  function wangSelectCategory(el, cat) {
    wangActiveCatId = cat.id;
    var items = wangCatList.querySelectorAll('.wang_category_item');
    items.forEach(function (i) { i.classList.remove('wang_category_active'); });
    el.classList.add('wang_category_active');
    wangMoveIndicator(el);
    // 滚动到可见
    el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    // 重置瀑布流
    wangResetFeed();
  }

  // ===== 瀑布流 =====
  var wangPage = 1;
  var wangPageSize = 10;
  var wangLoading = false;
  var wangHasMore = true;
  var wangFeed = document.getElementById('wangFeed');
  var wangSentinel = document.getElementById('wangSentinel');
  var wangLoadingEl = document.getElementById('wangLoading');
  var wangLoadingEndEl = document.getElementById('wangLoadingEnd');

  var wangImgPool = [
    'images/notes/note_beauty_01.jpg',
    'images/notes/note_coffee_01.jpg',
    'images/notes/note_dessert_01.jpg',
    'images/notes/note_fashion_01.jpg',
    'images/notes/note_food_01.jpg',
    'images/notes/note_home_01.jpg',
    'images/notes/note_outfit_01.jpg',
    'images/notes/note_travel_01.jpg'
  ];
  var wangDefaultTitles = [
    '今日妆容分享', '探店｜好喝到爆的咖啡店', '在家也能做的甜点', '本周穿搭合集',
    '宝藏小店合集', '出租屋改造前后对比', '周末出游穿搭', '第一次出远门旅行',
    '精致女孩的一天', '平价好物分享', '追剧零食清单', '健身餐食谱',
    '小众景点推荐', '手作礼物教程', '护肤心得整理', '房间布置灵感'
  ];

  function wangBuildMockNotes(page, size) {
    // 后端挂了就用 mock，保证 UI 能跑起来
    var list = [];
    var start = (page - 1) * size;
    for (var i = 0; i < size; i++) {
      var idx = start + i;
      list.push({
        id: idx + 1,
        cover: wangImgPool[idx % wangImgPool.length],
        title: wangDefaultTitles[idx % wangDefaultTitles.length] + (idx >= wangDefaultTitles.length ? ' (' + (idx + 1) + ')' : ''),
        author: '用户' + (100 + (idx * 7) % 50),
        avatar: 'images/avatar_default.jpg',
        likes: 100 + (idx * 37) % 5000
      });
    }
    return list;
  }

  function wangLoadNotes() {
    if (wangLoading || !wangHasMore) return;
    wangLoading = true;
    wangLoadingEl.style.display = 'block';

    var url = '/api/note/list?page=' + wangPage + '&size=' + wangPageSize;
    if (wangActiveCatId) url += '&category_id=' + wangActiveCatId;

    wangFetch(url).then(function (d) {
      var list = (d && d.data && d.data.list) || (d && d.data) || null;
      if (!list || !Array.isArray(list)) {
        // 后端没返回数据，使用 mock
        list = wangBuildMockNotes(wangPage, wangPageSize);
      }
      wangRenderCards(list);

      // 判断是否还有更多
      var total = (d && d.data && d.data.total) || 0;
      if (total && wangPage * wangPageSize >= total) wangHasMore = false;
      if (!list.length || list.length < wangPageSize) wangHasMore = false;

      wangPage++;
      wangLoading = false;
      wangLoadingEl.style.display = 'none';
      if (!wangHasMore) wangLoadingEndEl.style.display = 'block';
    }).catch(function () {
      // 失败也兜底 mock
      var list = wangBuildMockNotes(wangPage, wangPageSize);
      wangRenderCards(list);
      wangPage++;
      wangLoading = false;
      wangLoadingEl.style.display = 'none';
      if (wangPage > 3) wangHasMore = false;
    });
  }

  var wangCardAnimDelay = 0;
  function wangRenderCards(list) {
    list.forEach(function (note) {
      var card = document.createElement('a');
      card.className = 'wang_card animate__animated animate__fadeInUp';
      card.style.animationDelay = (wangCardAnimDelay * 50) + 'ms';
      wangCardAnimDelay++;
      card.href = 'note-detail.html?id=' + note.id;

      var cover = document.createElement('img');
      cover.className = 'wang_card_cover';
      cover.src = note.cover || wangImgPool[0];
      cover.alt = note.title || '';
      cover.loading = 'lazy';
      // 随机高度
      var heights = [140, 160, 180, 200];
      cover.style.height = heights[(note.id - 1) % heights.length] + 'px';

      var body = document.createElement('div');
      body.className = 'wang_card_body';

      var title = document.createElement('div');
      title.className = 'wang_card_title wang-clamp-2';
      title.textContent = note.title || '无题';

      var footer = document.createElement('div');
      footer.className = 'wang_card_footer';

      var author = document.createElement('div');
      author.className = 'wang_card_author';
      var avatar = document.createElement('img');
      avatar.className = 'wang_avatar';
      avatar.src = note.avatar || 'images/avatar_default.jpg';
      avatar.alt = '';
      var aname = document.createElement('span');
      aname.className = 'wang_author_name wang-clamp-1';
      aname.textContent = note.author || '小红书用户';
      author.appendChild(avatar);
      author.appendChild(aname);

      var like = document.createElement('div');
      like.className = 'wang_card_like';
      var heart = document.createElement('i');
      heart.className = 'wang_icon wang_icon_like';
      var lnum = document.createElement('span');
      lnum.textContent = (note.likes != null ? note.likes : 0);
      like.appendChild(heart);
      like.appendChild(lnum);

      footer.appendChild(author);
      footer.appendChild(like);

      body.appendChild(title);
      body.appendChild(footer);
      card.appendChild(cover);
      card.appendChild(body);
      wangFeed.appendChild(card);
    });
  }

  function wangResetFeed() {
    wangFeed.innerHTML = '';
    wangPage = 1;
    wangHasMore = true;
    wangCardAnimDelay = 0;
    wangLoadingEndEl.style.display = 'none';
    wangLoadNotes();
  }

  // ===== 无限加载 IntersectionObserver =====
  var wangSentinelThrottle = 0;
  var wangIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        var now = Date.now();
        if (now - wangSentinelThrottle < 500) return;
        wangSentinelThrottle = now;
        wangLoadNotes();
      }
    });
  }, { rootMargin: '200px' });
  wangIO.observe(wangSentinel);

  // ===== 搜索条点击跳 search =====
  var wangSearchBar = document.getElementById('wangSearchBar');
  wangSearchBar.addEventListener('click', function () {
    window.location.href = 'search.html';
  });

  // ===== 初始化 =====
  wangFetch('/api/category/list').then(function (d) {
    var list = (d && d.data) || [];
    wangRenderCategories(list);
  }).catch(function () {
    wangRenderCategories([
      { id: 1, name: '美妆' }, { id: 2, name: '美食' }, { id: 3, name: '穿搭' },
      { id: 4, name: '旅行' }, { id: 5, name: '家居' }, { id: 6, name: '健身' },
      { id: 7, name: '数码' }, { id: 8, name: '读书' }
    ]);
  });
  wangLoadNotes();
})();
