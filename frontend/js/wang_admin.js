/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理逻辑（笔记/分类/用户 CRUD + 仪表盘 ECharts）。
 */

/* ==================== 公共工具 ==================== */
function wangFetch(url, opts) {
  opts = opts || {};
  var t = localStorage.getItem('wang_token');
  var headers = { 'Content-Type': 'application/json' };
  if (t) headers['Authorization'] = 'Bearer ' + t;
  return fetch(url.startsWith('http') ? url : 'http://localhost:9308/api' + url,
    Object.assign({}, opts, { headers: headers })
  )
  .then(function (r) { return r.json(); })
  .then(function (d) {
    console.log('[admin]', url, d);
    if (d.code === 401) {
      localStorage.removeItem('wang_token');
      location.href = 'admin-login.html';
      throw new Error('401 unauthorized');
    }
    return d;
  })
  .catch(function (e) { console.error('[admin]', url, e); throw e; });
}

function wangHtmlEscape(s) {
  if (s == null) return '';
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* ==================== 启动检查 ==================== */
(function wangBoot() {
  var token = localStorage.getItem('wang_token');
  if (!token) { location.href = 'admin-login.html'; return; }
  try {
    var u = JSON.parse(localStorage.getItem('wang_user') || 'null');
    if (u && u.username) {
      document.getElementById('wangAdminInfo').textContent = '👤 ' + u.username;
    }
  } catch (e) { /* ignore */ }
})();

/* ==================== 菜单切换 ==================== */
document.getElementById('wangMenu').addEventListener('click', function (e) {
  var li = e.target.closest('li');
  if (!li) return;
  var name = li.getAttribute('data-panel');
  if (name === 'front') {
    location.href = 'index.html';
    return;
  }
  if (name === 'logout') {
    localStorage.removeItem('wang_token');
    localStorage.removeItem('wang_user');
    location.href = 'admin-login.html';
    return;
  }
  switchPanel(name);
});

function switchPanel(name) {
  var panels = ['note', 'category', 'user', 'dashboard'];
  document.querySelectorAll('.admin-panel').forEach(function (p) {
    p.classList.remove('active');
  });
  document.getElementById('panel-' + name).classList.add('active');
  document.querySelectorAll('#wangMenu li').forEach(function (li) {
    li.classList.toggle('active', li.getAttribute('data-panel') === name);
  });
  if (name === 'note') loadNoteList();
  if (name === 'category') loadCategoryList();
  if (name === 'user') loadUserList();
  if (name === 'dashboard') loadDashboard();
}

/* ==================== 通用 Modal ==================== */
var wangModal = (function () {
  var box = document.getElementById('wangModal');
  var titleEl = document.getElementById('wangModalTitle');
  var bodyEl = document.getElementById('wangModalBody');
  var msgEl = document.getElementById('wangModalMsg');
  var saveBtn = document.getElementById('wangModalSave');
  var cancelBtn = document.getElementById('wangModalCancel');
  var closeBtn = document.getElementById('wangModalClose');
  var currentSaveHandler = null;

  function show(title, html, saveLabel, onSave) {
    titleEl.textContent = title;
    bodyEl.innerHTML = html;
    msgEl.className = 'wang-alert modal-msg';
    msgEl.textContent = '';
    saveBtn.textContent = saveLabel || '保存';
    currentSaveHandler = onSave;
    box.classList.add('show');
    var dlg = box.querySelector('.modal-dialog');
    dlg.classList.remove('animate__scaleIn');
    void dlg.offsetWidth;
    dlg.classList.add('animate__scaleIn');
  }
  function hide() { box.classList.remove('show'); currentSaveHandler = null; }
  function msg(text, type) {
    msgEl.className = 'wang-alert modal-msg wang-alert-' + (type || 'error') + ' wang-alert-show';
    msgEl.textContent = text;
  }
  saveBtn.onclick = function () { if (currentSaveHandler) currentSaveHandler(); };
  cancelBtn.onclick = hide;
  closeBtn.onclick = hide;
  box.addEventListener('click', function (e) { if (e.target === box) hide(); });
  return { show: show, hide: hide, msg: msg };
})();

/* ==================== 下拉缓存 ==================== */
var wangCategoryCache = null;
var wangUserCache = null;

function wangGetCategories() {
  if (wangCategoryCache) return Promise.resolve(wangCategoryCache);
  return wangFetch('/category/list?size=999').then(function (d) {
    wangCategoryCache = d.data && (d.data.list || d.data) || [];
    return wangCategoryCache;
  }).catch(function () { return []; });
}
function wangGetUsers() {
  if (wangUserCache) return Promise.resolve(wangUserCache);
  return wangFetch('/admin/user/list?page=1&size=999').then(function (d) {
    wangUserCache = d.data && (d.data.list || d.data) || [];
    return wangUserCache;
  }).catch(function () { return []; });
}

/* ==================== 笔记管理 ==================== */
var noteState = { page: 1, size: 10, keyword: '' };

document.getElementById('noteKeyword').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') { noteState.keyword = e.target.value.trim(); noteState.page = 1; loadNoteList(); }
});
document.getElementById('noteAddBtn').addEventListener('click', function () { openNoteModal(); });

