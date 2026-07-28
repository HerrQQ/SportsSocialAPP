import { Router, Response } from 'express';
import db from '../models/database';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { generateId, formatDateTime } from '../utils/helpers';

const router = Router();

// 获取钱包信息
router.get('/wallet', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const wallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(req.userId!) as any;
        const transactions = db.prepare(
            'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 50'
        ).all(req.userId!);

        res.json({
            balance: wallet?.balance || 0,
            frozenBalance: wallet?.frozen_balance || 0,
            transactions,
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 充值（模拟）
router.post('/recharge', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const { amount } = req.body;
        if (!amount || amount <= 0) {
            return res.status(400).json({ error: '请输入有效金额' });
        }

        const wallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(req.userId!) as any;
        const balanceBefore = wallet?.balance || 0;
        const balanceAfter = balanceBefore + amount;

        db.prepare('UPDATE wallets SET balance = ?, updated_at = ? WHERE user_id = ?')
            .run(balanceAfter, formatDateTime(), req.userId!);

        db.prepare(`
      INSERT INTO transactions (id, user_id, type, amount, balance_before, balance_after, description)
      VALUES (?, ?, 'recharge', ?, ?, ?, ?)
    `).run(generateId(), req.userId!, amount, balanceBefore, balanceAfter, `充值 ${amount} 元`);

        res.json({ success: true, balance: balanceAfter, message: `成功充值 ${amount} 元` });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 购买会员
router.post('/buy-membership', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const { planType } = req.body;

        const plans: Record<string, { price: number; label: string; days: number }> = {
            vip_monthly: { price: 29.9, label: '月度VIP', days: 30 },
            vip_yearly: { price: 299, label: '年度VIP', days: 365 },
            lifetime: { price: 999, label: '终身VIP', days: 36500 },
        };

        const plan = plans[planType];
        if (!plan) return res.status(400).json({ error: '无效的会员计划' });

        const wallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(req.userId!) as any;
        if (!wallet || wallet.balance < plan.price) {
            return res.status(400).json({ error: `余额不足，需要 ${plan.price} 元` });
        }

        const balanceAfter = wallet.balance - plan.price;

        // 扣款
        db.prepare('UPDATE wallets SET balance = ?, updated_at = ? WHERE user_id = ?')
            .run(balanceAfter, formatDateTime(), req.userId!);

        // 记录交易
        db.prepare(`
      INSERT INTO transactions (id, user_id, type, amount, balance_before, balance_after, description)
      VALUES (?, ?, 'membership', ?, ?, ?, ?)
    `).run(generateId(), req.userId!, plan.price, wallet.balance, balanceAfter, `购买${plan.label}`);

        // 更新/创建会员
        const existingMembership = db.prepare(
            'SELECT * FROM memberships WHERE user_id = ?'
        ).get(req.userId!) as any;

        const endDate = formatDateTime(new Date(Date.now() + plan.days * 24 * 60 * 60 * 1000));

        if (existingMembership) {
            db.prepare(`
        UPDATE memberships SET plan_type = ?, start_date = ?, end_date = ?, is_active = 1
        WHERE user_id = ?
      `).run(planType, formatDateTime(), endDate, req.userId!);
        } else {
            db.prepare(`
        INSERT INTO memberships (id, user_id, plan_type, start_date, end_date, amount_paid)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(generateId(), req.userId!, planType, formatDateTime(), endDate, plan.price);
        }

        res.json({ success: true, balance: balanceAfter, message: `成功购买${plan.label}` });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 获取会员状态
router.get('/membership', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const membership = db.prepare(
            'SELECT * FROM memberships WHERE user_id = ? AND is_active = 1'
        ).get(req.userId!) as any;

        res.json({
            membership: membership || null,
            plans: [
                {
                    type: 'vip_monthly', name: '月度VIP', price: 29.9, days: 30, features: [
                        '无限次发起匹配', '查看谁看过我', '优先推荐展示', '认证标识', '专属客服'
                    ]
                },
                {
                    type: 'vip_yearly', name: '年度VIP', price: 299, days: 365, features: [
                        '月度VIP全部权益', '每年省60元', '年度专属徽章', '线下活动优先权'
                    ]
                },
                {
                    type: 'lifetime', name: '终身VIP', price: 999, days: 36500, features: [
                        '永久享有全部权益', '终身专属徽章', '创始会员身份', '平台分红权益'
                    ]
                },
            ]
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
