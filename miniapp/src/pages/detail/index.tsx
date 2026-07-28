import { useState, useEffect } from 'react';
import { View, Text, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import api from '../../services/api';
import { Post } from '../../types';
import './index.scss';

export default function DetailPage() {
    const [post, setPost] = useState<Post | null>(null);
    const { id } = Taro.getCurrentInstance().router?.params || {};

    useEffect(() => { if (id) api.get(`/posts/${id}`).then((r: any) => setPost(r.post)); }, [id]);

    const apply = async () => {
        try {
            await api.post('/matches', { postId: id, message: '你好，我想一起打球！' });
            Taro.showToast({ title: '申请已发送', icon: 'success' });
        } catch (err: any) { Taro.showToast({ title: err?.error || '失败', icon: 'none' }); }
    };

    if (!post) return <View className="center"><Text>加载中...</Text></View>;

    return (
        <View className="detail-page">
            <View className="card">
                <Text className="title">{post.title}</Text>
                <Text className="desc">{post.description}</Text>
                <View className="metas">
                    {post.city && <Text className="meta">📍{post.city}</Text>}
                    {post.requiredLevel && <Text className="meta">📊需{post.requiredLevel}级</Text>}
                    <Text className="meta">👀{post.viewCount}</Text>
                </View>
            </View>
            <View className="card">
                <Text className="section-title">发布者</Text>
                <View className="user-row">
                    <View className="avatar"><Text>{post.nickname?.[0] || '?'}</Text></View>
                    <View><Text className="nickname">{post.nickname}</Text>
                        <Text className="rating">⭐{post.avgRating?.toFixed(1) || '新用户'}</Text></View>
                </View>
            </View>
            {post.status === 'active' && (
                <View className="bottom-bar">
                    <View className="apply-btn" onClick={apply}><Text>申请匹配</Text></View>
                </View>
            )}
        </View>
    );
}
