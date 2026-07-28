import { Router, Response } from 'express';
import db from '../models/database';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { generateId, formatDateTime } from '../utils/helpers';

const router = Router();

// 创建评价
router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const { matchRequestId, revieweeId, rating, tags, comment } = req.body;

        if (!matchRequestId || !revieweeId || !rating) {
            return res.status(400).json({ error: '请填写评分' });
        }

        // 验证是否已完成匹配
        const matchReq = db.prepare(
            "SELECT * FROM match_requests WHERE id = ? AND status = 'accepted'"
        ).get(matchRequestId) as any;

        if (!matchReq) return res.status(400).json({ error: '匹配未完成，无法评价' });

        // 检查是否已评价
        const existing = db.prepare(
            'SELECT * FROM reviews WHERE match_request_id = ? AND reviewer_id = ?'
        ).get(matchRequestId, req.userId!) as any;

        if (existing) return res.status(400).json({ error: '您已评价过' });

        const tagsStr = Array.isArray(tags) ? tags.join(',') : tags;

        db.prepare(`
      INSERT INTO reviews (id, match_request_id, reviewer_id, reviewee_id, rating, tags, comment)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(generateId(), matchRequestId, req.userId!, revieweeId, rating, tagsStr, comment);

        res.json({ success: true, message: '评价成功' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 获取用户评价
router.get('/user/:userId', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const { page = '1', pageSize = '20' } = req.query;
        const offset = (parseInt(page as string) - 1) * parseInt(pageSize as string);

        const reviews = db.prepare(`
      SELECT r.*, u.nickname as reviewer_name, u.avatar_url as reviewer_avatar
      FROM reviews r
      JOIN users u ON r.reviewer_id = u.id
      WHERE r.reviewee_id = ?
      ORDER BY r.created_at DESC
      LIMIT ? OFFSET ?
    `).all(req.params.userId, parseInt(pageSize as string), offset);

        const stats = db.prepare(`
      SELECT 
        AVG(rating) as avg_rating,
        COUNT(*) as total_count,
        SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five_star,
        SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as four_star,
        SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as three_star,
        SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as two_star,
        SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as one_star
      FROM reviews WHERE reviewee_id = ?
    `).get(req.params.userId) as any;

        res.json({ reviews, stats });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
