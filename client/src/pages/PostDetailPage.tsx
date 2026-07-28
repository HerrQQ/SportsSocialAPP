import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../hooks/api';
import { Post, SkillTag, MatchRequest } from '../types';
import { ArrowLeft, MapPin, Clock, User, Star, MessageCircle, Shield, Award, Send } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const levelLabels: Record<string, string> = {
    beginner: '🌱 入门', amateur: '⭐ 业余', intermediate: '🌟🌟 中级',
    advanced: '🌟🌟🌟 高级', professional: '🏆 专业', coach: '👨‍🏫 教练',
};

export default function PostDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user: currentUser } = useAuthStore();
    const [post, setPost] = useState<Post | null>(null);
    const [skills, setSkills] = useState<SkillTag[]>([]);
    const [matched, setMatched] = useState<any[]>([]);
    const [applyMessage, setApplyMessage] = useState('');
    const [showApply, setShowApply] = useState(false);
    const [applying, setApplying] = useState(false);

    useEffect(() => {
        if (id) {
            api.get(`/posts/${id}`).then((res: any) => {
                setPost(res.post);
                setSkills(res.skills || []);
                setMatched(res.matched || []);
            });
        }
    }, [id]);

    const handleApply = async () => {
        if (!id) return;
        setApplying(true);
        try {
            await api.post('/matches', { postId: id, message: applyMessage });
            alert('申请已发送！等待对方确认');
            setShowApply(false);
            setApplyMessage('');
        } catch (err: any) {
            alert(err?.error || '申请失败');
        } finally {
            setApplying(false);
        }
    };

    if (!post) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin text-4xl">🏸</div>
            </div>
        );
    }

    const isOwnPost = currentUser?.id === post.userId;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white sticky top-0 z-10 px-4 py-3 flex items-center gap-3 border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={24} /></button>
                <h1 className="text-lg font-bold">帖子详情</h1>
            </div>

            <div className="p-4 space-y-4">
                {/* Post Content */}
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <h2 className="text-xl font-bold mb-3">{post.title}</h2>
                    <p className="text-gray-600 mb-4 whitespace-pre-wrap">{post.description}</p>

                    <div className="flex flex-wrap gap-2 text-sm text-gray-500 mb-4">
                        {post.city && (
                            <span className="flex items-center gap-1 bg-gray-50 px-2.5 py-1 rounded-full">
                                <MapPin size={14} /> {post.city}
                            </span>
                        )}
                        {post.location && (
                            <span className="flex items-center gap-1 bg-gray-50 px-2.5 py-1 rounded-full">
                                📍 {post.location}
                            </span>
                        )}
                        {post.requiredLevel && (
                            <span className="bg-gray-50 px-2.5 py-1 rounded-full">
                                {levelLabels[post.requiredLevel]}
                            </span>
                        )}
                        <span className="bg-gray-50 px-2.5 py-1 rounded-full">
                            <Clock size={14} className="inline mr-1" />
                            {post.createdAt?.slice(0, 16)}
                        </span>
                    </div>

                    {/* Reward */}
                    {post.rewardAmount > 0 && (
                        <div className="bg-orange-50 rounded-xl p-3 mb-3">
                            <span className="text-orange-600 font-bold">💰 酬劳：¥{post.rewardAmount}/次</span>
                        </div>
                    )}

                    {/* Status */}
                    <div className="flex gap-2 text-sm">
                        <span className={`tag ${post.status === 'active' ? 'tag-green' : post.status === 'matched' ? 'tag-orange' : 'tag-gray'}`}>
                            {post.status === 'active' ? '🟢 招募中' : post.status === 'matched' ? '🟡 已匹配' : '⚫ 已结束'}
                        </span>
                        <span className="tag tag-gray">
                            👥 {post.currentParticipants}/{post.maxParticipants}人
                        </span>
                    </div>
                </div>

                {/* Poster Profile */}
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <h3 className="font-bold mb-3 flex items-center gap-2">
                        <User size={18} /> 发布者
                    </h3>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-xl font-bold">
                            {post.nickname?.[0] || '?'}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <span className="font-bold">{post.nickname}</span>
                                {post.idCardVerified ? <Shield size={16} className="text-green-500" /> : null}
                            </div>
                            <p className="text-sm text-gray-400">{post.userCity || ''}</p>
                        </div>
                        <div className="text-right">
                            <div className="flex items-center gap-1 text-yellow-500">
                                <Star size={16} fill="currentColor" />
                                <span className="font-bold">{post.avgRating ? post.avgRating.toFixed(1) : '新用户'}</span>
                            </div>
                            <span className="text-xs text-gray-400">{post.reviewCount || 0}条评价</span>
                        </div>
                    </div>
                    {post.userBio && <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-xl">{post.userBio}</p>}
                </div>

                {/* Skills */}
                {skills.length > 0 && (
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                        <h3 className="font-bold mb-3 flex items-center gap-2">
                            <Award size={18} /> 技能标签
                        </h3>
                        {skills.map((skill) => (
                            <div key={skill.id} className="mb-2 last:mb-0">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-medium">🏸 {levelLabels[skill.level]}</span>
                                    {skill.isVerified ? <span className="tag tag-green text-xs">✓ 已认证</span> : null}
                                </div>
                                {skill.strengths && (
                                    <div className="flex flex-wrap gap-1">
                                        {skill.strengths.split(',').map((s) => (
                                            <span key={s} className="tag tag-blue text-xs">{s}</span>
                                        ))}
                                    </div>
                                )}
                                {skill.playStyle && <span className="tag tag-purple text-xs mt-1">{skill.playStyle}</span>}
                            </div>
                        ))}
                    </div>
                )}

                {/* Already Matched Users */}
                {matched.length > 0 && (
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                        <h3 className="font-bold mb-3">已匹配 ({matched.length})</h3>
                        <div className="flex gap-3">
                            {matched.map((m: any) => (
                                <div key={m.id} className="flex items-center gap-2 bg-gray-50 rounded-full px-3 py-1.5">
                                    <div className="w-6 h-6 rounded-full bg-green-400 flex items-center justify-center text-white text-xs font-bold">
                                        {m.nickname?.[0]}
                                    </div>
                                    <span className="text-sm">{m.nickname}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Apply Button */}
                {!isOwnPost && post.status === 'active' && (
                    <div className="fixed bottom-16 left-0 right-0 px-4">
                        {!showApply ? (
                            <button
                                onClick={() => setShowApply(true)}
                                className="w-full py-3.5 bg-green-500 text-white rounded-2xl font-bold text-lg shadow-lg active:scale-[0.98] transition-all"
                            >
                                <MessageCircle size={20} className="inline mr-2" />
                                申请匹配
                            </button>
                        ) : (
                            <div className="bg-white rounded-2xl p-4 shadow-2xl border border-gray-100">
                                <textarea
                                    value={applyMessage}
                                    onChange={(e) => setApplyMessage(e.target.value)}
                                    placeholder="发一段自我介绍吧..."
                                    rows={2}
                                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm resize-none mb-3 focus:border-green-500 outline-none"
                                    autoFocus
                                />
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setShowApply(false)}
                                        className="flex-1 py-2.5 bg-gray-100 rounded-xl font-medium text-gray-600"
                                    >
                                        取消
                                    </button>
                                    <button
                                        onClick={handleApply}
                                        disabled={applying}
                                        className="flex-[2] py-2.5 bg-green-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        <Send size={18} /> {applying ? '发送中...' : '发送申请'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
