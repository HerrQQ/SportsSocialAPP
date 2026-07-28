import express from 'express';
import cors from 'cors';
import { initializeDatabase } from './models/database';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import postRoutes from './routes/posts';
import matchRoutes from './routes/matches';
import skillRoutes from './routes/skills';
import reviewRoutes from './routes/reviews';
import paymentRoutes from './routes/payments';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件（上传的图片等）
app.use('/uploads', express.static('uploads'));

// 初始化数据库
initializeDatabase().then(() => {
    // API 路由
    app.use('/api/auth', authRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/posts', postRoutes);
    app.use('/api/matches', matchRoutes);
    app.use('/api/skills', skillRoutes);
    app.use('/api/reviews', reviewRoutes);
    app.use('/api/payments', paymentRoutes);

    // 健康检查
    app.get('/api/health', (_req, res) => {
        res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    app.listen(PORT, () => {
        console.log(`🚀 球友+ 服务器启动成功: http://localhost:${PORT}`);
        console.log(`📡 API 地址: http://localhost:${PORT}/api`);
    });
});

export default app;
