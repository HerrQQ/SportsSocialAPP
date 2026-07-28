import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import db from '../models/database';
import { generateToken, authMiddleware, AuthRequest } from '../middleware/auth';
import { generateId, formatDateTime } from '../utils/helpers';

const router = Router();

// 手机号+验证码登录（简化版）
router.post('/login', (req: Request, res: Response) => {
    try {
        const { phone, code, nickname } = req.body;

        if (!phone) {
            return res.status(400).json({ error: '请输入手机号' });
        }

        // 模拟验证码验证（实际应接入短信服务）
        if (code && code !== '123456') {
            return res.status(400).json({ error: '验证码错误' });
        }

        let user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone) as any;

        if (!user) {
            const userId = generateId();
            db.prepare(`
        INSERT INTO users (id, phone, nickname, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(userId, phone, nickname || `球友${phone.slice(-4)}`, formatDateTime(), formatDateTime());

            // 创建钱包
            db.prepare('INSERT INTO wallets (user_id, balance) VALUES (?, 0)').run(userId);

            // 创建免费会员
            db.prepare(`
        INSERT INTO memberships (id, user_id, plan_type, start_date)
        VALUES (?, ?, 'free', ?)
      `).run(generateId(), userId, formatDateTime());

            user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
        }

        const token = generateToken(user.id);

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                phone: user.phone,
                nickname: user.nickname,
                avatarUrl: user.avatar_url,
                gender: user.gender,
                city: user.city,
                idCardVerified: !!user.id_card_verified,
            }
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 微信登录
router.post('/wechat-login', (req: Request, res: Response) => {
    try {
        const { wechatCode } = req.body;
        // 模拟微信登录
        const wechatId = `wx_${wechatCode || generateId().slice(0, 8)}`;

        let user = db.prepare('SELECT * FROM users WHERE wechat_id = ?').get(wechatId) as any;

        if (!user) {
            const userId = generateId();
            db.prepare(`
        INSERT INTO users (id, wechat_id, nickname, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(userId, wechatId, `微信用户${wechatId.slice(-4)}`, formatDateTime(), formatDateTime());

            db.prepare('INSERT INTO wallets (user_id, balance) VALUES (?, 0)').run(userId);
            db.prepare('INSERT INTO memberships (id, user_id, plan_type, start_date) VALUES (?, ?, ?, ?)')
                .run(generateId(), userId, 'free', formatDateTime());

            user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
        }

        const token = generateToken(user.id);
        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                nickname: user.nickname,
                avatarUrl: user.avatar_url,
                gender: user.gender,
                city: user.city,
                idCardVerified: !!user.id_card_verified,
            }
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 获取当前用户信息
router.get('/me', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const user = db.prepare(`
      SELECT u.*, w.balance, m.plan_type as membership_type, m.is_active as membership_active
      FROM users u
      LEFT JOIN wallets w ON u.id = w.user_id
      LEFT JOIN memberships m ON u.id = m.user_id AND m.is_active = 1
      WHERE u.id = ?
    `).get(req.userId!) as any;

        if (!user) {
            return res.status(404).json({ error: '用户不存在' });
        }

        res.json({
            user: {
                id: user.id,
                phone: user.phone,
                wechatId: user.wechat_id,
                nickname: user.nickname,
                avatarUrl: user.avatar_url,
                gender: user.gender,
                birthday: user.birthday,
                city: user.city,
                bio: user.bio,
                realName: user.real_name,
                idCardVerified: !!user.id_card_verified,
                balance: user.balance || 0,
                membershipType: user.membership_type || 'free',
                membershipActive: !!user.membership_active,
            }
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 更新用户资料
router.put('/profile', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const { nickname, avatarUrl, gender, birthday, city, bio } = req.body;

        db.prepare(`
      UPDATE users SET
        nickname = COALESCE(?, nickname),
        avatar_url = COALESCE(?, avatar_url),
        gender = COALESCE(?, gender),
        birthday = COALESCE(?, birthday),
        city = COALESCE(?, city),
        bio = COALESCE(?, bio),
        updated_at = ?
      WHERE id = ?
    `).run(nickname, avatarUrl, gender, birthday, city, bio, formatDateTime(), req.userId!);

        res.json({ success: true, message: '资料更新成功' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
