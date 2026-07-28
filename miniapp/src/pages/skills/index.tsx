import { View, Text } from '@tarojs/components';
import './index.scss';

const levels = ['🌱入门', '⭐业余', '🌟🌟中级', '🌟🌟🌟高级', '🏆专业', '👨‍🏫教练'];
const strengths = ['💥杀球', '🏹高远球', '🎯吊球', '🕸️网前', '🛡️防守', '👟跑动', '💪体能', '🧠战术'];

export default function SkillsPage() {
    return (
        <View className="page">
            <View className="card">
                <Text className="title">🏸 羽毛球</Text>
                <Text className="level">⭐⭐ 业余</Text>
                <View className="tags">
                    {strengths.slice(0, 4).map(s => <Text key={s} className="tag">{s}</Text>)}
                </View>
                <View className="styles-row">
                    <Text className="style-tag">🔥进攻型</Text>
                    <Text className="style-tag">👥双打</Text>
                </View>
            </View>
            <View className="card">
                <Text className="title">🏓 乒乓球</Text>
                <Text className="level">⭐ 业余</Text>
                <View className="tags">
                    {['🔥正手弧圈', '🎯发球', '🛡️接发球'].map(s => <Text key={s} className="tag">{s}</Text>)}
                </View>
            </View>
            <View className="add-btn"><Text>+ 添加技能标签</Text></View>
        </View>
    );
}
