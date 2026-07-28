import { useState } from 'react';
import { View, Text, Input, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import api from '../../services/api';
import './index.scss';

export default function LoginPage() {
    const [phone, setPhone] = useState('');
    const [code, setCode] = useState('');
    const [step, setStep] = useState<'phone' | 'code'>('phone');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        setLoading(true);
        try {
            const res: any = await api.post('/auth/login', { phone, code: code || '123456' });
            Taro.setStorageSync('token', res.token);
            Taro.setStorageSync('user', JSON.stringify(res.user));
            Taro.switchTab({ url: '/pages/index/index' });
        } catch (err: any) {
            Taro.showToast({ title: err?.error || '登录失败', icon: 'none' });
        } finally { setLoading(false); }
    };

    return (
        <View className="login-page">
            <View className="header">
                <Text className="logo">🏸 球友+</Text>
                <Text className="subtitle">找到你的运动搭子</Text>
            </View>
            <View className="form">
                {step === 'phone' ? (
                    <>
                        <Input className="input" type="number" value={phone} onInput={e => setPhone(e.detail.value)} placeholder="请输入手机号" maxlength={11} />
                        <Button className="btn" onClick={() => setStep('code')} disabled={phone.length < 11}>获取验证码</Button>
                    </>
                ) : (
                    <>
                        <Text className="hint">验证码已发送至 {phone}</Text>
                        <Input className="input" type="number" value={code} onInput={e => setCode(e.detail.value)} placeholder="验证码（测试用123456）" maxlength={6} />
                        <Button className="btn" onClick={handleLogin} loading={loading} disabled={loading}>登录</Button>
                    </>
                )}
            </View>
        </View>
    );
}
