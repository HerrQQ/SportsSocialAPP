import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../hooks/api';
import { Post } from '../types';
import { Search, Filter, MapPin, Clock, Eye, UserPlus, Swords, GraduationCap, Utensils, Plane, Sparkles } from 'lucide-react';

const typeIcons: Record<string, any> = {
    find_partner: UserPlus,
    find_opponent: Swords,
    find_coach: GraduationCap,
    find_student: GraduationCap,
    dining: Utensils,
    travel: Plane,
};

const typeColors: Record<string, string> = {
    find_partner: 'bg-blue-100 text-blue-700',
    find_opponent: 'bg-red-100 text-red-700',
    find_coach: 'bg-purple-100 text-purple-700',
    find_student: 'bg-indigo-100 text-indigo-700',
    dining: 'bg-orange-100 text-orange-700',
    travel: 'bg-cyan-100 text-cyan-700',
};

const typeLabels: Record<string, string> = {
    find_partner: '找搭子',
    find_opponent: '找对手',
    find_coach: '找教练',
    find_student: '招学员',
    dining: '约饭',
    travel: '约旅游',
};

const rewardLabels: Record<string, string> = {
    free: '免费',
    aa: 'AA',
    paid: '有偿',
    negotiable: '面议',
};

const sportEmojis: Record<string, string> = {
    badminton: '🏸',
    table_tennis: '🏓',
    tennis: '🎾',
    basketball: '🏀',
    soccer: '⚽',
    running: '🏃',
    swimming: '🏊',
};

export default function HomePage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('');
    const [activeSport, setActiveSport] = useState('');
    const navigate = useNavigate();

    const typeFilters = [
        { value: '', label: '全部' },
        { value: 'find_partner', label: '🤝 搭子' },
        { value: 'find_opponent', label: '⚔️ 对手' },
        { value: 'find_coach', label: '👨‍🏫 教练' },
        { value: 'dining', label: '🍽️ 约饭' },
        { value: 'travel', label: '✈️ 旅游' },
    ];

    const sportFilters = [
        { value: '', label: '全部运动' },
        { value: 'badminton', label: '🏸 羽毛球' },
        { value: 'table_tennis', label: '🏓 乒乓球' },
        { value: 'tennis', label: '🎾 网球' },
        { value: 'basketball', label: '🏀 篮球' },
        { value: 'running', label: '🏃 跑步' },
    ];

    const fetchPosts = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (activeFilter) params.type = activeFilter;
            if (activeSport) params.sportType = activeSport;
            const res: any = await api.get('/posts', { params });
            setPosts(res.posts || []);
        } catch (err) {
            console.error('加载帖子失败', err);
        } finally {
            setLoading(false);
        }
    }, [activeFilter, activeSport]);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    return (
        <div className="pb-4">
            {/* Header */}
            <div className="gradient-primary text-white px-4 pt-12 pb-4 rounded-b-3xl sticky top-0 z-10">
                <div className="flex items-center justify-between mb-3">
                    <h1 className="text-2xl font-bold">球友+</h1>
                    <div className="flex items-center gap-2">
                        <button onClick={() => navigate('/wallet')} className="bg-white/20 px-3 py-1.5 rounded-full text-sm">
                            我的钱包
                        </button>
                    </div>
                </div>
            </div>

            {/* Type Filters */}
            <div className="px-4 -mt-2 mb-3 overflow-x-auto">
                <div className="flex gap-2 py-2">
                    {typeFilters.map((f) => (
                        <button
                            key={f.value}
                            onClick={() => setActiveFilter(f.value)}
                            className={`px-3.5 py-1.5 rounded-full text-sm whitespace-nowrap font-medium transition-all flex-shrink-0
                ${activeFilter === f.value ? 'bg-green-500 text-white shadow-md' : 'bg-white text-gray-600 shadow-sm'}`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Sport Filters */}
            <div className="px-4 mb-3 overflow-x-auto">
                <div className="flex gap-2">
                    {sportFilters.map((f) => (
                        <button
                            key={f.value}
                            onClick={() => setActiveSport(f.value)}
                            className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap font-medium transition-all flex-shrink-0
                ${activeSport === f.value ? 'bg-orange-500 text-white shadow-md' : 'bg-white text-gray-600 shadow-sm'}`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Post List */}
            <div className="px-4 space-y-3">
                {loading ? (
                    <div className="text-center py-20 text-gray-400">
                        <Sparkles className="mx-auto animate-spin mb-3" size={32} />
                        加载中...
                    </div>
                ) : posts.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-5xl mb-4">🏸</p>
                        <p className="text-gray-400">暂无匹配帖子</p>
                        <button
                            onClick={() => navigate('/create')}
                            className="mt-4 px-6 py-2.5 bg-green-500 text-white rounded-full font-medium"
                        >
                            发布第一个帖子
                        </button>
                    </div>
                ) : (
                    posts.map((post) => {
                        const TypeIcon = typeIcons[post.type] || UserPlus;
                        return (
                            <div
                                key={post.id}
                                onClick={() => navigate(`/post/${post.id}`)}
                                className="bg-white rounded-2xl p-4 shadow-sm card-hover cursor-pointer"
                            >
                                {/* Header */}
                                <div className="flex items-center justify-between mb-2">
                                    <span className={`tag ${typeColors[post.type] || 'tag-gray'}`}>
                                        <TypeIcon size={14} className="mr-1" />
                                        {typeLabels[post.type] || '其他'}
                                    </span>
                                    <span className="tag tag-gray">
                                        {post.rewardAmount > 0 ? `💰 ¥${post.rewardAmount}` : rewardLabels[post.rewardType]}
                                    </span>
                                </div>

                                {/* Title */}
                                <h3 className="text-base font-bold mb-1.5 line-clamp-2">
                                    {post.sportType && sportEmojis[post.sportType]}{' '}
                                    {post.title}
                                </h3>
                                <p className="text-sm text-gray-500 mb-3 line-clamp-2">{post.description}</p>

                                {/* Meta */}
                                <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
                                    {post.city && (
                                        <span className="flex items-center gap-0.5">
                                            <MapPin size={12} /> {post.city}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-0.5">
                                        <Clock size={12} /> {post.createdAt?.slice(0, 10)}
                                    </span>
                                    <span className="flex items-center gap-0.5">
                                        <Eye size={12} /> {post.viewCount}
                                    </span>
                                </div>

                                {/* Poster info */}
                                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-50">
                                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-xs font-bold">
                                        {post.nickname?.[0] || '?'}
                                    </div>
                                    <span className="text-sm font-medium">{post.nickname}</span>
                                    {post.idCardVerified ? (
                                        <span className="tag tag-green text-[10px]">✓ 已认证</span>
                                    ) : null}
                                    {post.requiredLevel && (
                                        <span className="tag tag-orange text-[10px] ml-auto">
                                            需{post.requiredLevel}级
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Refresh Button */}
            <div className="text-center mt-4">
                <button
                    onClick={fetchPosts}
                    className="text-sm text-green-600 font-medium px-4 py-2 rounded-full bg-green-50 active:bg-green-100"
                >
                    刷新列表 🔄
                </button>
            </div>
        </div>
    );
}