function loadNoteList() {
  var url = '/admin/note/list?page=' + noteState.page + '&size=' + noteState.size;
  if (noteState.keyword) url += '&keyword=' + encodeURIComponent(noteState.keyword);
  wangFetch(url).then(function (d) {
    var data = d.data || {};
    var list = data.list || data.records || [];
    var total = data.total || 0;
    renderNoteTable(list);
    renderPager('notePager', noteState.page, noteState.size, total, function (p) {
      noteState.page = p; loadNoteList();
    });
  }).catch(function () { renderNoteTable([]); });
}

function renderNoteTable(list) {
  var tb = document.getElementById('noteTbody');
  if (!list.length) { tb.innerHTML = '<tr><td colspan="8" class="admin-empty">暂无笔记数据</td></tr>'; return; }
  var html = '';
  list.forEach(function (item) {
    var cover = wangHtmlEscape(item.cover_image || '');
    var title = wangHtmlEscape(item.title || '(无标题)');
    var catName = wangHtmlEscape(item.category_name || item.category_id || '-');
    var author = wangHtmlEscape(item.author_name || item.author_id || '-');
    html += '<tr>' +
      '<td>' + item.id + '</td>' +
      '<td>' + (cover ? '<img class="admin-cover-thumb" src="' + cover + '" alt="">' : '-') + '</td>' +
      '<td class="admin-title-cell" title="' + title + '">' + title + '</td>' +
      '<td>' + catName + '</td>' +
      '<td>' + author + '</td>' +
      '<td>' + (item.likes || 0) + '</td>' +
      '<td>' + (item.views || 0) + '</td>' +
      '<td class="col-actions">' +
        '<button class="btn-edit" data-edit="' + item.id + '">编辑</button>' +
        '<button class="btn-del" data-del="' + item.id + '">删除</button>' +
      '</td>' +
    '</tr>';
  });
  tb.innerHTML = html;
  tb.querySelectorAll('[data-edit]').forEach(function (b) {
    b.onclick = function () { openNoteModal(parseInt(b.getAttribute('data-edit'), 10)); };
  });
  tb.querySelectorAll('[data-del]').forEach(function (b) {
    b.onclick = function () {
      wangConfirm('确定删除这条笔记？', function () {
        wangFetch('/admin/note/delete', {
          method: 'DELETE',
          body: JSON.stringify({ id: parseInt(b.getAttribute('data-del'), 10) })
        }).then(function (d) {
          if (d.code === 0) { loadNoteList(); }
          else { alert(d.msg || '删除失败'); }
        }).catch(function () { alert('删除请求失败'); });
      });
    };
  });
}

