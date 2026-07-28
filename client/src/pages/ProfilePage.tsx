import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../hooks/api';
import {
    Settings, Award, Wallet, CreditCard, Star, Shield, LogOut, ChevronRight,
    Edit3, MapPin, Calendar, User, MessageCircle
} from 'lucide-react';

export default function ProfilePage() {
    const { user, logout, updateProfile } = useAuthStore();
    const navigate = useNavigate();
    const [editing, setEditing] = useState(false);
    const [editData, setEditData] = useState({
        nickname: user?.nickname || '',
        gender: user?.gender || '',
        city: user?.city || '',
        bio: user?.bio || '',
    });

    const handleSaveProfile = async () => {
        await updateProfile(editData as any);
        setEditing(false);
    };

    const handleLogout = () => {
        if (confirm('确定退出登录？')) {
            logout();
            navigate('/login');
        }
    };

    if (!user) return null;

    return (
        <div className="pb-20">
            {/* Profile Header */}
            <div className="gradient-primary text-white px-4 pt-12 pb-8 rounded-b-3xl">
                <div className="flex items-center gap-4 mb-3">
                    <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold border-2 border-white/30">
                        {user.nickname?.[0] || '?'}
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-bold">{user.nickname}</h2>
                            {user.idCardVerified && <Shield size={18} className="text-white" />}
                            {user.membershipType !== 'free' && (
                                <span className="bg-yellow-400 text-yellow-800 text-xs px-2 py-0.5 rounded-full font-bold">
                                    {user.membershipType === 'vip_monthly' ? 'VIP' : user.membershipType === 'vip_yearly' ? '年VIP' : '终身VIP'}
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-green-100 mt-1">
                            {user.city && <span className="flex items-center gap-1"><MapPin size={14} />{user.city}</span>}
                            {user.gender && <span>{user.gender === 'male' ? '♂ 男' : user.gender === 'female' ? '♀ 女' : ''}</span>}
                        </div>
                    </div>
                    <button onClick={() => { setEditing(!editing); setEditData({ nickname: user.nickname || '', gender: user.gender || '', city: user.city || '', bio: user.bio || '' }); }}>
                        <Edit3 size={20} />
                    </button>
                </div>
                {user.bio && !editing && <p className="text-sm text-green-100">{user.bio}</p>}
            </div>

            {/* Edit Profile */}
            {editing && (
                <div className="mx-4 -mt-4 bg-white rounded-2xl p-4 shadow-lg space-y-3">
                    <input
                        value={editData.nickname}
                        onChange={(e) => setEditData({ ...editData, nickname: e.target.value })}
                        placeholder="昵称"
                        className="w-full px-3 py-2 rounded-lg border border-gray-200"
                    />
                    <select
                        value={editData.gender}
                        onChange={(e) => setEditData({ ...editData, gender: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200"
                    >
                        <option value="">选择性别</option>
                        <option value="male">男</option>
                        <option value="female">女</option>
                        <option value="other">其他</option>
                    </select>
                    <input
                        value={editData.city}
                        onChange={(e) => setEditData({ ...editData, city: e.target.value })}
                        placeholder="所在城市"
                        className="w-full px-3 py-2 rounded-lg border border-gray-200"
                    />
                    <textarea
                        value={editData.bio}
                        onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                        placeholder="个人简介"
                        rows={2}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 resize-none"
                    />
                    <div className="flex gap-2">
                        <button onClick={() => setEditing(false)} className="flex-1 py-2 bg-gray-100 rounded-lg text-sm">取消</button>
                        <button onClick={handleSaveProfile} className="flex-1 py-2 bg-green-500 text-white rounded-lg text-sm font-bold">保存</button>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div className="mx-4 mt-4 bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex justify-around text-center">
                    <div>
                        <div className="text-xl font-bold text-green-600">0</div>
                        <div className="text-xs text-gray-400">发帖</div>
                    </div>
                    <div>
                        <div className="text-xl font-bold text-blue-600">0</div>
                        <div className="text-xs text-gray-400">匹配</div>
                    </div>
                    <div>
                        <div className="text-xl font-bold text-yellow-500">
                            <Star size={16} className="inline" fill="currentColor" /> --
                        </div>
                        <div className="text-xs text-gray-400">评分</div>
                    </div>
                    <div>
                        <div className="text-xl font-bold text-orange-600">¥{(user.balance ?? 0).toFixed(0)}</div>
                        <div className="text-xs text-gray-400">余额</div>
                    </div>
                </div>
            </div>

            {/* Menu */}
            <div className="mx-4 mt-4 space-y-2">
                {[
                    { icon: Award, label: '技能标签', desc: '管理你的运动技能', path: '/skills', color: 'text-purple-500' },
                    { icon: Wallet, label: '我的钱包', desc: `余额 ¥${(user.balance ?? 0).toFixed(2)}`, path: '/wallet', color: 'text-orange-500' },
                    { icon: CreditCard, label: '会员中心', desc: user.membershipType === 'free' ? '升级VIP享更多权益' : '管理会员', path: '/wallet', color: 'text-yellow-500' },
                    { icon: MessageCircle, label: '我的帖子', desc: '查看发布记录', path: '/', color: 'text-blue-500' },
                    { icon: Shield, label: '实名认证', desc: user.idCardVerified ? '已认证' : '未认证，点击认证', path: '/skills', color: user.idCardVerified ? 'text-green-500' : 'text-red-400' },
                ].map((item, i) => (
                    <button
                        key={i}
                        onClick={() => navigate(item.path)}
                        className="w-full bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm card-hover"
                    >
                        <item.icon size={22} className={item.color} />
                        <div className="flex-1 text-left">
                            <div className="font-medium">{item.label}</div>
                            <div className="text-xs text-gray-400">{item.desc}</div>
                        </div>
                        <ChevronRight size={18} className="text-gray-300" />
                    </button>
                ))}
            </div>

            {/* Logout */}
            <div className="mx-4 mt-6 mb-4">
                <button
                    onClick={handleLogout}
                    className="w-full py-3 bg-white rounded-2xl text-red-500 font-medium shadow-sm flex items-center justify-center gap-2"
                >
                    <LogOut size={18} /> 退出登录
                </button>
            </div>
        </div>
    );
}
