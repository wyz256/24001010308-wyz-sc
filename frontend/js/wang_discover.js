/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：发现页逻辑 —— 分类 Tab（带「推荐」前置）+ Tag 云 + 瀑布流（category_id 过滤）。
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

  var wangCategories = [];
  var wangActiveCatId = 0;
  var wangCatList = document.getElementById('wangCategoryList');
  var wangTabIndicator = document.getElementById('wangTabIndicator');
  var wangTagCloud = document.getElementById('wangTagCloud');

  function wangRenderCategories(list) {
    // discover 多一个「推荐」在最前
    wangCategories = [{ id: 0, name: '推荐' }].concat(list || []);
    wangCatList.innerHTML = '';
    wangCategories.forEach(function (cat, idx) {
      var el = document.createElement('span');
      el.className = 'wang_category_item' + (idx === 0 ? ' wang_category_active' : '');
      el.textContent = cat.name;
      el.dataset.id = cat.id;
      el.onclick = function () { wangSelectCategory(el, cat); };
      wangCatList.appendChild(el);
    });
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
    el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });

    // 同步 Tag 云激活态
    var pills = wangTagCloud.querySelectorAll('.wang_pill');
    pills.forEach(function (p) {
      if (parseInt(p.dataset.id, 10) === cat.id) p.classList.add('wang_pill_active');
      else p.classList.remove('wang_pill_active');
    });

    wangResetFeed();
  }

  function wangRenderTagCloud(list) {
    wangTagCloud.innerHTML = '';
    (list || []).forEach(function (cat) {
      var pill = document.createElement('span');
      pill.className = 'wang_pill';
      pill.dataset.id = cat.id;
      pill.textContent = '#' + cat.name;
      pill.onclick = function () {
        // 切换 Tab 到对应分类
        var items = wangCatList.querySelectorAll('.wang_category_item');
        items.forEach(function (i) {
          if (parseInt(i.dataset.id, 10) === cat.id) {
            wangSelectCategory(i, cat);
          }
        });
      };
      wangTagCloud.appendChild(pill);
    });
  }

  // ===== 瀑布流（和 index 同逻辑） =====
  var wangPage = 1;
  var wangPageSize = 10;
  var wangLoading = false;
  var wangHasMore = true;
  var wangFeed = document.getElementById('wangFeed');
  var wangSentinel = document.getElementById('wangSentinel');
  var wangLoadingEl = document.getElementById('wangLoading');
  var wangLoadingEndEl = document.getElementById('wangLoadingEnd');

  var wangImgPool = [
    'images/notes/note_beauty_01.jpg', 'images/notes/note_coffee_01.jpg',
    'images/notes/note_dessert_01.jpg', 'images/notes/note_fashion_01.jpg',
    'images/notes/note_food_01.jpg', 'images/notes/note_home_01.jpg',
    'images/notes/note_outfit_01.jpg', 'images/notes/note_travel_01.jpg'
  ];
  var wangDefaultTitles = [
    '今日妆容分享', '探店｜好喝到爆的咖啡店', '在家也能做的甜点', '本周穿搭合集',
    '宝藏小店合集', '出租屋改造前后对比', '周末出游穿搭', '第一次出远门旅行'
  ];

  function wangBuildMockNotes(page, size) {
    var list = [];
    var start = (page - 1) * size;
    for (var i = 0; i < size; i++) {
      var idx = start + i;
      list.push({
        id: idx + 1,
        cover: wangImgPool[idx % wangImgPool.length],
        title: wangDefaultTitles[idx % wangDefaultTitles.length] + (idx >= wangDefaultTitles.length ? ' (' + (idx + 1) + ')' : ''),
        author: '用户' + (200 + (idx * 11) % 40),
        avatar: 'images/avatar_default.jpg',
        likes: 100 + (idx * 31) % 8000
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
      if (!list || !Array.isArray(list)) list = wangBuildMockNotes(wangPage, wangPageSize);
      wangRenderCards(list);
      var total = (d && d.data && d.data.total) || 0;
      if (total && wangPage * wangPageSize >= total) wangHasMore = false;
      if (!list.length || list.length < wangPageSize) wangHasMore = false;
      wangPage++;
      wangLoading = false;
      wangLoadingEl.style.display = 'none';
      if (!wangHasMore) wangLoadingEndEl.style.display = 'block';
    }).catch(function () {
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

  var wangIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) wangLoadNotes();
    });
  }, { rootMargin: '200px' });
  wangIO.observe(wangSentinel);

  // ===== 初始化 =====
  wangFetch('/api/category/list').then(function (d) {
    var list = (d && d.data) || [];
    wangRenderCategories(list);
    wangRenderTagCloud(list);
  }).catch(function () {
    var mockCats = [
      { id: 1, name: '美妆' }, { id: 2, name: '美食' }, { id: 3, name: '穿搭' },
      { id: 4, name: '旅行' }, { id: 5, name: '家居' }, { id: 6, name: '健身' },
      { id: 7, name: '数码' }, { id: 8, name: '读书' }
    ];
    wangRenderCategories(mockCats);
    wangRenderTagCloud(mockCats);
  });
  wangLoadNotes();
})();
