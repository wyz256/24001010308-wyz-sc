-- ========================================================
-- 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03
-- 说明：完整数据库重建 SQL。mysql -u root -p < wang_database.md 即可。
--       所有用户密码统一为 123456（bcryptjs salt 10 加密）
-- ========================================================

DROP DATABASE IF EXISTS wang_site;
CREATE DATABASE wang_site DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wang_site;

-- --------------------------------------------------------
-- 表 1：wang_category（分类表）
-- --------------------------------------------------------
CREATE TABLE wang_category (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL UNIQUE COMMENT '分类名',
  icon VARCHAR(100) COMMENT 'iconfont 类名',
  sort INT DEFAULT 0 COMMENT '排序权重',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分类表';

INSERT INTO wang_category (name, icon, sort) VALUES
('美妆', '.wang_icon_beauty', 1),
('穿搭', '.wang_icon_outfit', 2),
('美食', '.wang_icon_food', 3),
('旅行', '.wang_icon_travel', 4),
('家居', '.wang_icon_home', 5),
('数码', '.wang_icon_tech', 6),
('宠物', '.wang_icon_pet', 7),
('游戏', '.wang_icon_game', 8);

-- --------------------------------------------------------
-- 表 2：wang_user（用户表）
-- 密码统一 123456（bcryptjs salt 10）
-- --------------------------------------------------------
CREATE TABLE wang_user (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  password_hash VARCHAR(100) NOT NULL COMMENT 'bcryptjs 哈希',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  avatar VARCHAR(255) DEFAULT '/images/avatar_default.jpg' COMMENT '头像路径',
  email VARCHAR(100) UNIQUE COMMENT '邮箱',
  bio VARCHAR(200) COMMENT '个人简介',
  is_admin TINYINT DEFAULT 0 COMMENT '0普通 1管理员',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

INSERT INTO wang_user (username, password_hash, nickname, avatar, email, bio, is_admin) VALUES
('admin',         '$2b$10$ivgmsAoydgr8jSbO1G2r1OC97nGndRhhJpWAZpgp2usN0cTu1aw1O', '超级管理员',    '/images/avatar_default.jpg', NULL,              NULL,                1),
('xiaomei',       '$2b$10$ivgmsAoydgr8jSbO1G2r1OC97nGndRhhJpWAZpgp2usN0cTu1aw1O', '小美',          '/images/avatar_default.jpg', 'xiaomei@demo.com', '爱美的小女生',        0),
('coffee_lover',  '$2b$10$ivgmsAoydgr8jSbO1G2r1OC97nGndRhhJpWAZpgp2usN0cTu1aw1O', '咖啡爱好者',    '/images/avatar_default.jpg', 'coffee@demo.com',  '每天一杯不快乐',      0),
('dessert_queen', '$2b$10$ivgmsAoydgr8jSbO1G2r1OC97nGndRhhJpWAZpgp2usN0cTu1aw1O', '甜品女王',      '/images/avatar_default.jpg', 'dessert@demo.com', '甜品就是人生',        0),
('fashionista',   '$2b$10$ivgmsAoydgr8jSbO1G2r1OC97nGndRhhJpWAZpgp2usN0cTu1aw1O', '时尚达人',      '/images/avatar_default.jpg', 'fashion@demo.com', '穿搭博主',           0),
('traveler_zhou', '$2b$10$ivgmsAoydgr8jSbO1G2r1OC97nGndRhhJpWAZpgp2usN0cTu1aw1O', '周游列国',      '/images/avatar_default.jpg', 'zhou@demo.com',    '背包客一直在路上',    0),
('home_maker',    '$2b$10$ivgmsAoydgr8jSbO1G2r1OC97nGndRhhJpWAZpgp2usN0cTu1aw1O', '家居达人',      '/images/avatar_default.jpg', 'home@demo.com',    '把出租屋改成家',      0),
('foodie_lin',    '$2b$10$ivgmsAoydgr8jSbO1G2r1OC97nGndRhhJpWAZpgp2usN0cTu1aw1O', '吃货小林',      '/images/avatar_default.jpg', 'foodie@demo.com',  '吃遍大江南北',        0);

-- --------------------------------------------------------
-- 表 3：wang_note（笔记表）
-- 图片路径前缀 /images/notes/
-- --------------------------------------------------------
CREATE TABLE wang_note (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL COMMENT '笔记标题',
  content TEXT NOT NULL COMMENT '正文',
  cover_image VARCHAR(255) NOT NULL COMMENT '封面图',
  images_json TEXT COMMENT '多图 JSON',
  category_id INT NOT NULL COMMENT '分类外键',
  author_id INT NOT NULL COMMENT '作者外键',
  likes INT DEFAULT 0 COMMENT '点赞',
  favorites INT DEFAULT 0 COMMENT '收藏',
  views INT DEFAULT 0 COMMENT '浏览',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_note_category FOREIGN KEY (category_id) REFERENCES wang_category(id),
  CONSTRAINT fk_note_author FOREIGN KEY (author_id) REFERENCES wang_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='笔记表';

INSERT INTO wang_note (title, content, cover_image, images_json, category_id, author_id, likes, favorites, views) VALUES
('夏日穿搭指南｜一件白衬衫的 10 种穿法', '姐妹们！夏天白衬衫真的是万能单品！今天给大家分享 10 种不重样的穿法，从通勤到约会都能hold住～

1. 经典叠穿：白衬衫+高腰裙，塞一半进裙腰，腰带点睛
2. 下衣失踪：oversize白衬衫+短裤，配小白鞋，腿长2米
3. 复古法式：解开最上面两颗扣，露锁骨，配草帽和草包
4. 运动风：白衬衫+运动bra+legging，阳光活力
5. 街头风：白衬衫+牛仔外套+破洞裤，酷女孩必入
6. 约会风：白衬衫+蕾丝裙，温柔到骨子里
7. 职场风：白衬衫+西装裤+小高跟，专业又利落
8. 度假风：白衬衫+阔腿裤+墨镜，松弛感拉满
9. 闺蜜风：白衬衫+百褶裙，和姐妹一起穿超有爱
10. 内搭风：白衬衫+卫衣+牛仔裤，叠穿层次感满分

一件白衬衫=整个夏天！姐妹们快冲～', '/images/notes/note_outfit_01.jpg', '["/images/notes/note_outfit_01.jpg"]', 2, 5, 328, 156, 2045),
('一杯手冲咖啡的故事', '清晨六点半，阳光刚好斜照进厨房。我用水壶慢慢绕圈注水，看着咖啡粉在热水中膨胀成一个好看的"粉床"。

称豆 15g，研磨至中细，水温 92℃，第一段闷蒸 30 秒注水 30g，等待咖啡粉释放二氧化碳。第二段开始绕圈注水，水流保持稳定，让每一颗咖啡豆都被温柔浸润。

2 分 30 秒，滤杯里滴落的咖啡液颜色像琥珀一样透亮。拿起杯子凑近鼻子，花果香扑鼻而来，还有一丝淡淡的蜂蜜甜。喝一口，不苦不酸，温润顺滑，像早晨的阳光一样。

咖啡不只是咖啡因，更是一种生活的仪式感。', '/images/notes/note_coffee_01.jpg', '["/images/notes/note_coffee_01.jpg"]', 3, 3, 128, 45, 234),
('5 分钟草莓奶冻配方', '只需要 3 种材料！新手零失败，超好吃！

材料：草莓 200g、牛奶 250ml、吉利丁片 10g

步骤：
1. 吉利丁片用冰水泡软，备用
2. 草莓洗净去蒂，切小块放碗里
3. 牛奶倒入小锅，小火加热到微微冒烟
4. 关火，加入泡软的吉利丁片搅拌融化
5. 把牛奶吉利丁液倒入草莓碗里，搅拌均匀
6. 倒入好看的玻璃杯，冷藏 2-4 小时凝固

凝固后可以再摆上整颗草莓做装饰，拍照超级好看！口感 Q 弹顺滑，草莓的酸甜中和了牛奶的浓郁，一口入魂。', '/images/notes/note_dessert_01.jpg', '["/images/notes/note_dessert_01.jpg"]', 3, 4, 512, 320, 1024),
('平价好物｜百元以内的美妆神器', '贫民窟女孩集合！这 5 件均价 50 元的美妆好物，性价比高到离谱，用过就不想换！

1. 橘朵眼影盘（约 49 元）大地色系日常好搭，珠光闪片也不廉价
2. 花西子蜜粉（约 89 元）粉质巨细，上脸零粉感，控油持妆一整天
3. 完美日记唇釉（约 69 元）丝绒质地不拔干，色号 L04 奶茶色超好看
4. 尔木萄散粉扑（约 19.9 元 3 个）软fufu像云朵，洗了不变形
5. 名创优品睫毛夹（约 15 元）翘度自然不夹肉

百元美妆也能画出好气色，姐妹们冲！', '/images/notes/note_beauty_01.jpg', '["/images/notes/note_beauty_01.jpg"]', 1, 2, 892, 610, 3056),
('周末在家复刻海底捞番茄锅', '成本 30 元 vs 海底捞 200 元，味道居然差不多！

食材：番茄 4 个、洋葱半个、蒜末 3 瓣、番茄酱 2 勺、冰糖 5 颗、白醋 1 勺、清水 1 升

步骤：
1. 番茄划十字烫水去皮切小丁
2. 洋葱蒜末炒香
3. 倒入番茄丁中火翻炒出沙（这步最关键）
4. 加番茄酱、冰糖、白醋炒 2 分钟
5. 加清水煮开调整咸淡

汤底做好后，下牛肉卷、虾滑、各种蔬菜，和海底捞一模一样！省下来的钱可以多买几杯奶茶～', '/images/notes/note_food_01.jpg', '["/images/notes/note_food_01.jpg"]', 3, 8, 256, 180, 1280),
('我的出租屋改造｜从脏乱差到温馨小窝', '3000 元预算改造 20㎡ 出租屋，效果惊呆室友！

核心思路：不动硬装，只靠软装和灯光！
1. 墙面奶白色自粘墙纸 3 卷约 90 元
2. 地面仿木纹地贴 20㎡ 约 500 元
3. 氛围灯串+暖光台灯+落地灯约 200 元
4. 奶油色遮光窗帘约 150 元
5. 各种收纳盒+置物架约 300 元
6. 绿植+挂画+地毯约 500 元
7. 新四件套+羽绒被约 600 元

最后剩的钱买了个小投影仪，晚上窝在床上看电影超幸福！出租屋也是家～', '/images/notes/note_home_01.jpg', '["/images/notes/note_home_01.jpg"]', 5, 7, 1024, 890, 5120),
('巴厘岛 7 天 5 晚｜人均 5k 攻略', '机票 + 酒店 + 餐饮 + 交通，全攻略来了！

行程：Day 1-2 乌布（艺术村+梯田+圣泉寺）→ Day 3-4 库塔（冲浪+落日海滩）→ Day 5-6 金巴兰（海鲜+悬崖+SPA）→ Day 7 返程

人均花费：机票 1800 + 酒店 2200 + 餐饮 1050 + 交通 400 + SPA 300 ≈ 5750 元

拍照必去：德格拉朗梯田清晨、乌鲁瓦图悬崖日落、水明漾咖啡馆、库塔海滩

印尼落地签免费 30 天，赶紧约上小伙伴出发吧！', '/images/notes/note_travel_01.jpg', '["/images/notes/note_travel_01.jpg"]', 4, 6, 768, 456, 2048),
('秋冬必喝 8 款热饮配方合集', '从奶茶到果茶，在家就能做！

1. 焦糖奶茶：红茶 5g + 牛奶 250ml + 焦糖酱 2 勺
2. 脏脏茶：黑糖珍珠 + 牛奶 + 黑糖挂壁
3. 桂圆红枣茶：桂圆 + 红枣 + 枸杞 + 红糖 + 水
4. 桂花燕麦奶：桂花 + 燕麦奶 + 蜂蜜
5. 肉桂苹果茶：苹果片 + 肉桂棒 + 柠檬 + 蜂蜜
6. 生姜大枣茶：生姜 3 片 + 大枣 5 颗 + 红糖
7. 白桃乌龙拿铁：白桃乌龙 + 热牛奶 + 奶油顶
8. 热可可：可可粉 + 牛奶 + 糖 + 棉花糖

冬天就是要喝热的才舒服！保存配方慢慢做～', '/images/notes/note_coffee_01.jpg', '["/images/notes/note_coffee_01.jpg"]', 3, 3, 448, 260, 1536);


---

## 2026-12-07 图片路径规范化（修复 GitHub Pages 下图片 404）

问题：原 INSERT 中封面、图集、头像使用以 `/` 开头的绝对路径（如 `/images/notes/x.jpg`）。
在 GitHub Pages 的仓库子路径（`/24001010308-wyz-sc/frontend/`）下访问时，`/images/...`
会被解析到域名根目录，导致图片 404。统一改为相对路径后，本地 `http://localhost:9308/`
与 Pages 子目录下均可正常加载。

```sql
UPDATE wang_note SET cover_image = SUBSTRING(cover_image, 2) WHERE cover_image LIKE '/%';
UPDATE wang_note SET images_json = REPLACE(images_json, '"/images/', '"images/') WHERE images_json LIKE '%"/images/%';
UPDATE wang_user SET avatar = SUBSTRING(avatar, 2) WHERE avatar LIKE '/%';
```

执行结果：wang_note 封面 21 行、图集 21 行、wang_user 头像 11 行更新完成。
