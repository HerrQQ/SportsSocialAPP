import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../hooks/api';
import { ArrowLeft, Send, ChevronDown, Plus, X } from 'lucide-react';

interface MetaData {
    sportTypes: any[];
    levels: any[];
    badmintonStrengths: any[];
    tableTennisStrengths: any[];
    playStyles: any[];
    singlesDoubles: any[];
    rewardTypes: any[];
    postTypes: any[];
    genderPreferences: any[];
}

export default function CreatePostPage() {
    const navigate = useNavigate();
    const [metadata, setMetadata] = useState<MetaData | null>(null);
    const [loading, setLoading] = useState(false);

    // Form state
    const [postType, setPostType] = useState('find_partner');
    const [sportType, setSportType] = useState('badminton');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [requiredLevel, setRequiredLevel] = useState('');
    const [genderPreference, setGenderPreference] = useState('any');
    const [rewardType, setRewardType] = useState('free');
    const [rewardAmount, setRewardAmount] = useState('');
    const [city, setCity] = useState('');
    const [location, setLocation] = useState('');
    const [maxParticipants, setMaxParticipants] = useState(2);

    // Template skill selections
    const [selectedStrengths, setSelectedStrengths] = useState<string[]>([]);
    const [playStyle, setPlayStyle] = useState('');
    const [singlesDoubles, setSinglesDoubles] = useState('');

    useEffect(() => {
        api.get('/skills/metadata').then((res: any) => setMetadata(res));
    }, []);

    const toggleStrength = (value: string) => {
        setSelectedStrengths((prev) =>
            prev.includes(value) ? prev.filter((s) => s !== value) : [...prev, value]
        );
    };

    const currentStrengths = sportType === 'table_tennis'
        ? metadata?.tableTennisStrengths || []
        : metadata?.badmintonStrengths || [];

    const handleSubmit = async () => {
        if (!title.trim() || !description.trim()) {
            alert('请填写标题和描述');
            return;
        }

        setLoading(true);
        try {
            await api.post('/posts', {
                type: postType,
                sportType,
                title,
                description,
                requiredLevel: requiredLevel || null,
                genderPreference,
                rewardType,
                rewardAmount: rewardAmount ? parseFloat(rewardAmount) : 0,
                city: city || null,
                location: location || null,
                maxParticipants,
                templateData: JSON.stringify({
                    strengths: selectedStrengths,
                    playStyle,
                    singlesDoubles,
                }),
            });
            navigate('/');
        } catch (err: any) {
            alert(err?.error || '发布失败');
        } finally {
            setLoading(false);
        }
    };

    if (!metadata) {
        return <div className="flex items-center justify-center min-h-screen text-gray-400">加载中...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white sticky top-0 z-10 px-4 py-3 flex items-center gap-3 border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={24} /></button>
                <h1 className="text-lg font-bold flex-1">发布需求</h1>
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex items-center gap-1 px-4 py-1.5 bg-green-500 text-white rounded-full text-sm font-medium disabled:opacity-50"
                >
                    <Send size={16} /> {loading ? '发布中...' : '发布'}
                </button>
            </div>

            <div className="p-4 space-y-4">
                {/* 1. Post Type */}
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <label className="text-sm font-bold text-gray-600 mb-2 block">需求类型</label>
                    <div className="grid grid-cols-3 gap-2">
                        {metadata.postTypes.slice(0, 6).map((t) => (
                            <button
                                key={t.value}
                                onClick={() => { setPostType(t.value); if (t.value === 'dining' || t.value === 'travel') setSportType(''); }}
                                className={`p-2.5 rounded-xl text-center text-sm transition-all
                  ${postType === t.value ? 'bg-green-500 text-white font-bold shadow-md' : 'bg-gray-50 text-gray-600'}`}
                            >
                                <span className="block text-lg mb-0.5">{t.icon}</span>
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 2. Sport Type (only for sports-related) */}
                {!['dining', 'travel'].includes(postType) && (
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                        <label className="text-sm font-bold text-gray-600 mb-2 block">运动类型</label>
                        <div className="flex flex-wrap gap-2">
                            {metadata.sportTypes.map((s) => (
                                <button
                                    key={s.value}
                                    onClick={() => setSportType(s.value)}
                                    className={`px-3 py-1.5 rounded-full text-sm transition-all
                    ${sportType === s.value ? 'bg-orange-500 text-white font-bold' : 'bg-gray-50 text-gray-600'}`}
                                >
                                    {s.icon} {s.label.replace(s.icon + ' ', '')}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* 3. Skill Template: Strengths */}
                {['find_partner', 'find_opponent', 'find_coach', 'find_student'].includes(postType) && currentStrengths.length > 0 && (
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                        <label className="text-sm font-bold text-gray-600 mb-2 block">
                            🏷️ 技能标签 <span className="text-gray-400 font-normal">(可多选)</span>
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {currentStrengths.map((s: any) => (
                                <button
                                    key={s.value}
                                    onClick={() => toggleStrength(s.value)}
                                    className={`px-3 py-1.5 rounded-full text-sm transition-all
                    ${selectedStrengths.includes(s.value)
                                            ? 'bg-green-500 text-white font-bold'
                                            : 'bg-gray-50 text-gray-600'}`}
                                >
                                    {s.icon} {s.label.replace(s.icon + ' ', '')}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* 4. Play Style */}
                {['find_partner', 'find_opponent', 'find_coach', 'find_student'].includes(postType) && (
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                        <label className="text-sm font-bold text-gray-600 mb-2 block">打球风格</label>
                        <div className="flex flex-wrap gap-2">
                            {metadata.playStyles.map((s: any) => (
                                <button
                                    key={s.value}
                                    onClick={() => setPlayStyle(playStyle === s.value ? '' : s.value)}
                                    className={`px-3 py-1.5 rounded-full text-sm transition-all
                    ${playStyle === s.value ? 'bg-purple-500 text-white font-bold' : 'bg-gray-50 text-gray-600'}`}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* 5. Singles/Doubles */}
                {['find_partner', 'find_opponent'].includes(postType) && (
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                        <label className="text-sm font-bold text-gray-600 mb-2 block">单打/双打</label>
                        <div className="flex flex-wrap gap-2">
                            {metadata.singlesDoubles.map((s: any) => (
                                <button
                                    key={s.value}
                                    onClick={() => setSinglesDoubles(singlesDoubles === s.value ? '' : s.value)}
                                    className={`px-3 py-1.5 rounded-full text-sm transition-all
                    ${singlesDoubles === s.value ? 'bg-blue-500 text-white font-bold' : 'bg-gray-50 text-gray-600'}`}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* 6. Required Level */}
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <label className="text-sm font-bold text-gray-600 mb-2 block">期望对方等级</label>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setRequiredLevel('')}
                            className={`px-3 py-1.5 rounded-full text-sm ${!requiredLevel ? 'bg-green-500 text-white font-bold' : 'bg-gray-50'}`}
                        >
                            不限
                        </button>
                        {metadata.levels.map((l) => (
                            <button
                                key={l.value}
                                onClick={() => setRequiredLevel(l.value)}
                                className={`px-3 py-1.5 rounded-full text-sm transition-all
                  ${requiredLevel === l.value ? 'bg-green-500 text-white font-bold' : 'bg-gray-50 text-gray-600'}`}
                            >
                                {l.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 7. Reward */}
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <label className="text-sm font-bold text-gray-600 mb-2 block">酬劳方式</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                        {metadata.rewardTypes.map((r) => (
                            <button
                                key={r.value}
                                onClick={() => setRewardType(r.value)}
                                className={`px-3 py-1.5 rounded-full text-sm transition-all
                  ${rewardType === r.value ? 'bg-orange-500 text-white font-bold' : 'bg-gray-50 text-gray-600'}`}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>
                    {rewardType === 'paid' && (
                        <div className="flex items-center gap-2">
                            <span className="text-gray-500">¥</span>
                            <input
                                type="number"
                                value={rewardAmount}
                                onChange={(e) => setRewardAmount(e.target.value)}
                                placeholder="酬劳金额"
                                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:border-orange-500 outline-none"
                            />
                            <span className="text-gray-400 text-sm">元/次</span>
                        </div>
                    )}
                </div>

                {/* 8. Gender Preference */}
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <label className="text-sm font-bold text-gray-600 mb-2 block">性别要求</label>
                    <div className="flex gap-2">
                        {metadata.genderPreferences.map((g) => (
                            <button
                                key={g.value}
                                onClick={() => setGenderPreference(g.value)}
                                className={`px-3 py-1.5 rounded-full text-sm transition-all
                  ${genderPreference === g.value ? 'bg-green-500 text-white font-bold' : 'bg-gray-50 text-gray-600'}`}
                            >
                                {g.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 9. Title & Description */}
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <label className="text-sm font-bold text-gray-600 mb-2 block">标题</label>
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={`例：找${sportType === 'badminton' ? '羽毛球' : ''}搭子，周末一起打球`}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-green-500 outline-none"
                    />

                    <label className="text-sm font-bold text-gray-600 mb-2 block mt-4">详细描述</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="描述你的需求：时间、地点、具体要求等..."
                        rows={4}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-green-500 outline-none resize-none"
                    />
                </div>

                {/* 10. Location */}
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <label className="text-sm font-bold text-gray-600 mb-2 block">城市 & 场地</label>
                    <div className="flex gap-2">
                        <input
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="城市"
                            className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:border-green-500 outline-none"
                        />
                        <input
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="具体场地"
                            className="flex-[2] px-3 py-2 rounded-lg border border-gray-200 focus:border-green-500 outline-none"
                        />
                    </div>
                </div>

                {/* 11. Max Participants */}
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <label className="text-sm font-bold text-gray-600 mb-2 block">参与人数</label>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setMaxParticipants(Math.max(2, maxParticipants - 1))}
                            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold"
                        >-</button>
                        <span className="text-lg font-bold w-8 text-center">{maxParticipants}</span>
                        <button
                            onClick={() => setMaxParticipants(Math.min(20, maxParticipants + 1))}
                            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold"
                        >+</button>
                        <span className="text-sm text-gray-400 ml-2">人（包含自己）</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
