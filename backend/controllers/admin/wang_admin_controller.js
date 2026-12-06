/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理控制器 — 笔记/分类/用户 CRUD + 仪表盘统计。
 */
const wangPool = require('../../config/wang_db');
const wangRes = require('../../utils/wang_response');
const wangBcrypt = require('../../utils/wang_bcrypt');

const wangAdminController = {
  // ==================== 笔记 CRUD ====================
  async noteList(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const size = parseInt(req.query.size) || 10;
      const keyword = (req.query.keyword || '').trim();
      const category_id = parseInt(req.query.category_id);
      const offset = (page - 1) * size;
      let where = '';
      const params = [];
      if (keyword) { where += ' AND (title LIKE ? OR content LIKE ?)'; params.push(`%${keyword}%`, `%${keyword}%`); }
      if (category_id) { where += ' AND category_id = ?'; params.push(category_id); }

      const [cnt] = await wangPool.query(`SELECT COUNT(*) AS total FROM wang_note WHERE 1=1 ${where}`, params);
      const [list] = await wangPool.query(
        `SELECT * FROM wang_note WHERE 1=1 ${where} ORDER BY create_time DESC LIMIT ? OFFSET ?`,
        [...params, size, offset]
      );
      return wangRes.ok(res, { list, total: cnt[0].total, page, size });
    } catch (e) { return wangRes.fail(res, e.message); }
  },
  async noteAdd(req, res) {
    try {
      const { title, content, cover_image, images_json, category_id, author_id, likes, favorites, views } = req.body || {};
      if (!title || !content || !cover_image || !category_id || !author_id) {
        return wangRes.fail(res, '必填项缺失');
      }
      const [r] = await wangPool.query(
        `INSERT INTO wang_note (title, content, cover_image, images_json, category_id, author_id, likes, favorites, views)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, content, cover_image, images_json || JSON.stringify([cover_image]), category_id, author_id, likes || 0, favorites || 0, views || 0]
      );
      return wangRes.ok(res, { id: r.insertId }, '添加成功');
    } catch (e) { return wangRes.fail(res, e.message); }
  },
  async noteUpdate(req, res) {
    try {
      const { id, title, content, cover_image, images_json, category_id, likes, favorites, views } = req.body || {};
      if (!id) return wangRes.fail(res, '缺少 id');
      const [r] = await wangPool.query(
        `UPDATE wang_note SET title=COALESCE(?,title), content=COALESCE(?,content), cover_image=COALESCE(?,cover_image),
         images_json=COALESCE(?,images_json), category_id=COALESCE(?,category_id),
         likes=COALESCE(?,likes), favorites=COALESCE(?,favorites), views=COALESCE(?,views) WHERE id=?`,
        [title, content, cover_image, images_json, category_id, likes, favorites, views, id]
      );
      return wangRes.ok(res, null, `影响 ${r.affectedRows} 行`);
    } catch (e) { return wangRes.fail(res, e.message); }
  },
  async noteDelete(req, res) {
    try {
      const { id } = req.body || {};
      if (!id) return wangRes.fail(res, '缺少 id');
      const [r] = await wangPool.query('DELETE FROM wang_note WHERE id = ?', [id]);
      return wangRes.ok(res, null, `删除 ${r.affectedRows} 条`);
    } catch (e) { return wangRes.fail(res, e.message); }
  },

  // ==================== 分类 CRUD ====================
  async categoryList(req, res) {
    try {
      let { page = 1, size = 10, keyword = '' } = req.query;
      page = Math.max(1, parseInt(page, 10) || 1);
      size = Math.min(1000, Math.max(1, parseInt(size, 10) || 10));
      const offset = (page - 1) * size;
      let where = '';
      const params = [];
      if (keyword) { where = ' WHERE name LIKE ? '; params.push('%' + keyword + '%'); }
      const [cnt] = await wangPool.query('SELECT COUNT(*) AS total FROM wang_category' + where, params);
      const total = cnt[0] ? cnt[0].total : 0;
      const [list] = await wangPool.query(
        'SELECT * FROM wang_category' + where + ' ORDER BY sort ASC, id ASC LIMIT ? OFFSET ?',
        params.concat([size, offset])
      );
      return wangRes.ok(res, { list, total, page, size });
    } catch (e) { return wangRes.fail(res, e.message); }
  },
  async categoryAdd(req, res) {
    try {
      const { name, icon, sort } = req.body || {};
      if (!name) return wangRes.fail(res, '分类名必填');
      const [r] = await wangPool.query(
        'INSERT INTO wang_category (name, icon, sort) VALUES (?, ?, ?)',
        [name, icon || null, sort || 0]
      );
      return wangRes.ok(res, { id: r.insertId }, '添加成功');
    } catch (e) { return wangRes.fail(res, e.message); }
  },
  async categoryUpdate(req, res) {
    try {
      const { id, name, icon, sort } = req.body || {};
      if (!id) return wangRes.fail(res, '缺少 id');
      const [r] = await wangPool.query(
        'UPDATE wang_category SET name=COALESCE(?,name), icon=COALESCE(?,icon), sort=COALESCE(?,sort) WHERE id=?',
        [name, icon, sort, id]
      );
      return wangRes.ok(res, null, `影响 ${r.affectedRows} 行`);
    } catch (e) { return wangRes.fail(res, e.message); }
  },
  async categoryDelete(req, res) {
    try {
      const { id } = req.body || {};
      if (!id) return wangRes.fail(res, '缺少 id');
      // 检查是否还有笔记引用
      const [chk] = await wangPool.query('SELECT COUNT(*) AS cnt FROM wang_note WHERE category_id = ?', [id]);
      if (chk[0].cnt > 0) return wangRes.fail(res, `还有 ${chk[0].cnt} 条笔记使用该分类，无法删除`);
      const [r] = await wangPool.query('DELETE FROM wang_category WHERE id = ?', [id]);
      return wangRes.ok(res, null, `删除 ${r.affectedRows} 条`);
    } catch (e) { return wangRes.fail(res, e.message); }
  },

  // ==================== 用户 CRUD ====================
  async userList(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const size = parseInt(req.query.size) || 10;
      const keyword = (req.query.keyword || '').trim();
      const offset = (page - 1) * size;
      let where = '';
      const params = [];
      if (keyword) { where += ' AND (username LIKE ? OR nickname LIKE ? OR email LIKE ?)'; params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`); }
      const [cnt] = await wangPool.query(`SELECT COUNT(*) AS total FROM wang_user WHERE 1=1 ${where}`, params);
      const [list] = await wangPool.query(
        `SELECT id, username, nickname, avatar, email, bio, is_admin, create_time FROM wang_user WHERE 1=1 ${where} ORDER BY id ASC LIMIT ? OFFSET ?`,
        [...params, size, offset]
      );
      return wangRes.ok(res, { list, total: cnt[0].total, page, size });
    } catch (e) { return wangRes.fail(res, e.message); }
  },
  async userAdd(req, res) {
    try {
      const { username, password, nickname, email, bio, is_admin } = req.body || {};
      if (!username || !password || !nickname) return wangRes.fail(res, '必填项缺失');
      const hash = wangBcrypt.hash(password);
      const [r] = await wangPool.query(
        `INSERT INTO wang_user (username, password_hash, nickname, email, bio, is_admin)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [username, hash, nickname, email || null, bio || null, is_admin ? 1 : 0]
      );
      return wangRes.ok(res, { id: r.insertId }, '添加成功');
    } catch (e) { return wangRes.fail(res, e.message); }
  },
  async userUpdate(req, res) {
    try {
      const { id, nickname, email, bio, is_admin, password } = req.body || {};
      if (!id) return wangRes.fail(res, '缺少 id');
      let hashClause = '', hashVal = [];
      if (password && password.length >= 6) {
        hashClause = 'password_hash=?, ';
        hashVal = [wangBcrypt.hash(password)];
      }
      const [r] = await wangPool.query(
        `UPDATE wang_user SET ${hashClause}
         nickname=COALESCE(?,nickname), email=COALESCE(?,email),
         bio=COALESCE(?,bio), is_admin=COALESCE(?,is_admin) WHERE id=?`,
        [...hashVal, nickname, email, bio, is_admin, id]
      );
      return wangRes.ok(res, null, `影响 ${r.affectedRows} 行`);
    } catch (e) { return wangRes.fail(res, e.message); }
  },
  async userDelete(req, res) {
    try {
      const { id } = req.body || {};
      if (!id) return wangRes.fail(res, '缺少 id');
      const [r] = await wangPool.query('DELETE FROM wang_user WHERE id = ?', [id]);
      return wangRes.ok(res, null, `删除 ${r.affectedRows} 条`);
    } catch (e) { return wangRes.fail(res, e.message); }
  },

  // ==================== 管理员注册（需已登录管理员） ====================
  async adminRegister(req, res) {
    try {
      const { username, password, nickname, email } = req.body || {};
      if (!username || !password) return wangRes.fail(res, '用户名和密码必填');
      if (password.length < 6) return wangRes.fail(res, '密码长度不能少于 6 位');
      const [exist] = await wangPool.query('SELECT id FROM wang_user WHERE username = ?', [username]);
      if (exist.length) return wangRes.fail(res, '用户名已存在');
      const hash = wangBcrypt.hash(password);
      const [r] = await wangPool.query(
        `INSERT INTO wang_user (username, password_hash, nickname, email, is_admin)
         VALUES (?, ?, ?, ?, 1)`,
        [username, hash, nickname || username, email || null]
      );
      return wangRes.ok(res, { id: r.insertId }, '管理员创建成功');
    } catch (e) { return wangRes.fail(res, e.message); }
  },

  // ==================== 仪表盘 ====================
  async statOverview(req, res) {
    try {
      // 各分类笔记数
      const [cats] = await wangPool.query(
        `SELECT c.id, c.name, c.icon, COUNT(n.id) AS count
         FROM wang_category c LEFT JOIN wang_note n ON n.category_id = c.id
         GROUP BY c.id ORDER BY count DESC`
      );
      // 近 7 天每日新增
      const [days] = await wangPool.query(
        `SELECT DATE(create_time) AS day, COUNT(*) AS count
         FROM wang_note
         WHERE create_time >= CURDATE() - INTERVAL 6 DAY
         GROUP BY DATE(create_time)
         ORDER BY day ASC`
      );
      // 补全缺失日期（填 0）
      const now = new Date();
      const daily = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 86400000);
        const key = d.toISOString().slice(0, 10);
        const hit = days.find(x => x.day.toISOString ? x.day.toISOString().slice(0, 10) === key : String(x.day).slice(0, 10) === key);
        daily.push({ day: key, count: hit ? hit.count : 0 });
      }
      // 总览
      const [[nc], [uc], [cc]] = await Promise.all([
        wangPool.query('SELECT COUNT(*) AS cnt FROM wang_note'),
        wangPool.query('SELECT COUNT(*) AS cnt FROM wang_user'),
        wangPool.query('SELECT COUNT(*) AS cnt FROM wang_category')
      ]);
      return wangRes.ok(res, {
        category_stats: cats,
        recent_7_days: daily,
        totals: { notes: nc[0].cnt, users: uc[0].cnt, categories: cc[0].cnt }
      });
    } catch (e) { return wangRes.fail(res, e.message); }
  }
};

module.exports = wangAdminController;
