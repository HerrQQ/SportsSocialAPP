import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { MessageCircle, Shield, Users } from 'lucide-react';

export default function LoginPage() {
    const [phone, setPhone] = useState('');
    const [code, setCode] = useState('');
    const [nickname, setNickname] = useState('');
    const [step, setStep] = useState<'phone' | 'code'>('phone');
    const [error, setError] = useState('');
    const { login, loading } = useAuthStore();
    const navigate = useNavigate();

    const handleSendCode = () => {
        if (!/^1[3-9]\d{9}$/.test(phone)) {
            setError('请输入正确的手机号');
            return;
        }
        setError('');
        setStep('code');
    };

    const handleLogin = async () => {
        setError('');
        try {
            await login(phone, code || '123456', nickname || undefined);
            navigate('/');
        } catch (err: any) {
            setError(err?.error || '登录失败');
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col">
            {/* Header */}
            <div className="gradient-primary text-white px-6 pt-16 pb-12 rounded-b-[40px]">
                <h1 className="text-4xl font-bold mb-2">球友+</h1>
                <p className="text-green-100 text-lg">找到你的运动搭子 🏸</p>
            </div>

            {/* Features */}
            <div className="flex justify-around -mt-6 px-4 mb-8">
                {[
                    { icon: Users, label: '找搭子', desc: '精准匹配' },
                    { icon: MessageCircle, label: '即时聊', desc: '高效沟通' },
                    { icon: Shield, label: '认证', desc: '安全可靠' },
                ].map((f, i) => (
                    <div key={i} className="bg-white rounded-2xl shadow-lg px-4 py-3 text-center flex flex-col items-center w-24">
                        <f.icon size={28} className="text-green-500 mb-1" />
                        <span className="text-sm font-bold">{f.label}</span>
                        <span className="text-xs text-gray-400">{f.desc}</span>
                    </div>
                ))}
            </div>

            {/* Login Form */}
            <div className="flex-1 px-6">
                <h2 className="text-xl font-bold mb-6">登录 / 注册</h2>

                {step === 'phone' ? (
                    <>
                        <label className="block text-sm font-medium text-gray-600 mb-2">手机号</label>
                        <input
                            type="tel"
                            maxLength={11}
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                            placeholder="请输入手机号"
                            className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-lg focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all"
                        />
                        <input
                            type="text"
                            value={nickname}
                            onChange={(e) => setNickname(e.target.value)}
                            placeholder="昵称（选填）"
                            className="w-full px-4 py-3.5 rounded-xl border border-gray-200 mt-3 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all"
                        />
                        <button
                            onClick={handleSendCode}
                            disabled={!phone}
                            className="w-full mt-6 py-3.5 rounded-xl bg-green-500 text-white font-bold text-lg disabled:opacity-40 active:scale-[0.98] transition-all"
                        >
                            获取验证码
                        </button>
                    </>
                ) : (
                    <>
                        <p className="text-sm text-gray-500 mb-3">验证码已发送至 {phone}</p>
                        <input
                            type="text"
                            maxLength={6}
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                            placeholder="请输入验证码（测试用123456）"
                            className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-lg text-center tracking-widest focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none"
                        />
                        <button
                            onClick={handleLogin}
                            disabled={loading}
                            className="w-full mt-6 py-3.5 rounded-xl bg-green-500 text-white font-bold text-lg disabled:opacity-40 active:scale-[0.98] transition-all"
                        >
                            {loading ? '登录中...' : '登录'}
                        </button>
                        <button
                            onClick={() => setStep('phone')}
                            className="w-full mt-3 py-2 text-sm text-gray-400"
                        >
                            换个手机号
                        </button>
                    </>
                )}

                {error && <p className="mt-3 text-red-500 text-sm text-center">{error}</p>}

                <p className="mt-8 text-xs text-gray-400 text-center">
                    登录即表示同意《用户协议》和《隐私政策》
                </p>
            </div>
        </div>
    );
}