function openNoteModal(id) {
  var isEdit = !!id;
  var promise;
  if (isEdit) {
    promise = wangFetch('/admin/note/list?size=9999').then(function (d) {
      var all = (d.data && (d.data.list || d.data.records)) || [];
      return all.find(function (n) { return n.id === id; }) || null;
    });
  } else {
    promise = Promise.resolve({});
  }

  Promise.all([promise, wangGetCategories(), wangGetUsers()]).then(function (res) {
    var item = res[0] || {};
    var cats = res[1] || [];
    var users = res[2] || [];

    var catOpts = '<option value="">请选择分类</option>';
    cats.forEach(function (c) {
      catOpts += '<option value="' + c.id + '"' + (item.category_id == c.id ? ' selected' : '') + '>' + wangHtmlEscape(c.name) + '</option>';
    });
    var userOpts = '<option value="">请选择作者</option>';
    users.forEach(function (u) {
      userOpts += '<option value="' + u.id + '"' + (item.author_id == u.id ? ' selected' : '') + '>' + wangHtmlEscape(u.username) + '</option>';
    });

    var html =
      '<div class="form-row"><label>标题</label><input id="f_note_title" value="' + wangHtmlEscape(item.title || '') + '"></div>' +
      '<div class="form-row"><label>内容</label><textarea id="f_note_content">' + wangHtmlEscape(item.content || '') + '</textarea></div>' +
      '<div class="form-row"><label>封面图 URL</label><input id="f_note_cover" value="' + wangHtmlEscape(item.cover_image || '') + '"></div>' +
      '<div class="form-row"><label>分类</label><select id="f_note_cat">' + catOpts + '</select></div>' +
      '<div class="form-row"><label>作者</label><select id="f_note_user">' + userOpts + '</select></div>' +
      '<div class="form-row"><label>点赞数</label><input type="number" id="f_note_likes" value="' + (item.likes || 0) + '"></div>' +
      '<div class="form-row"><label>浏览数</label><input type="number" id="f_note_views" value="' + (item.views || 0) + '"></div>' +
      '<div class="form-row"><label>收藏数</label><input type="number" id="f_note_fav" value="' + (item.favorites || 0) + '"></div>';

    wangModal.show(isEdit ? '编辑笔记' : '新增笔记', html, '保存', function () {
      var body = {
        title: document.getElementById('f_note_title').value.trim(),
        content: document.getElementById('f_note_content').value.trim(),
        cover_image: document.getElementById('f_note_cover').value.trim(),
        category_id: parseInt(document.getElementById('f_note_cat').value, 10) || null,
        author_id: parseInt(document.getElementById('f_note_user').value, 10) || null,
        likes: parseInt(document.getElementById('f_note_likes').value, 10) || 0,
        views: parseInt(document.getElementById('f_note_views').value, 10) || 0,
        favorites: parseInt(document.getElementById('f_note_fav').value, 10) || 0,
        images_json: '[]'
      };
      if (!body.title) { wangModal.msg('标题不能为空'); return; }
      if (isEdit) body.id = id;

      var api = isEdit ? '/admin/note/update' : '/admin/note/add';
      wangFetch(api, { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(body) })
        .then(function (d) {
          if (d.code === 0) { wangModal.hide(); loadNoteList(); }
          else wangModal.msg(d.msg || '保存失败');
        })
        .catch(function () { wangModal.msg('请求失败'); });
    });
  });
}

/* ==================== 分类管理 ==================== */
var catState = { page: 1, size: 10, keyword: '' };

document.getElementById('catAddBtn').addEventListener('click', function () { openCategoryModal(); });
document.getElementById('catKeyword').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') { catState.keyword = e.target.value.trim(); catState.page = 1; loadCategoryList(); }
});

function loadCategoryList() {
  var url = '/admin/category/list?page=' + catState.page + '&size=' + catState.size;
  if (catState.keyword) url += '&keyword=' + encodeURIComponent(catState.keyword);
  wangFetch(url).then(function (d) {
    var data = d.data || {};
    var list = data.list || data.records || [];
    var total = data.total || 0;
    renderCategoryTable(list);
    renderPager('catPager', catState.page, catState.size, total, function (p) {
      catState.page = p; loadCategoryList();
    });
  }).catch(function () { renderCategoryTable([]); });
}

function renderCategoryTable(list) {
  var tb = document.getElementById('catTbody');
  if (!list.length) { tb.innerHTML = '<tr><td colspan="5" class="admin-empty">暂无分类数据</td></tr>'; return; }
  var html = '';
  list.forEach(function (item) {
    html += '<tr>' +
      '<td>' + item.id + '</td>' +
      '<td>' + wangHtmlEscape(item.name || '') + '</td>' +
      '<td>' + wangHtmlEscape(item.icon || '') + '</td>' +
      '<td>' + (item.sort != null ? item.sort : 0) + '</td>' +
      '<td class="col-actions">' +
        '<button class="btn-edit" data-edit="' + item.id + '">编辑</button>' +
        '<button class="btn-del" data-del="' + item.id + '">删除</button>' +
      '</td>' +
    '</tr>';
  });
  tb.innerHTML = html;
  tb.querySelectorAll('[data-edit]').forEach(function (b) {
    b.onclick = function () {
      var row = list.find(function (c) { return c.id === parseInt(b.getAttribute('data-edit'), 10); });
      if (row) openCategoryModal(row);
    };
  });
  tb.querySelectorAll('[data-del]').forEach(function (b) {
    b.onclick = function () {
      wangConfirm('确定删除这个分类？', function () {
        wangFetch('/admin/category/delete', {
          method: 'DELETE',
          body: JSON.stringify({ id: parseInt(b.getAttribute('data-del'), 10) })
        }).then(function (d) {
          if (d.code === 0) { wangCategoryCache = null; loadCategoryList(); }
          else { alert(d.msg || '删除失败'); }
        }).catch(function () { alert('删除请求失败'); });
      });
    };
  });
}

