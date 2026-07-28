import Taro from '@tarojs/taro';

// 使用 Web 版后端 API（开发阶段用 localhost，上线改域名）
const BASE_URL = 'http://localhost:3001/api';

function getToken(): string {
    return Taro.getStorageSync('token') || '';
}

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
            success(res: any) {
                if (res.statusCode === 200) resolve(res.data);
                else if (res.statusCode === 401) {
                    Taro.removeStorageSync('token');
                    Taro.reLaunch({ url: '/pages/login/index' });
                    reject(res.data);
                } else reject(res.data);
            },
            fail(err: any) { reject(err); },
        });
    });
}

const api = {
    get: (url: string, params?: any) => {
        const qs = params ? '?' + Object.entries(params)
            .filter(([_, v]) => v !== undefined && v !== '')
            .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`).join('&') : '';
        return request('GET', url + qs);
    },
    post: (url: string, data?: any) => request('POST', url, data),
    put: (url: string, data?: any) => request('PUT', url, data),
    delete: (url: string) => request('DELETE', url),
};

export default api;
