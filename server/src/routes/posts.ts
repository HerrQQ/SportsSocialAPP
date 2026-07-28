import { Router, Response } from 'express';
import db from '../models/database';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { generateId, formatDateTime } from '../utils/helpers';

const router = Router();

// 发布帖子
router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const {
            type, sportType, title, description, requiredLevel,
            genderPreference, rewardAmount, rewardType, city,
            location, scheduledTime, maxParticipants, templateData
        } = req.body;

        if (!type || !title || !description) {
            return res.status(400).json({ error: '请填写完整信息' });
        }

        const postId = generateId();
        const expiresAt = formatDateTime(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)); // 7天后过期

        db.prepare(`
      INSERT INTO posts (id, user_id, type, sport_type, title, description,
        required_level, gender_preference, reward_amount, reward_type, city,
        location, scheduled_time, max_participants, template_data, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
            postId, req.userId!, type, sportType, title, description,
            requiredLevel, genderPreference, rewardAmount || 0, rewardType || 'free',
            city, location, scheduledTime, maxParticipants || 2,
            templateData ? JSON.stringify(templateData) : null,
            expiresAt, formatDateTime()
        );

        const post = db.prepare(`
      SELECT p.*, u.nickname, u.avatar_url, u.gender as user_gender, u.id_card_verified
      FROM posts p JOIN users u ON p.user_id = u.id WHERE p.id = ?
    `).get(postId);

        res.json({ success: true, post });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 获取帖子列表（首页feed）
router.get('/', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const { type, sportType, city, page = '1', pageSize = '20' } = req.query;
        const offset = (parseInt(page as string) - 1) * parseInt(pageSize as string);
        const limit = parseInt(pageSize as string);

        let whereClause = "WHERE p.status = 'active' AND p.expires_at > datetime('now')";
        const params: any[] = [];

        if (type) {
            whereClause += ' AND p.type = ?';
            params.push(type);
        }
        if (sportType) {
            whereClause += ' AND p.sport_type = ?';
            params.push(sportType);
        }
        if (city) {
            whereClause += ' AND p.city LIKE ?';
            params.push(`%${city}%`);
        }

        const total = db.prepare(`SELECT COUNT(*) as count FROM posts p ${whereClause}`).get(...params) as any;

        const posts = db.prepare(`
      SELECT p.*, u.nickname, u.avatar_url, u.gender as user_gender, u.id_card_verified,
        (SELECT COUNT(*) FROM match_requests WHERE post_id = p.id AND status = 'accepted') as matched_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ${whereClause}
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

        res.json({
            posts,
            pagination: {
                page: parseInt(page as string),
                pageSize: limit,
                total: total.count,
                totalPages: Math.ceil(total.count / limit),
            }
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 获取帖子详情
router.get('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const post = db.prepare(`
      SELECT p.*, u.nickname, u.avatar_url, u.gender as user_gender, u.id_card_verified,
        u.city as user_city, u.bio as user_bio,
        (SELECT AVG(rating) FROM reviews WHERE reviewee_id = u.id) as avg_rating,
        (SELECT COUNT(*) FROM reviews WHERE reviewee_id = u.id) as review_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `).get(req.params.id) as any;

        if (!post) return res.status(404).json({ error: '帖子不存在' });

        // 增加浏览次数
        db.prepare('UPDATE posts SET view_count = view_count + 1 WHERE id = ?').run(req.params.id);

        // 获取发帖人的技能标签
        const skills = db.prepare('SELECT * FROM skill_tags WHERE user_id = ?').all(post.user_id);

        // 获取已匹配的人
        const matched = db.prepare(`
      SELECT mr.*, u.nickname, u.avatar_url, u.gender
      FROM match_requests mr
      JOIN users u ON mr.from_user_id = u.id
      WHERE mr.post_id = ? AND mr.status = 'accepted'
    `).all(req.params.id);

        res.json({ post, skills, matched });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 我的帖子
router.get('/my/posts', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const posts = db.prepare(`
      SELECT p.*,
        (SELECT COUNT(*) FROM match_requests WHERE post_id = p.id) as request_count
      FROM posts p
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
    `).all(req.userId!);

        res.json({ posts });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 关闭帖子
router.put('/:id/close', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const post = db.prepare('SELECT * FROM posts WHERE id = ? AND user_id = ?')
            .get(req.params.id, req.userId!) as any;

        if (!post) return res.status(404).json({ error: '帖子不存在或无权限' });

        db.prepare("UPDATE posts SET status = 'cancelled' WHERE id = ?").run(req.params.id);
        res.json({ success: true, message: '帖子已关闭' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
