import { useState } from 'react';
import { View, Text, Input, Textarea, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import api from '../../services/api';
import './index.scss';

export default function CreatePage() {
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [sport, setSport] = useState('badminton');
    const [postType, setPostType] = useState('find_partner');
    const [rewardType, setRewardType] = useState('free');
    const [city, setCity] = useState('');
    const [loading, setLoading] = useState(false);

    const sports = [
        { v: 'badminton', l: '🏸羽毛球' }, { v: 'table_tennis', l: '🏓乒乓球' },
        { v: 'tennis', l: '🎾网球' }, { v: 'basketball', l: '🏀篮球' },
    ];
    const types = [
        { v: 'find_partner', l: '🤝找搭子' }, { v: 'find_opponent', l: '⚔️找对手' },
        { v: 'find_coach', l: '👨‍🏫找教练' }, { v: 'dining', l: '🍽️约饭' }, { v: 'travel', l: '✈️旅游' },
    ];
    const rewards = [
        { v: 'free', l: '🆓免费' }, { v: 'aa', l: '🤝AA' }, { v: 'paid', l: '💰有偿' },
    ];

    const submit = async () => {
        if (!title.trim()) { Taro.showToast({ title: '请输入标题', icon: 'none' }); return; }
        setLoading(true);
        try {
            await api.post('/posts', { type: postType, sportType: sport, title, description: desc, rewardType, city });
            Taro.showToast({ title: '发布成功', icon: 'success' });
            setTimeout(() => Taro.switchTab({ url: '/pages/index/index' }), 1000);
        } catch (err: any) {
            Taro.showToast({ title: err?.error || '发布失败', icon: 'none' });
        } finally { setLoading(false); }
    };

    return (
        <View className="page">
            <View className="section"><Text className="label">需求类型</Text>
                <View className="tags">{types.map(t => (
                    <View key={t.v} className={`tag ${postType === t.v ? 'active' : ''}`} onClick={() => setPostType(t.v)}><Text>{t.l}</Text></View>
                ))}</View>
            </View>
            <View className="section"><Text className="label">运动类型</Text>
                <View className="tags">{sports.map(s => (
                    <View key={s.v} className={`tag ${sport === s.v ? 'active' : ''}`} onClick={() => setSport(s.v)}><Text>{s.l}</Text></View>
                ))}</View>
            </View>
            <View className="section"><Text className="label">酬劳方式</Text>
                <View className="tags">{rewards.map(r => (
                    <View key={r.v} className={`tag ${rewardType === r.v ? 'active' : ''}`} onClick={() => setRewardType(r.v)}><Text>{r.l}</Text></View>
                ))}</View>
            </View>
            <View className="section"><Text className="label">标题</Text>
                <Input className="input" value={title} onInput={e => setTitle(e.detail.value)} placeholder="找羽毛球搭子，周末一起打球" />
            </View>
            <View className="section"><Text className="label">描述</Text>
                <Textarea className="textarea" value={desc} onInput={e => setDesc(e.detail.value)} placeholder="详细描述你的需求..." />
            </View>
            <View className="section"><Text className="label">城市</Text>
                <Input className="input" value={city} onInput={e => setCity(e.detail.value)} placeholder="如：北京" />
            </View>
            <Button className="submit-btn" onClick={submit} loading={loading} disabled={loading}>
                {loading ? '发布中...' : '立即发布'}
            </Button>
        </View>
    );
}