function openCategoryModal(row) {
  var isEdit = !!row;
  var html =
    '<div class="form-row"><label>名称</label><input id="f_cat_name" value="' + wangHtmlEscape((row && row.name) || '') + '"></div>' +
    '<div class="form-row"><label>图标类名</label><input id="f_cat_icon" placeholder="例如 wang_icon_like" value="' + wangHtmlEscape((row && row.icon) || '') + '"></div>' +
    '<div class="form-row"><label>排序</label><input type="number" id="f_cat_sort" value="' + ((row && row.sort != null) ? row.sort : 0) + '"></div>';

  wangModal.show(isEdit ? '编辑分类' : '新增分类', html, '保存', function () {
    var body = {
      name: document.getElementById('f_cat_name').value.trim(),
      icon: document.getElementById('f_cat_icon').value.trim(),
      sort: parseInt(document.getElementById('f_cat_sort').value, 10) || 0
    };
    if (!body.name) { wangModal.msg('名称不能为空'); return; }
    if (isEdit) body.id = row.id;

    var api = isEdit ? '/admin/category/update' : '/admin/category/add';
    wangFetch(api, { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(body) })
      .then(function (d) {
        if (d.code === 0) { wangModal.hide(); wangCategoryCache = null; loadCategoryList(); }
        else wangModal.msg(d.msg || '保存失败');
      })
      .catch(function () { wangModal.msg('请求失败'); });
  });
}

/* ==================== 用户管理 ==================== */
var userState = { page: 1, size: 10, keyword: '' };

document.getElementById('userKeyword').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') { userState.keyword = e.target.value.trim(); userState.page = 1; loadUserList(); }
});
document.getElementById('userAddBtn').addEventListener('click', function () { openUserModal(); });

function loadUserList() {
  var url = '/admin/user/list?page=' + userState.page + '&size=' + userState.size;
  if (userState.keyword) url += '&keyword=' + encodeURIComponent(userState.keyword);
  wangFetch(url).then(function (d) {
    var data = d.data || {};
    var list = data.list || data.records || [];
    var total = data.total || 0;
    renderUserTable(list);
    renderPager('userPager', userState.page, userState.size, total, function (p) {
      userState.page = p; loadUserList();
    });
  }).catch(function () { renderUserTable([]); });
}

function renderUserTable(list) {
  var tb = document.getElementById('userTbody');
  if (!list.length) { tb.innerHTML = '<tr><td colspan="6" class="admin-empty">暂无用户数据</td></tr>'; return; }
  var html = '';
  list.forEach(function (item) {
    html += '<tr>' +
      '<td>' + item.id + '</td>' +
      '<td>' + wangHtmlEscape(item.username || '') + '</td>' +
      '<td>' + wangHtmlEscape(item.nickname || '-') + '</td>' +
      '<td>' + wangHtmlEscape(item.email || '-') + '</td>' +
      '<td>' + ((item.is_admin === 1 || item.is_admin === '1') ? '是' : '否') + '</td>' +
      '<td class="col-actions">' +
        '<button class="btn-edit" data-edit="' + item.id + '">编辑</button>' +
        '<button class="btn-del" data-del="' + item.id + '">删除</button>' +
      '</td>' +
    '</tr>';
  });
  tb.innerHTML = html;
  tb.querySelectorAll('[data-edit]').forEach(function (b) {
    b.onclick = function () { openUserModal(parseInt(b.getAttribute('data-edit'), 10)); };
  });
  tb.querySelectorAll('[data-del]').forEach(function (b) {
    b.onclick = function () {
      wangConfirm('确定删除该用户？', function () {
        wangFetch('/admin/user/delete', {
          method: 'DELETE',
          body: JSON.stringify({ id: parseInt(b.getAttribute('data-del'), 10) })
        }).then(function (d) {
          if (d.code === 0) { loadUserList(); }
          else { alert(d.msg || '删除失败'); }
        }).catch(function () { alert('删除请求失败'); });
      });
    };
  });
}

