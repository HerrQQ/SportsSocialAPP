// Taro 小程序 API 服务
// 对比: client/src/hooks/api.ts

import Taro from '@tarojs/taro';

const BASE_URL = 'https://api.qiuyou.com'; // 🔧 替换为你的域名

// 获取存储的 token
function getToken(): string {
    return Taro.getStorageSync('token') || '';
}

// 统一请求方法
async function request(method: string, url: string, data?: any): Promise<any> {
    return new Promise((resolve, reject) => {
        Taro.request({
            url: `${BASE_URL}${url}`,
            method: method as any,
            data,
            header: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`,
            },
            success(res) {
                if (res.statusCode === 200) {
                    resolve(res.data);
                } else if (res.statusCode === 401) {
                    // token 过期，跳转登录
                    Taro.removeStorageSync('token');
                    Taro.reLaunch({ url: '/pages/login/index' });
                    reject(res.data);
                } else {
                    reject(res.data);
                }
            },
            fail(err) {
                Taro.showToast({ title: '网络错误', icon: 'none' });
                reject(err);
            },
        });
    });
}

const api = {
    get: (url: string, params?: any) => {
        const query = params ? '?' + Object.entries(params)
            .filter(([_, v]) => v !== undefined && v !== '')
            .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
            .join('&') : '';
        return request('GET', url + query);
    },
    post: (url: string, data?: any) => request('POST', url, data),
    put: (url: string, data?: any) => request('PUT', url, data),
    delete: (url: string) => request('DELETE', url),
};

// ─── 微信登录专用 ───
export async function wechatLogin(): Promise<{ token: string }> {
    // 1. 获取微信登录 code
    const loginRes = await Taro.login();
    const code = loginRes.code;

    // 2. 发送 code 到后端换取 token
    const res = await api.post('/auth/wechat-login', { code });

    // 3. 保存 token
    Taro.setStorageSync('token', res.token);

    return res;
}

// ─── 获取用户信息（需用户授权） ───
export async function getUserProfile(): Promise<any> {
    // 新版微信小程序获取头像昵称方式
    // 使用 <Button openType="getUserInfo"> 或头像昵称填写组件
    return {};
}

export default api;
