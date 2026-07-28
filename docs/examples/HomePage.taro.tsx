// 微信小程序版 HomePage (Taro 适配)
// 对比: client/src/pages/HomePage.tsx

import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import api from '../../services/api';
import { Post } from '../../types';
import styles from './index.module.scss';

const sportEmojis: Record<string, string> = {
    badminton: '🏸', table_tennis: '🏓', tennis: '🎾',
    basketball: '🏀', soccer: '⚽', running: '🏃', swimming: '🏊',
};

const typeLabels: Record<string, string> = {
    find_partner: '🤝 找搭子',
    find_opponent: '⚔️ 找对手',
    find_coach: '👨‍🏫 找教练',
    find_student: '🎓 招学员',
    dining: '🍽️ 约饭',
    travel: '✈️ 约旅游',
};

export default function HomePage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [activeType, setActiveType] = useState('');
    const [activeSport, setActiveSport] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPosts();
    }, [activeType, activeSport]);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (activeType) params.type = activeType;
            if (activeSport) params.sportType = activeSport;
            const res: any = await api.get('/posts', params);
            setPosts(res.posts || []);
        } catch (err) {
            console.error('加载失败', err);
            Taro.showToast({ title: '加载失败', icon: 'none' });
        } finally {
            setLoading(false);
        }
    };

    const goToDetail = (id: string) => {
        Taro.navigateTo({ url: `/pages/detail/index?id=${id}` });
    };

    const goToCreate = () => {
        Taro.navigateTo({ url: '/pages/create/index' });
    };

    // 下拉刷新
    const onPullDownRefresh = async () => {
        await fetchPosts();
        Taro.stopPullDownRefresh();
    };

    return (
        <View className={styles.page}>
            {/* 顶部筛选 */}
            <View className={styles.filters}>
                <ScrollView scrollX className={styles.filterScroll}>
                    <View className={styles.filterRow}>
                        {['', 'find_partner', 'find_opponent', 'find_coach', 'dining', 'travel']
                            .map(t => (
                                <View
                                    key={t}
                                    className={`${styles.filterTag} ${activeType === t ? styles.active : ''}`}
                                    onClick={() => setActiveType(t)}
                                >
                                    <Text>{t ? typeLabels[t] : '全部'}</Text>
                                </View>
                            ))}
                    </View>
                </ScrollView>

                <ScrollView scrollX className={styles.filterScroll}>
                    <View className={styles.filterRow}>
                        {['', 'badminton', 'table_tennis', 'tennis', 'basketball', 'running']
                            .map(s => (
                                <View
                                    key={s}
                                    className={`${styles.filterTag} ${activeSport === s ? styles.sportActive : ''}`}
                                    onClick={() => setActiveSport(s)}
                                >
                                    <Text>{s ? `${sportEmojis[s]} ${s}` : '全部运动'}</Text>
                                </View>
                            ))}
                    </View>
                </ScrollView>
            </View>

            {/* 帖子列表 */}
            <ScrollView
                scrollY
                className={styles.list}
                onRefresherRefresh={onPullDownRefresh}
                refresherEnabled
                refresherTriggered={loading}
            >
                {posts.length === 0 ? (
                    <View className={styles.empty}>
                        <Text className={styles.emptyIcon}>🏸</Text>
                        <Text className={styles.emptyText}>暂无匹配帖子</Text>
                        <View className={styles.createBtn} onClick={goToCreate}>
                            <Text>发布第一个帖子</Text>
                        </View>
                    </View>
                ) : (
                    posts.map(post => (
                        <View key={post.id} className={styles.card} onClick={() => goToDetail(post.id)}>
                            {/* 头部标签 */}
                            <View className={styles.cardHeader}>
                                <Text className={styles.typeTag}>{typeLabels[post.type]}</Text>
                                {post.rewardAmount > 0 && (
                                    <Text className={styles.rewardTag}>💰 ¥{post.rewardAmount}</Text>
                                )}
                            </View>

                            {/* 标题 */}
                            <Text className={styles.title}>
                                {post.sportType && sportEmojis[post.sportType]} {post.title}
                            </Text>
                            <Text className={styles.desc}>{post.description}</Text>

                            {/* 底部信息 */}
                            <View className={styles.cardFooter}>
                                {post.city && <Text className={styles.meta}>📍 {post.city}</Text>}
                                <Text className={styles.meta}>👀 {post.viewCount}</Text>
                                <Text className={styles.meta}>📅 {post.createdAt?.slice(0, 10)}</Text>
                            </View>

                            {/* 发布者 */}
                            <View className={styles.poster}>
                                <View className={styles.avatar}>
                                    <Text>{post.nickname?.[0] || '?'}</Text>
                                </View>
                                <Text className={styles.nickname}>{post.nickname}</Text>
                                {post.idCardVerified && <Text className={styles.verified}>✓</Text>}
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>
        </View>
    );
}