function openUserModal(id) {
  var isEdit = !!id;
  var promise;
  if (isEdit) {
    promise = wangFetch('/admin/user/list?size=9999').then(function (d) {
      var all = (d.data && (d.data.list || d.data.records)) || [];
      return all.find(function (u) { return u.id === id; }) || null;
    });
  } else {
    promise = Promise.resolve({});
  }

  promise.then(function (item) {
    item = item || {};
    var html =
      '<div class="form-row"><label>用户名</label><input id="f_user_name" value="' + wangHtmlEscape(item.username || '') + '"' + (isEdit ? ' disabled' : '') + '></div>' +
      '<div class="form-row"><label>' + (isEdit ? '新密码（留空不修改）' : '密码') + '</label><input id="f_user_pwd" type="password"></div>' +
      '<div class="form-row"><label>昵称</label><input id="f_user_nick" value="' + wangHtmlEscape(item.nickname || '') + '"></div>' +
      '<div class="form-row"><label>邮箱</label><input id="f_user_email" value="' + wangHtmlEscape(item.email || '') + '"></div>' +
      '<div class="form-row"><label>简介</label><textarea id="f_user_bio">' + wangHtmlEscape(item.bio || '') + '</textarea></div>' +
      '<div class="form-row"><label>管理员</label><select id="f_user_admin"><option value="0">否</option><option value="1"' + (item.is_admin == 1 ? ' selected' : '') + '>是</option></select></div>';

    wangModal.show(isEdit ? '编辑用户' : '新增用户', html, '保存', function () {
      var body = {
        username: document.getElementById('f_user_name').value.trim(),
        nickname: document.getElementById('f_user_nick').value.trim(),
        email: document.getElementById('f_user_email').value.trim(),
        bio: document.getElementById('f_user_bio').value.trim(),
        is_admin: parseInt(document.getElementById('f_user_admin').value, 10) || 0
      };
      var pwd = document.getElementById('f_user_pwd').value;
      if (isEdit) {
        body.id = id;
        if (pwd) body.password = pwd;
        // 移除空字符串可选字段
        if (!body.username) delete body.username;
      } else {
        body.password = pwd;
        if (!body.username) { wangModal.msg('用户名不能为空'); return; }
        if (!pwd) { wangModal.msg('密码不能为空'); return; }
      }

      var api = isEdit ? '/admin/user/update' : '/admin/user/add';
      wangFetch(api, { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(body) })
        .then(function (d) {
          if (d.code === 0) { wangModal.hide(); wangUserCache = null; loadUserList(); }
          else wangModal.msg(d.msg || '保存失败');
        })
        .catch(function () { wangModal.msg('请求失败'); });
    });
  });
}

/* ==================== 仪表盘 ==================== */
var chartCategory = null;
var chartRecent = null;

function loadDashboard() {
  wangFetch('/admin/stat/overview').then(function (d) {
    var data = d.data || {};
    var totals = data.totals || {};
    document.getElementById('statNotes').textContent = totals.notes != null ? totals.notes : 0;
    document.getElementById('statUsers').textContent = totals.users != null ? totals.users : 0;
    document.getElementById('statCategories').textContent = totals.categories != null ? totals.categories : 0;

    renderCategoryChart(data.category_stats || []);
    renderRecentChart(data.recent_7_days || []);
  }).catch(function (err) {
    console.error('[dashboard] loadDashboard failed', err);
    document.getElementById('statNotes').textContent = '-';
    document.getElementById('statUsers').textContent = '-';
    document.getElementById('statCategories').textContent = '-';
  });
}

function renderCategoryChart(list) {
  var dom = document.getElementById('chartCategory');
  if (!chartCategory) chartCategory = echarts.init(dom);
  chartCategory.setOption({
    grid: { top: 30, left: 50, right: 20, bottom: 40 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: list.map(function (c) { return c.name; }),
      axisLabel: { color: '#606266' }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#606266' },
      splitLine: { lineStyle: { color: '#f0f2f5' } }
    },
    series: [{
      type: 'bar',
      data: list.map(function (c) { return c.count; }),
      barWidth: '40%',
      itemStyle: {
        color: '#FF2442',
        borderRadius: [4, 4, 0, 0]
      }
    }]
  }, true);
}

