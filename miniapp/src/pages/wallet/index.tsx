import { View, Text } from '@tarojs/components';
import './index.scss';

export default function WalletPage() {
    const balance = 0;
    return (
        <View className="page">
            <View className="balance-card">
                <Text className="blabel">账户余额</Text>
                <Text className="bnum">¥{balance.toFixed(2)}</Text>
                <View className="charge-btn"><Text>充值</Text></View>
            </View>
            <View className="card">
                <Text className="card-title">👑 VIP会员</Text>
                <View className="plans">
                    <View className="plan"><Text className="pname">月度VIP</Text><Text className="pprice">¥29.9</Text><Text className="pdesc">无限匹配 · 优先展示 · 认证标识</Text></View>
                    <View className="plan"><Text className="pname">年度VIP</Text><Text className="pprice">¥299</Text><Text className="pdesc">月卡全部权益 · 年度徽章</Text></View>
                    <View className="plan"><Text className="pname">终身VIP</Text><Text className="pprice">¥999</Text><Text className="pdesc">永久权益 · 创始会员</Text></View>
                </View>
            </View>
        </View>
    );
}
