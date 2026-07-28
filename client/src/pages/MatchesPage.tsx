import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../hooks/api';
import { MatchRequest } from '../types';
import { MessageCircle, Inbox, Send, Check, X, Clock, User } from 'lucide-react';

export default function MatchesPage() {
    const navigate = useNavigate();
    const [tab, setTab] = useState<'received' | 'sent'>('received');
    const [received, setReceived] = useState<MatchRequest[]>([]);
    const [sent, setSent] = useState<MatchRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMatches();
    }, []);

    const fetchMatches = async () => {
        setLoading(true);
        try {
            const [recRes, sentRes]: any[] = await Promise.all([
                api.get('/matches/received'),
                api.get('/matches/sent'),
            ]);
            setReceived(recRes.requests || []);
            setSent(sentRes.requests || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleRespond = async (id: string, status: 'accepted' | 'rejected') => {
        try {
            await api.put(`/matches/${id}/respond`, { status });
            fetchMatches();
        } catch (err: any) {
            alert(err?.error || '操作失败');
        }
    };

    const statusBadge = (status: string) => {
        const map: Record<string, { color: string; label: string; icon: any }> = {
            pending: { color: 'tag-orange', label: '待确认', icon: Clock },
            accepted: { color: 'tag-green', label: '已匹配', icon: Check },
            rejected: { color: 'tag-gray', label: '已拒绝', icon: X },
            cancelled: { color: 'tag-gray', label: '已取消', icon: X },
        };
        const s = map[status] || map.pending;
        const Icon = s.icon;
        return <span className={`tag ${s.color}`}><Icon size={12} className="mr-1" />{s.label}</span>;
    };

    const requests = tab === 'received' ? received : sent;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white px-4 pt-12 pb-3 border-b border-gray-100">
                <h1 className="text-xl font-bold mb-3">匹配消息</h1>
                <div className="flex bg-gray-100 rounded-full p-1">
                    <button
                        onClick={() => setTab('received')}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-sm font-medium transition-all
              ${tab === 'received' ? 'bg-white shadow text-green-600' : 'text-gray-500'}`}
                    >
                        <Inbox size={16} /> 收到的申请 {received.filter(r => r.status === 'pending').length > 0 &&
                            <span className="bg-red-500 text-white text-xs px-1.5 rounded-full">{received.filter(r => r.status === 'pending').length}</span>
                        }
                    </button>
                    <button
                        onClick={() => setTab('sent')}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-sm font-medium transition-all
              ${tab === 'sent' ? 'bg-white shadow text-green-600' : 'text-gray-500'}`}
                    >
                        <Send size={16} /> 我发起的
                    </button>
                </div>
            </div>

            {/* List */}
            <div className="p-4 space-y-3">
                {loading ? (
                    <div className="text-center py-20 text-gray-400">加载中...</div>
                ) : requests.length === 0 ? (
                    <div className="text-center py-20">
                        <MessageCircle size={48} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-400">暂无匹配消息</p>
                        <button
                            onClick={() => navigate('/')}
                            className="mt-4 px-6 py-2.5 bg-green-500 text-white rounded-full font-medium"
                        >
                            去首页看看
                        </button>
                    </div>
                ) : (
                    requests.map((req) => (
                        <div key={req.id} className="bg-white rounded-2xl p-4 shadow-sm">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold">
                                        {(tab === 'received' ? req.nickname : req.nickname)?.[0] || '?'}
                                    </div>
                                    <div>
                                        <div className="font-medium text-sm">{tab === 'received' ? req.nickname : req.nickname}</div>
                                        <div className="text-xs text-gray-400">{req.city || ''}</div>
                                    </div>
                                </div>
                                {statusBadge(req.status)}
                            </div>

                            <div
                                className="bg-gray-50 rounded-xl p-3 mb-2 cursor-pointer"
                                onClick={() => req.postId && navigate(`/post/${req.postId}`)}
                            >
                                <div className="text-xs text-gray-400 mb-1">相关帖子</div>
                                <div className="font-medium text-sm">{req.postTitle}</div>
                            </div>

                            {req.message && (
                                <p className="text-sm text-gray-500 bg-blue-50 rounded-lg p-2.5">
                                    💬 {req.message}
                                </p>
                            )}

                            {/* Action Buttons (for received pending) */}
                            {tab === 'received' && req.status === 'pending' && (
                                <div className="flex gap-2 mt-3">
                                    <button
                                        onClick={() => handleRespond(req.id, 'accepted')}
                                        className="flex-1 py-2 bg-green-500 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-1"
                                    >
                                        <Check size={16} /> 接受
                                    </button>
                                    <button
                                        onClick={() => handleRespond(req.id, 'rejected')}
                                        className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium flex items-center justify-center gap-1"
                                    >
                                        <X size={16} /> 拒绝
                                    </button>
                                </div>
                            )}

                            <div className="text-xs text-gray-400 mt-2">{req.createdAt?.slice(0, 16)}</div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
