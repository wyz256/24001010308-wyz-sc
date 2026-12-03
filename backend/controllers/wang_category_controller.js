/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：分类控制器。
 */
const wangPool = require('../config/wang_db');
const wangRes = require('../utils/wang_response');

const wangCategoryController = {
  async list(req, res) {
    try {
      const [rows] = await wangPool.query(
        'SELECT id, name, icon, sort FROM wang_category ORDER BY sort ASC, id ASC'
      );
      // 顺便查每个分类的笔记数
      const [stats] = await wangPool.query(
        'SELECT category_id, COUNT(*) AS cnt FROM wang_note GROUP BY category_id'
      );
      const smap = new Map(stats.map(s => [s.category_id, s.cnt]));
      const list = rows.map(c => ({ ...c, note_count: smap.get(c.id) || 0 }));
      return wangRes.ok(res, { list });
    } catch (e) {
      return wangRes.fail(res, e.message);
    }
  }
};

module.exports = wangCategoryController;
