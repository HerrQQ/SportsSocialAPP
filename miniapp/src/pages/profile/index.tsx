import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import './index.scss';

export default function ProfilePage() {
    const userStr = Taro.getStorageSync('user');
    const user = userStr ? JSON.parse(userStr) : { nickname: '未登录', balance: 0, membershipType: 'free' };

    const menus = [
        { l: '技能标签', d: '管理运动技能', p: '/pages/skills/index', c: '#8b5cf6' },
        { l: '我的钱包', d: `余额 ¥${(user.balance || 0).toFixed(2)}`, p: '/pages/wallet/index', c: '#f97316' },
        { l: '会员中心', d: user.membershipType === 'free' ? '升级VIP' : '管理会员', p: '/pages/wallet/index', c: '#eab308' },
    ];

    return (
        <View className="page">
            <View className="header">
                <View className="avatar"><Text>{user.nickname?.[0] || '?'}</Text></View>
                <Text className="nickname">{user.nickname}</Text>
                {user.city && <Text className="city">📍{user.city}</Text>}
                <View className="stats">
                    <View className="stat"><Text className="num">0</Text><Text className="lbl">发帖</Text></View>
                    <View className="stat"><Text className="num">0</Text><Text className="lbl">匹配</Text></View>
                    <View className="stat"><Text className="num">¥{(user.balance || 0).toFixed(0)}</Text><Text className="lbl">余额</Text></View>
                </View>
            </View>
            {menus.map(m => (
                <View key={m.l} className="menu-item" onClick={() => Taro.navigateTo({ url: m.p })}>
                    <View className="menu-left"><View className="dot" style={{ background: m.c }} /><Text>{m.l}</Text></View>
                    <Text className="menu-right">{m.d} ›</Text>
                </View>
            ))}
            <View className="logout" onClick={() => { Taro.clearStorageSync(); Taro.reLaunch({ url: '/pages/login/index' }); }}>
                <Text>退出登录</Text>
            </View>
        </View>
    );
}
