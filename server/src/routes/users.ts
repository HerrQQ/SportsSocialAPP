import { Router, Response } from 'express';
import db from '../models/database';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { generateId, formatDateTime } from '../utils/helpers';

const router = Router();

// 获取用户公开资料
router.get('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const user = db.prepare(`
      SELECT id, nickname, avatar_url, gender, city, bio, id_card_verified, created_at
      FROM users WHERE id = ?
    `).get(req.params.id) as any;

        if (!user) return res.status(404).json({ error: '用户不存在' });

        const skills = db.prepare('SELECT * FROM skill_tags WHERE user_id = ?').all(req.params.id);
        const avgRating = db.prepare(
            'SELECT AVG(rating) as avg_rating, COUNT(*) as review_count FROM reviews WHERE reviewee_id = ?'
        ).get(req.params.id) as any;

        res.json({
            user: {
                id: user.id,
                nickname: user.nickname,
                avatarUrl: user.avatar_url,
                gender: user.gender,
                city: user.city,
                bio: user.bio,
                idCardVerified: !!user.id_card_verified,
                createdAt: user.created_at,
            },
            skills,
            rating: {
                average: avgRating?.avg_rating ? Math.round(avgRating.avg_rating * 10) / 10 : 0,
                count: avgRating?.review_count || 0,
            }
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 获取附近的球友
router.get('/nearby/list', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const { city, sportType, limit = '20' } = req.query;

        let query = `
      SELECT DISTINCT u.id, u.nickname, u.avatar_url, u.gender, u.city, u.bio,
        (SELECT AVG(rating) FROM reviews WHERE reviewee_id = u.id) as avg_rating
      FROM users u
      LEFT JOIN skill_tags s ON u.id = s.user_id
      WHERE u.id != ?
    `;
        const params: any[] = [req.userId!];

        if (city) {
            query += ' AND u.city LIKE ?';
            params.push(`%${city}%`);
        }
        if (sportType) {
            query += ' AND s.sport_type = ?';
            params.push(sportType);
        }

        query += ' ORDER BY avg_rating DESC LIMIT ?';
        params.push(parseInt(limit as string));

        const users = db.prepare(query).all(...params);
        res.json({ users });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
