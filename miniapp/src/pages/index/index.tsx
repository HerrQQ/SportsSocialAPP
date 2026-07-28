import { useState, useEffect } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import api from '../../services/api';
import { Post } from '../../types';
import './index.scss';

const typeLabels: Record<string, string> = {
    find_partner: '🤝找搭子', find_opponent: '⚔️找对手', find_coach: '👨‍🏫找教练',
    find_student: '🎓招学员', dining: '🍽️约饭', travel: '✈️旅游',
};
const sportEmojis: Record<string, string> = {
    badminton: '🏸', table_tennis: '🏓', tennis: '🎾', basketball: '🏀', soccer: '⚽',
};

export default function IndexPage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchPosts(); }, []);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            const res: any = await api.get('/posts');
            setPosts(res.posts || []);
        } catch { Taro.showToast({ title: '加载失败', icon: 'none' }); }
        finally { setLoading(false); }
    };

    return (
        <View className="page">
            <ScrollView scrollY className="list" refresherEnabled onRefresherRefresh={fetchPosts}>
                {loading ? (
                    <View className="center"><Text>加载中...</Text></View>
                ) : posts.length === 0 ? (
                    <View className="center">
                        <Text className="empty-icon">🏸</Text>
                        <Text className="gray">暂无帖子</Text>
                        <View className="btn" onClick={() => Taro.navigateTo({ url: '/pages/create/index' })}>
                            <Text>发布第一个帖子</Text>
                        </View>
                    </View>
                ) : posts.map(post => (
                    <View key={post.id} className="card"
                        onClick={() => Taro.navigateTo({ url: `/pages/detail/index?id=${post.id}` })}>
                        <View className="card-top">
                            <Text className="tag tag-blue">{typeLabels[post.type] || '其他'}</Text>
                            {post.rewardAmount > 0 && <Text className="tag tag-orange">💰¥{post.rewardAmount}</Text>}
                        </View>
                        <Text className="title">{post.sportType ? sportEmojis[post.sportType] || '' : ''} {post.title}</Text>
                        <Text className="desc">{post.description?.slice(0, 60)}</Text>
                        <View className="card-bottom">
                            {post.city && <Text className="meta">📍{post.city}</Text>}
                            <Text className="meta">👀{post.viewCount}</Text>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}
