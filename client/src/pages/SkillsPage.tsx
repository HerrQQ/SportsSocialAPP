import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../hooks/api';
import { SkillTag } from '../types';
import { ArrowLeft, Plus, Check, Shield, Award } from 'lucide-react';

const sportEmojis: Record<string, string> = {
    badminton: '🏸', table_tennis: '🏓', tennis: '🎾',
    basketball: '🏀', soccer: '⚽', running: '🏃', swimming: '🏊', other: '🎯',
};

const levelLabels: Record<string, string> = {
    beginner: '🌱 入门', amateur: '⭐ 业余', intermediate: '🌟🌟 中级',
    advanced: '🌟🌟🌟 高级', professional: '🏆 专业', coach: '👨‍🏫 教练',
};

export default function SkillsPage() {
    const navigate = useNavigate();
    const [skills, setSkills] = useState<SkillTag[]>([]);
    const [metadata, setMetadata] = useState<any>(null);
    const [showAdd, setShowAdd] = useState(false);
    const [form, setForm] = useState({
        sportType: 'badminton',
        level: 'amateur',
        yearsPlayed: '',
        strengths: [] as string[],
        playStyle: '',
        singlesDoubles: '',
    });

    useEffect(() => {
        Promise.all([
            api.get('/skills/my'),
            api.get('/skills/metadata'),
        ]).then(([skillRes, metaRes]: any[]) => {
            setSkills(skillRes.skills || []);
            setMetadata(metaRes);
        });
    }, []);

    const toggleStrength = (val: string) => {
        setForm((f) => ({
            ...f,
            strengths: f.strengths.includes(val) ? f.strengths.filter((s) => s !== val) : [...f.strengths, val],
        }));
    };

    const handleSave = async () => {
        try {
            await api.post('/skills', form);
            const res: any = await api.get('/skills/my');
            setSkills(res.skills || []);
            setShowAdd(false);
            setForm({ sportType: 'badminton', level: 'amateur', yearsPlayed: '', strengths: [], playStyle: '', singlesDoubles: '' });
        } catch (err: any) {
            alert(err?.error || '保存失败');
        }
    };

    const currentStrengths = form.sportType === 'table_tennis'
        ? metadata?.tableTennisStrengths || []
        : metadata?.badmintonStrengths || [];

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="bg-white sticky top-0 z-10 px-4 py-3 flex items-center gap-3 border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={24} /></button>
                <h1 className="text-lg font-bold flex-1">技能标签</h1>
                <button
                    onClick={() => setShowAdd(!showAdd)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white rounded-full text-sm font-medium"
                >
                    <Plus size={16} /> 添加
                </button>
            </div>

            <div className="p-4 space-y-4">
                {/* Existing Skills */}
                {skills.length === 0 && !showAdd && (
                    <div className="text-center py-16">
                        <Award size={48} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-400">还没有技能标签</p>
                        <p className="text-sm text-gray-300 mt-1">添加技能标签让匹配更精准</p>
                        <button
                            onClick={() => setShowAdd(true)}
                            className="mt-4 px-6 py-2.5 bg-green-500 text-white rounded-full font-medium"
                        >
                            添加技能
                        </button>
                    </div>
                )}

                {skills.map((skill) => (
                    <div key={skill.id} className="bg-white rounded-2xl p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-lg font-bold">
                                {sportEmojis[skill.sportType]} {levelLabels[skill.level]}
                            </span>
                            {skill.isVerified ? (
                                <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
                                    <Shield size={16} /> 已认证
                                </span>
                            ) : (
                                <span className="text-xs text-gray-400">待认证</span>
                            )}
                        </div>
                        {skill.strengths && (
                            <div className="flex flex-wrap gap-1.5 mb-2">
                                {skill.strengths.split(',').map((s) => (
                                    <span key={s} className="tag tag-blue">{s}</span>
                                ))}
                            </div>
                        )}
                        <div className="flex gap-1.5 text-xs">
                            {skill.playStyle && <span className="tag tag-purple">{skill.playStyle}</span>}
                            {skill.singlesDoubles && <span className="tag tag-green">{skill.singlesDoubles}</span>}
                            {skill.yearsPlayed && <span className="tag tag-gray">球龄{skill.yearsPlayed}年</span>}
                        </div>
                    </div>
                ))}

                {/* Add Form */}
                {showAdd && metadata && (
                    <div className="bg-white rounded-2xl p-4 shadow-sm space-y-4">
                        <h3 className="font-bold text-lg">添加技能标签</h3>

                        {/* Sport Type */}
                        <div>
                            <label className="text-sm font-medium text-gray-500 mb-1 block">运动类型</label>
                            <div className="flex flex-wrap gap-2">
                                {metadata.sportTypes.map((s: any) => (
                                    <button
                                        key={s.value}
                                        onClick={() => setForm({ ...form, sportType: s.value, strengths: [] })}
                                        className={`px-3 py-1.5 rounded-full text-sm
                      ${form.sportType === s.value ? 'bg-orange-500 text-white font-bold' : 'bg-gray-50'}`}
                                    >
                                        {s.icon} {s.label.replace(s.icon + ' ', '')}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Level */}
                        <div>
                            <label className="text-sm font-medium text-gray-500 mb-1 block">等级</label>
                            <div className="flex flex-wrap gap-2">
                                {metadata.levels.map((l: any) => (
                                    <button
                                        key={l.value}
                                        onClick={() => setForm({ ...form, level: l.value })}
                                        className={`px-3 py-1.5 rounded-full text-sm
                      ${form.level === l.value ? 'bg-green-500 text-white font-bold' : 'bg-gray-50'}`}
                                    >
                                        {l.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Strengths */}
                        {currentStrengths.length > 0 && (
                            <div>
                                <label className="text-sm font-medium text-gray-500 mb-1 block">擅长技能（可多选）</label>
                                <div className="flex flex-wrap gap-2">
                                    {currentStrengths.map((s: any) => (
                                        <button
                                            key={s.value}
                                            onClick={() => toggleStrength(s.value)}
                                            className={`px-3 py-1.5 rounded-full text-sm
                        ${form.strengths.includes(s.value) ? 'bg-blue-500 text-white font-bold' : 'bg-gray-50'}`}
                                        >
                                            {s.icon} {s.label.replace(s.icon + ' ', '')}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Play Style */}
                        <div>
                            <label className="text-sm font-medium text-gray-500 mb-1 block">打球风格</label>
                            <div className="flex flex-wrap gap-2">
                                {metadata.playStyles.map((s: any) => (
                                    <button
                                        key={s.value}
                                        onClick={() => setForm({ ...form, playStyle: form.playStyle === s.value ? '' : s.value })}
                                        className={`px-3 py-1.5 rounded-full text-sm
                      ${form.playStyle === s.value ? 'bg-purple-500 text-white font-bold' : 'bg-gray-50'}`}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Singles/Doubles */}
                        <div>
                            <label className="text-sm font-medium text-gray-500 mb-1 block">单打/双打</label>
                            <div className="flex flex-wrap gap-2">
                                {metadata.singlesDoubles.map((s: any) => (
                                    <button
                                        key={s.value}
                                        onClick={() => setForm({ ...form, singlesDoubles: form.singlesDoubles === s.value ? '' : s.value })}
                                        className={`px-3 py-1.5 rounded-full text-sm
                      ${form.singlesDoubles === s.value ? 'bg-green-500 text-white font-bold' : 'bg-gray-50'}`}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={handleSave}
                            className="w-full py-3 bg-green-500 text-white rounded-xl font-bold"
                        >
                            保存技能标签
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
