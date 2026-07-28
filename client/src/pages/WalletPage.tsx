import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../hooks/api';
import { Transaction } from '../types';
import { ArrowLeft, Wallet, Plus, CreditCard, Crown, TrendingUp, Clock } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function WalletPage() {
    const navigate = useNavigate();
    const { user, fetchUser } = useAuthStore();
    const [balance, setBalance] = useState(0);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [membership, setMembership] = useState<any>(null);
    const [plans, setPlans] = useState<any[]>([]);
    const [showRecharge, setShowRecharge] = useState(false);
    const [rechargeAmount, setRechargeAmount] = useState('');
    const [activeTab, setActiveTab] = useState<'wallet' | 'vip'>('wallet');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [walletRes, memberRes]: any[] = await Promise.all([
                api.get('/payments/wallet'),
                api.get('/payments/membership'),
            ]);
            setBalance(walletRes.balance);
            setTransactions(walletRes.transactions || []);
            setMembership(memberRes.membership);
            setPlans(memberRes.plans || []);
        } catch (err) {
            console.error(err);
        }
    };

    const handleRecharge = async () => {
        const amount = parseFloat(rechargeAmount);
        if (!amount || amount <= 0) { alert('请输入有效金额'); return; }
        try {
            const res: any = await api.post('/payments/recharge', { amount });
            setBalance(res.balance);
            setShowRecharge(false);
            setRechargeAmount('');
            fetchUser();
            loadData();
            alert(res.message);
        } catch (err: any) {
            alert(err?.error || '充值失败');
        }
    };

    const handleBuyMembership = async (planType: string) => {
        if (!confirm(`确认购买该会员计划？`)) return;
        try {
            const res: any = await api.post('/payments/buy-membership', { planType });
            setBalance(res.balance);
            fetchUser();
            loadData();
            alert(res.message);
        } catch (err: any) {
            alert(err?.error || '购买失败');
        }
    };

    const rechargeOptions = [10, 50, 100, 200, 500];

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="bg-white sticky top-0 z-10 px-4 py-3 flex items-center gap-3 border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={24} /></button>
                <h1 className="text-lg font-bold">钱包 & 会员</h1>
            </div>

            {/* Tabs */}
            <div className="bg-white px-4 pb-3 flex gap-2">
                <button
                    onClick={() => setActiveTab('wallet')}
                    className={`flex-1 py-2 rounded-full text-sm font-medium transition-all
            ${activeTab === 'wallet' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                    💰 钱包
                </button>
                <button
                    onClick={() => setActiveTab('vip')}
                    className={`flex-1 py-2 rounded-full text-sm font-medium transition-all
            ${activeTab === 'vip' ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                    👑 会员
                </button>
            </div>

            {activeTab === 'wallet' && (
                <div className="p-4 space-y-4">
                    {/* Balance Card */}
                    <div className="gradient-primary rounded-2xl p-6 text-white shadow-lg">
                        <div className="text-sm opacity-80 mb-1">账户余额</div>
                        <div className="text-4xl font-bold mb-4">¥{balance.toFixed(2)}</div>
                        <button
                            onClick={() => setShowRecharge(true)}
                            className="bg-white text-green-600 px-6 py-2 rounded-full font-bold text-sm flex items-center gap-1.5 inline-flex"
                        >
                            <Plus size={16} /> 充值
                        </button>
                    </div>

                    {/* Quick Recharge */}
                    {showRecharge && (
                        <div className="bg-white rounded-2xl p-4 shadow-sm">
                            <h3 className="font-bold mb-3">快捷充值</h3>
                            <div className="grid grid-cols-3 gap-2 mb-3">
                                {rechargeOptions.map((amt) => (
                                    <button
                                        key={amt}
                                        onClick={() => setRechargeAmount(amt.toString())}
                                        className={`py-2.5 rounded-xl text-sm font-bold transition-all
                      ${rechargeAmount === amt.toString() ? 'bg-green-500 text-white' : 'bg-gray-50 text-gray-600'}`}
                                    >
                                        ¥{amt}
                                    </button>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    value={rechargeAmount}
                                    onChange={(e) => setRechargeAmount(e.target.value)}
                                    placeholder="自定义金额"
                                    className="flex-1 px-3 py-2 rounded-lg border border-gray-200"
                                />
                                <button
                                    onClick={handleRecharge}
                                    className="px-6 py-2 bg-green-500 text-white rounded-lg font-bold"
                                >
                                    充值
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Transactions */}
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                        <h3 className="font-bold mb-3 flex items-center gap-2">
                            <Clock size={18} /> 交易记录
                        </h3>
                        {transactions.length === 0 ? (
                            <p className="text-gray-400 text-sm text-center py-4">暂无交易记录</p>
                        ) : (
                            <div className="space-y-2">
                                {transactions.slice(0, 20).map((tx) => (
                                    <div key={tx.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                                        <div>
                                            <div className="text-sm font-medium">{tx.description}</div>
                                            <div className="text-xs text-gray-400">{tx.createdAt?.slice(0, 16)}</div>
                                        </div>
                                        <span className={`font-bold text-sm ${tx.type === 'recharge' ? 'text-green-600' : 'text-red-500'}`}>
                                            {tx.type === 'recharge' ? '+' : '-'}¥{tx.amount.toFixed(2)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'vip' && (
                <div className="p-4 space-y-4">
                    {/* Current Membership */}
                    <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-2xl p-6 text-white shadow-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <Crown size={24} />
                            <span className="text-lg font-bold">
                                {membership ? `${plans.find((p: any) => p.type === membership.plan_type)?.name || 'VIP'}` : '免费用户'}
                            </span>
                        </div>
                        {membership ? (
                            <>
                                <p className="text-sm opacity-80">到期时间：{membership.end_date?.slice(0, 10)}</p>
                                <p className="text-xs opacity-60 mt-1">已开通 {Math.ceil((new Date(membership.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} 天后到期</p>
                            </>
                        ) : (
                            <p className="text-sm opacity-80">升级VIP，解锁更多权益</p>
                        )}
                    </div>

                    {/* Plans */}
                    {plans.map((plan: any) => (
                        <div key={plan.type} className="bg-white rounded-2xl p-4 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <h3 className="font-bold text-lg">{plan.name}</h3>
                                    <p className="text-2xl font-bold text-orange-500">
                                        ¥{plan.price}
                                        <span className="text-sm text-gray-400 font-normal">/{plan.days}天</span>
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleBuyMembership(plan.type)}
                                    className="px-5 py-2 bg-yellow-500 text-white rounded-full font-bold text-sm"
                                >
                                    {membership?.plan_type === plan.type ? '已开通' : '立即开通'}
                                </button>
                            </div>
                            <div className="space-y-1.5">
                                {plan.features.map((f: string, i: number) => (
                                    <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                                        <span className="text-green-500">✓</span> {f}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
