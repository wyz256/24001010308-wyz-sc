/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：笔记控制器 — 前台 list / detail / search。
 */
const wangPool = require('../config/wang_db');
const wangRes = require('../utils/wang_response');

/** 把 notes 列表里的 images_json 解析成数组，并追加作者完整信息 */
async function enrichNotes(rows) {
  if (!rows.length) return [];
  // 收集所有 author_id
  const authorIds = [...new Set(rows.map(r => r.author_id))];
  if (authorIds.length) {
    const [users] = await wangPool.query(
      'SELECT id, username, nickname, avatar, bio FROM wang_user WHERE id IN (?)',
      [authorIds]
    );
    const userMap = new Map(users.map(u => [u.id, u]));
    const catIds = [...new Set(rows.map(r => r.category_id))];
    const cats = catIds.length
      ? (await wangPool.query('SELECT id, name FROM wang_category WHERE id IN (?)', [catIds]))[0]
      : [];
    const catMap = new Map(cats.map(c => [c.id, c.name]));

    return rows.map(r => {
      let images = [];
      try { images = JSON.parse(r.images_json || '[]'); } catch (e) {}
      return {
        id: r.id,
        title: r.title,
        content: r.content,
        cover_image: r.cover_image,
        images,
        category: { id: r.category_id, name: catMap.get(r.category_id) || '' },
        author: userMap.get(r.author_id) || null,
        likes: r.likes,
        favorites: r.favorites,
        views: r.views,
        create_time: r.create_time
      };
    });
  }
  return rows;
}

const wangNoteController = {
  /** 列表 GET /api/note/list?page=1&size=10&category_id=&keyword=&scope=discover|follow|local */
  async list(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const size = parseInt(req.query.size) || 10;
      const category_id = parseInt(req.query.category_id);
      const keyword = (req.query.keyword || '').trim();
      const scope = (req.query.scope || 'discover').trim();
      const offset = (page - 1) * size;

      let where = '';
      const params = [];

      // scope 决定数据源：
      // discover → 全部最新
      // follow   → 精选笔记（按点赞高、评论多）
      // local    → 指定分类（美妆/穿搭/美食 混合）
      if (scope === 'follow') {
        // 关注：只返回热门（高赞）
        where += ' AND n.likes >= 200';
      } else if (scope === 'local') {
        // 同城：指定几个分类（1=美妆 2=穿搭 3=美食 4=旅行）
        where += ' AND n.category_id IN (2,3)';
      } else {
        // discover：推荐，稍微混合点过滤
        where += ' AND n.id % 2 = 0';  // 取偶数 ID 模拟推荐池
      }

      if (category_id) { where += ' AND n.category_id = ?'; params.push(category_id); }
      if (keyword) { where += ' AND (n.title LIKE ? OR n.content LIKE ?)'; params.push(`%${keyword}%`, `%${keyword}%`); }

      let orderBy = 'n.create_time DESC';
      if (scope === 'follow') orderBy = 'n.likes DESC';
      if (scope === 'local') orderBy = 'n.views DESC';

      const [cnt] = await wangPool.query(
        `SELECT COUNT(*) AS total FROM wang_note n WHERE 1=1 ${where}`, params
      );
      const [rows] = await wangPool.query(
        `SELECT n.* FROM wang_note n WHERE 1=1 ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
        [...params, size, offset]
      );

      const list = await enrichNotes(rows);
      return wangRes.ok(res, { list, total: cnt[0].total, page, size });
    } catch (e) {
      console.error('[note/list]', e.message);
      return wangRes.fail(res, e.message);
    }
  },

  /** 详情 GET /api/note/detail?id=N */
  async detail(req, res) {
    try {
      const id = parseInt(req.query.id);
      if (!id) return wangRes.fail(res, '缺少 id 参数');
      const [rows] = await wangPool.query(
        'SELECT * FROM wang_note WHERE id = ?', [id]
      );
      if (!rows.length) return wangRes.fail(res, '笔记不存在', 404);
      // 浏览数 +1
      await wangPool.query('UPDATE wang_note SET views = views + 1 WHERE id = ?', [id]);
      const enriched = await enrichNotes(rows);
      return wangRes.ok(res, enriched[0]);
    } catch (e) {
      console.error('[note/detail]', e.message);
      return wangRes.fail(res, e.message);
    }
  },

  /** 搜索 GET /api/note/search?kw=&page=&size= */
  async search(req, res) {
    req.query.keyword = req.query.kw; // 与 list 接口复用
    return wangNoteController.list(req, res);
  }
};

module.exports = wangNoteController;