function renderRecentChart(list) {
  var dom = document.getElementById('chartRecent');
  if (!chartRecent) chartRecent = echarts.init(dom);
  var days = list.map(function (d) { return d.day; });
  var counts = list.map(function (d) { return d.count; });
  chartRecent.setOption({
    grid: { top: 30, left: 50, right: 20, bottom: 40 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category', boundaryGap: false, data: days,
      axisLabel: { color: '#606266' }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#606266' },
      splitLine: { lineStyle: { color: '#f0f2f5' } }
    },
    series: [{
      type: 'line', smooth: true, data: counts,
      itemStyle: { color: '#FF2442' },
      areaStyle: { color: 'rgba(255,36,66,0.15)' },
      lineStyle: { color: '#FF2442', width: 2 },
      symbol: 'circle', symbolSize: 6
    }]
  }, true);
}

/* ==================== 笔记导出 CSV ==================== */
document.getElementById('noteExportBtn').addEventListener('click', function () {
  var url = '/admin/note/list?page=1&size=9999';
  if (noteState.keyword) url += '&keyword=' + encodeURIComponent(noteState.keyword);
  wangFetch(url).then(function (d) {
    var list = (d.data && (d.data.list || d.data.records)) || [];
    if (!list.length) { alert('当前没有可导出的数据'); return; }
    var rows = [['ID', '标题', '分类ID', '作者ID', '点赞', '收藏', '浏览', '创建时间'].join(',')];
    list.forEach(function (n) {
      rows.push([
        n.id, wangCsvCell(n.title), n.category_id || '', n.author_id || '',
        n.likes || 0, n.favorites || 0, n.views || 0, wangCsvCell(n.create_time)
      ].join(','));
    });
    // 加 BOM 防止 Excel 中文乱码
    var csv = '\uFEFF' + rows.join('\r\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'wang_notes_' + Date.now() + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }).catch(function () { alert('导出失败'); });
});

function wangCsvCell(v) {
  if (v == null) return '';
  var s = String(v).replace(/"/g, '""');
  if (/[",\r\n]/.test(s)) s = '"' + s + '"';
  return s;
}

/* ==================== 注册管理员 ==================== */
document.getElementById('userAdminBtn').addEventListener('click', function () {
  var html =
    '<div class="form-row"><label>用户名</label><input id="f_admin_name"></div>' +
    '<div class="form-row"><label>密码（至少 6 位）</label><input id="f_admin_pwd" type="password"></div>' +
    '<div class="form-row"><label>昵称</label><input id="f_admin_nick"></div>' +
    '<div class="form-row"><label>邮箱</label><input id="f_admin_email"></div>';

  wangModal.show('注册管理员', html, '注册', function () {
    var body = {
      username: document.getElementById('f_admin_name').value.trim(),
      password: document.getElementById('f_admin_pwd').value,
      nickname: document.getElementById('f_admin_nick').value.trim(),
      email: document.getElementById('f_admin_email').value.trim()
    };
    if (!body.username) { wangModal.msg('用户名不能为空'); return; }
    if (!body.password || body.password.length < 6) { wangModal.msg('密码至少 6 位'); return; }
    wangFetch('/admin/register', { method: 'POST', body: JSON.stringify(body) })
      .then(function (d) {
        if (d.code === 0) { wangModal.hide(); wangUserCache = null; loadUserList(); }
        else wangModal.msg(d.msg || '注册失败');
      })
      .catch(function () { wangModal.msg('请求失败'); });
  });
});

/* ==================== 通用分页渲染 ==================== */
function renderPager(id, page, size, total, onPage) {
  var box = document.getElementById(id);
  var totalPages = Math.max(1, Math.ceil(total / size));
  if (page > totalPages) page = totalPages;
  var html =
    '<button' + (page <= 1 ? ' disabled' : '') + ' data-go="' + (page - 1) + '">上一页</button>' +
    '<span>当前页 ' + page + ' / 共 ' + totalPages + ' 页 (总数 ' + total + ')</span>' +
    '<button' + (page >= totalPages ? ' disabled' : '') + ' data-go="' + (page + 1) + '">下一页</button>';
  box.innerHTML = html;
  box.querySelectorAll('button').forEach(function (b) {
    b.onclick = function () {
      var p = parseInt(b.getAttribute('data-go'), 10);
      if (!isNaN(p) && p >= 1 && p <= totalPages && p !== page) onPage(p);
    };
  });
}

/* ==================== 启动默认面板（置于末尾，确保状态变量已初始化） ==================== */
if (localStorage.getItem('wang_token')) switchPanel('note');
