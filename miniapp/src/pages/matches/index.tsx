import { useState, useEffect } from 'react';
import { View, Text } from '@tarojs/components';
import api from '../../services/api';
import { MatchRequest } from '../../types';
import './index.scss';

export default function MatchesPage() {
    const [received, setReceived] = useState<MatchRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchData(); }, []);
    const fetchData = async () => {
        try { const r: any = await api.get('/matches/received'); setReceived(r.requests || []); }
        catch { }
        finally { setLoading(false); }
    };

    const respond = async (id: string, status: string) => {
        await api.put(`/matches/${id}/respond`, { status });
        Taro.showToast({ title: status === 'accepted' ? '已接受' : '已拒绝', icon: 'success' });
        fetchData();
    };

    return (
        <View className="page">
            {loading ? <View className="center"><Text>加载中...</Text></View>
                : received.length === 0 ? <View className="center"><Text className="gray">暂无匹配消息</Text></View>
                    : received.map(r => (
                        <View key={r.id} className="card">
                            <View className="card-head">
                                <View className="avatar"><Text>{r.nickname?.[0] || '?'}</Text></View>
                                <Text className="name">{r.nickname}</Text>
                                <Text className={`status ${r.status}`}>{r.status === 'pending' ? '待确认' : r.status === 'accepted' ? '已匹配' : '已拒绝'}</Text>
                            </View>
                            {r.postTitle && <Text className="post-title">📌 {r.postTitle}</Text>}
                            {r.message && <Text className="msg">💬 {r.message}</Text>}
                            {r.status === 'pending' && <View className="actions">
                                <View className="btn-accept" onClick={() => respond(r.id, 'accepted')}><Text>接受</Text></View>
                                <View className="btn-reject" onClick={() => respond(r.id, 'rejected')}><Text>拒绝</Text></View>
                            </View>}
                        </View>
                    ))}
        </View>
    );
}
