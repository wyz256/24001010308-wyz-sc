/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：搜索页逻辑 —— 自动聚焦搜索框 + localStorage 历史 + 热门搜索 + 瀑布流结果。
 */
(function () {
  var API_BASE = 'http://localhost:9308/api';
  var HISTORY_KEY = 'wang_search_history';
  var HOT_KEYWORDS = ['白衬衫穿搭', '巴厘岛攻略', '周末骑行', '露营装备', '手冲咖啡', '多洛米蒂'];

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

  // ===== DOM =====
  var wangSearchInput = document.getElementById('wangSearchInput');
  var wangSearchSubmit = document.getElementById('wangSearchSubmit');
  var wangSearchClear = document.getElementById('wangSearchClear');
  var wangGuessList = document.getElementById('wangGuessList');
  var wangSearchEmpty = document.getElementById('wangSearchEmpty');
  var wangSearchResult = document.getElementById('wangSearchResult');
  var wangAsk = document.getElementById('wangAsk');

  var wangFeed = document.getElementById('wangFeed');
  var wangSentinel = document.getElementById('wangSentinel');
  var wangLoadingEl = document.getElementById('wangLoading');
  var wangLoadingEndEl = document.getElementById('wangLoadingEnd');

  // ===== 历史管理 =====
  function wangGetHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch (e) { return []; }
  }
  function wangSaveHistory(list) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 10)));
  }
  function wangPrependHistory(kw) {
    if (!kw) return;
    var list = wangGetHistory();
    kw = kw.trim();
    if (!kw) return;
    // 去重
    list = list.filter(function (k) { return k !== kw; });
    list.unshift(kw);
    wangSaveHistory(list);
    wangRenderGuess();
  }

  // 猜你想搜：优先展示搜索历史，不足 6 条用推荐词补齐
  function wangRenderGuess() {
    var list = wangGetHistory().slice();
    HOT_KEYWORDS.forEach(function (kw) { if (list.indexOf(kw) === -1) list.push(kw); });
    list = list.slice(0, 6);
    wangGuessList.innerHTML = '';
    list.forEach(function (kw) {
      var item = document.createElement('span');
      item.className = 'wang_s_item';
      item.textContent = kw;
      item.onclick = function () { wangDoSearch(kw); };
      wangGuessList.appendChild(item);
    });
  }

  // ===== 搜索逻辑 =====
  var wangKw = '';
  var wangPage = 1;
  var wangPageSize = 10;
  var wangLoading = false;
  var wangHasMore = true;
  var wangCardAnimDelay = 0;

  function wangDoSearch(kw) {
    kw = (kw || wangSearchInput.value || '').trim();
    if (!kw) return;
    wangKw = kw;
    wangSearchInput.value = kw;
    wangPrependHistory(kw);

    wangSearchEmpty.style.display = 'none';
    wangSearchResult.style.display = 'block';
    wangSearchClear.style.display = 'inline-block';
    if (wangAsk) wangAsk.style.display = 'none';

    wangResetFeed();
  }

  function wangResetFeed() {
    wangFeed.innerHTML = '';
    wangPage = 1;
    wangHasMore = true;
    wangCardAnimDelay = 0;
    wangLoadingEndEl.style.display = 'none';
    wangLoadResults();
  }

  function wangLoadResults() {
    if (wangLoading || !wangHasMore) return;
    wangLoading = true;
    wangLoadingEl.style.display = 'block';

    // wangFetch 会自动拼接 API_BASE（http://localhost:9308/api），此处只写接口路径
    var url = '/note/search?kw=' + encodeURIComponent(wangKw) + '&page=' + wangPage + '&size=' + wangPageSize;
    wangFetch(url).then(function (d) {
      var list = (d && d.data && d.data.list) || (d && d.data) || null;
      if (!list || !Array.isArray(list)) list = wangBuildMockSearch(wangPage, wangPageSize);
      else list = wangNormalize(list);
      wangRenderCards(list);
      var total = (d && d.data && d.data.total) || 0;
      if (total && wangPage * wangPageSize >= total) wangHasMore = false;
      if (!list.length || list.length < wangPageSize) wangHasMore = false;
      wangPage++;
      wangLoading = false;
      wangLoadingEl.style.display = 'none';
      if (!wangHasMore) wangLoadingEndEl.style.display = 'block';
    }).catch(function () {
      var list = wangBuildMockSearch(wangPage, wangPageSize);
      wangRenderCards(list);
      wangPage++;
      wangLoading = false;
      wangLoadingEl.style.display = 'none';
      if (wangPage > 3) wangHasMore = false;
    });
  }

  var wangImgPool = [
    'images/notes/note_beauty_01.jpg', 'images/notes/note_coffee_01.jpg',
    'images/notes/note_dessert_01.jpg', 'images/notes/note_fashion_01.jpg',
    'images/notes/note_food_01.jpg', 'images/notes/note_home_01.jpg',
    'images/notes/note_outfit_01.jpg', 'images/notes/note_travel_01.jpg'
  ];
  function wangBuildMockSearch(page, size) {
    var list = [];
    var start = (page - 1) * size;
    for (var i = 0; i < size; i++) {
      var idx = start + i;
      list.push({
        id: 500 + idx + 1,
        cover: wangImgPool[idx % wangImgPool.length],
        title: '【' + wangKw + '】相关笔记 ' + (idx + 1),
        author: '搜索用户' + (idx + 1),
        avatar: 'images/avatar_default.jpg',
        likes: 50 + (idx * 19) % 3000
      });
    }
    return list;
  }

  // 把接口返回的笔记结构转成卡片渲染需要的字段
  function wangNormalize(list) {
    return list.map(function (n) {
      var a = n.author || {};
      return {
        id: n.id,
        cover: n.cover || n.cover_image || wangImgPool[0],
        title: n.title || '无题',
        author: a.nickname || a.username || '小红书用户',
        avatar: a.avatar || 'images/avatar_default.jpg',
        likes: n.likes != null ? n.likes : 0
      };
    });
  }

  function wangRenderCards(list) {
    if (!list.length && wangPage === 1) {
      wangFeed.innerHTML = '<div class="wang_search_result_empty"><i class="wang_icon wang_icon_search"></i><div>没有找到和「' + wangKw + '」相关的笔记</div></div>';
      return;
    }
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

  // ===== 事件 =====
  wangSearchInput.addEventListener('keydown', function (e) {
    if (e.keyCode === 13) wangDoSearch();
  });
  wangSearchSubmit.addEventListener('click', function () { wangDoSearch(); });
  wangSearchInput.addEventListener('input', function () {
    wangSearchClear.style.display = wangSearchInput.value ? 'inline-block' : 'none';
  });
  wangSearchClear.addEventListener('click', function () {
    wangSearchInput.value = '';
    wangSearchClear.style.display = 'none';
    wangSearchInput.focus();
    wangSearchEmpty.style.display = 'block';
    wangSearchResult.style.display = 'none';
    if (wangAsk) wangAsk.style.display = 'block';
  });
  // ===== 无限加载 =====
  var wangIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting && wangKw) wangLoadResults();
    });
  }, { rootMargin: '200px' });
  wangIO.observe(wangSentinel);

  // ===== 初始化 =====
  wangRenderGuess();
  wangSearchInput.focus();
})();
