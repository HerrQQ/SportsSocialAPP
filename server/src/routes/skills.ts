import { Router, Response } from 'express';
import db from '../models/database';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { generateId, formatDateTime } from '../utils/helpers';

const router = Router();

// 添加/更新技能标签
router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const { sportType, level, yearsPlayed, strengths, playStyle, singlesDoubles } = req.body;

        if (!sportType || !level) {
            return res.status(400).json({ error: '请选择运动类型和等级' });
        }

        // 检查是否已存在该运动类型的标签
        const existing = db.prepare(
            'SELECT * FROM skill_tags WHERE user_id = ? AND sport_type = ?'
        ).get(req.userId!, sportType) as any;

        const strengthsStr = Array.isArray(strengths) ? strengths.join(',') : strengths;
        const singlesDoublesStr = Array.isArray(singlesDoubles) ? singlesDoubles.join(',') : singlesDoubles;

        if (existing) {
            db.prepare(`
        UPDATE skill_tags SET level = ?, years_played = ?, strengths = ?, 
          play_style = ?, singles_doubles = ?
        WHERE id = ?
      `).run(level, yearsPlayed, strengthsStr, playStyle, singlesDoublesStr, existing.id);
        } else {
            db.prepare(`
        INSERT INTO skill_tags (id, user_id, sport_type, level, years_played, strengths, play_style, singles_doubles)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(generateId(), req.userId!, sportType, level, yearsPlayed, strengthsStr, playStyle, singlesDoublesStr);
        }

        res.json({ success: true, message: '技能标签更新成功' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 获取我的技能标签
router.get('/my', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const skills = db.prepare('SELECT * FROM skill_tags WHERE user_id = ?')
            .all(req.userId!);
        res.json({ skills });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// 运动类型与技能选项元数据
router.get('/metadata', (_req, res: Response) => {
    res.json({
        sportTypes: [
            { value: 'badminton', label: '🏸 羽毛球', icon: '🏸' },
            { value: 'table_tennis', label: '🏓 乒乓球', icon: '🏓' },
            { value: 'tennis', label: '🎾 网球', icon: '🎾' },
            { value: 'basketball', label: '🏀 篮球', icon: '🏀' },
            { value: 'soccer', label: '⚽ 足球', icon: '⚽' },
            { value: 'running', label: '🏃 跑步', icon: '🏃' },
            { value: 'swimming', label: '🏊 游泳', icon: '🏊' },
            { value: 'other', label: '🎯 其他运动', icon: '🎯' },
        ],
        levels: [
            { value: 'beginner', label: '🌱 入门', description: '刚接触，正在学习基本功' },
            { value: 'amateur', label: '⭐ 业余', description: '有一定基础，能正常对打' },
            { value: 'intermediate', label: '🌟🌟 中级', description: '技术较全面，有比赛经验' },
            { value: 'advanced', label: '🌟🌟🌟 高级', description: '技术精湛，经常参加比赛' },
            { value: 'professional', label: '🏆 专业', description: '专业训练背景' },
            { value: 'coach', label: '👨‍🏫 教练', description: '具备教学资质' },
        ],
        // 羽毛球特有选项
        badmintonStrengths: [
            { value: 'smash', label: '💥 杀球', icon: '💥' },
            { value: 'clear', label: '🏹 高远球', icon: '🏹' },
            { value: 'drop', label: '🎯 吊球', icon: '🎯' },
            { value: 'net', label: '🕸️ 网前', icon: '🕸️' },
            { value: 'defense', label: '🛡️ 防守', icon: '🛡️' },
            { value: 'footwork', label: '👟 跑动/步伐', icon: '👟' },
            { value: 'stamina', label: '💪 体能', icon: '💪' },
            { value: 'strategy', label: '🧠 战术意识', icon: '🧠' },
        ],
        // 乒乓球特有选项
        tableTennisStrengths: [
            { value: 'forehand_loop', label: '🔥 正手弧圈', icon: '🔥' },
            { value: 'backhand_loop', label: '💫 反手弧圈', icon: '💫' },
            { value: 'serve', label: '🎯 发球', icon: '🎯' },
            { value: 'receive', label: '🛡️ 接发球', icon: '🛡️' },
            { value: 'block', label: '🧱 快带/挡', icon: '🧱' },
            { value: 'footwork', label: '👟 步法', icon: '👟' },
            { value: 'chopping', label: '🔪 削球', icon: '🔪' },
        ],
        playStyles: [
            { value: 'aggressive', label: '🔥 进攻型' },
            { value: 'defensive', label: '🛡️ 防守型' },
            { value: 'all_round', label: '⚖️ 全能型' },
            { value: 'counter', label: '🔄 防守反击' },
            { value: 'control', label: '🎯 控制型' },
        ],
        singlesDoubles: [
            { value: 'singles', label: '🎾 单打' },
            { value: 'doubles', label: '👥 双打' },
            { value: 'mixed_doubles', label: '💑 混双' },
        ],
        rewardTypes: [
            { value: 'free', label: '🆓 免费', description: '纯交友，不涉及费用' },
            { value: 'aa', label: '🤝 AA制', description: '场地费等平摊' },
            { value: 'paid', label: '💰 有偿', description: '提供酬劳' },
            { value: 'negotiable', label: '💬 面议', description: '费用当面协商' },
        ],
        postTypes: [
            { value: 'find_partner', label: '🤝 找搭子', icon: '🤝', description: '找一起打球的小伙伴' },
            { value: 'find_opponent', label: '⚔️ 找对手', icon: '⚔️', description: '寻找旗鼓相当的对手' },
            { value: 'find_coach', label: '👨‍🏫 找教练/陪练', icon: '👨‍🏫', description: '寻找教练或陪练' },
            { value: 'find_student', label: '🎓 招收学员', icon: '🎓', description: '教练招收学员' },
            { value: 'dining', label: '🍽️ 约饭', icon: '🍽️', description: '运动后一起吃饭' },
            { value: 'travel', label: '✈️ 约旅游', icon: '✈️', description: '结伴出行' },
        ],
        genderPreferences: [
            { value: 'any', label: '不限' },
            { value: 'male', label: '仅男生' },
            { value: 'female', label: '仅女生' },
        ],
    });
});

export default router;
