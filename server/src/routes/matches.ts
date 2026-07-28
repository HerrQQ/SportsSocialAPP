import { Router, Response } from 'express';
import db from '../models/database';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { generateId, formatDateTime } from '../utils/helpers';

const router = Router();

// 创建匹配请求
router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const { postId, message } = req.body;

        const post = db.prepare("SELECT * FROM posts WHERE id = ? AND status = 'active'").get(postId) as any;
        if (!post) return res.status(404).json({ error: '帖子不存在或已失效' });
        if (post.user_id === req.userId!) return res.status(400).json({ error: '不能匹配自己的帖子' });

        // 检查是否已申请
        const existing = db.prepare(
            'SELECT * FROM match_requests WHERE post_id = ? AND from_user_id = ?'
        ).get(postId, req.userId!) as any;

        if (existing) return res.status(400).json({ error: '您已申请过，请等待对方回复' });

        const requestId = generateId();
        db.prepare(`
      INSERT INTO match_requests (id, post_id, from_user_id, to_user_id, message, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(requestId, postId, req.userId!, post.user_id, message, formatDateTime(), formatDateTime());

        // 更新帖子参与人数
        db.prepare(`
      UPDATE posts SET current_participants = current_participants + 1 WHERE id = ?
    `).run(postId);

        res.json({ success: true, requestId, message: '申请已发送' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 处理匹配请求（接受/拒绝）
router.put('/:id/respond', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const { status } = req.body; // 'accepted' | 'rejected'

        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({ error: '无效的状态' });
        }

        const matchReq = db.prepare(
            'SELECT * FROM match_requests WHERE id = ? AND to_user_id = ? AND status = ?'
        ).get(req.params.id, req.userId!, 'pending') as any;

        if (!matchReq) return res.status(404).json({ error: '请求不存在或已处理' });

        db.prepare(`
      UPDATE match_requests SET status = ?, updated_at = ? WHERE id = ?
    `).run(status, formatDateTime(), req.params.id);

        if (status === 'accepted') {
            db.prepare("UPDATE posts SET status = 'matched' WHERE id = ? AND current_participants >= max_participants")
                .run(matchReq.post_id);
        }

        res.json({ success: true, message: status === 'accepted' ? '已接受匹配' : '已拒绝' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 我的匹配（收到的申请）
router.get('/received', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const requests = db.prepare(`
      SELECT mr.*, u.nickname, u.avatar_url, u.gender, u.city,
        p.title as post_title, p.type as post_type, p.sport_type
      FROM match_requests mr
      JOIN users u ON mr.from_user_id = u.id
      JOIN posts p ON mr.post_id = p.id
      WHERE mr.to_user_id = ?
      ORDER BY mr.created_at DESC
    `).all(req.userId!);

        res.json({ requests });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 我发起的匹配
router.get('/sent', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const requests = db.prepare(`
      SELECT mr.*, u.nickname, u.avatar_url, u.gender,
        p.title as post_title, p.type as post_type, p.sport_type
      FROM match_requests mr
      JOIN users u ON mr.to_user_id = u.id
      JOIN posts p ON mr.post_id = p.id
      WHERE mr.from_user_id = ?
      ORDER BY mr.created_at DESC
    `).all(req.userId!);

        res.json({ requests });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
