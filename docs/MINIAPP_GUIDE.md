# 🏸 球友+ 微信小程序部署指南

## 📋 总览

```
当前 Web App  ────▶  微信小程序
 React + Vite          Taro 3.x + React
 TailwindCSS           NutUI / Taro UI 组件库
 react-router          @tarojs/taro 路由
 HTML div/span         <View> <Text> <Image>
 浏览器 DOM            微信原生渲染引擎
 localhost:3001        HTTPS 域名 (api.xxx.com)
 sql.js (WASM)         MySQL / PostgreSQL (云数据库)
```

---

## 🗺️ 第一步：创建 Taro 项目

```bash
# 1. 全局安装 Taro CLI
npm install -g @tarojs/cli

# 2. 创建项目
taro init sports-social-miniapp
# 选择: React + TypeScript + 默认模板

# 3. 进入项目
cd sports-social-miniapp

# 4. 安装依赖
npm install

# 5. 安装 UI 组件库 (NutUI 支持 Taro)
npm install @nutui/nutui-react-taro

# 6. 安装请求库
npm install axios
```

## 🗺️ 第二步：项目结构对比

```
当前 Web App                        Taro 小程序
─────────────────────────────       ────────────────────────
client/src/                         src/
├── App.tsx                         ├── app.tsx (入口，全局配置)
├── AppRouter.tsx                   ├── app.config.ts (页面路由配置)
├── index.css                       ├── app.scss (全局样式)
├── main.tsx                        ├── index.html (已不需要)
├── components/                     ├── components/
│   └── BottomNav.tsx               │   └── BottomNav.tsx (改用TabBar)
├── pages/                          ├── pages/
│   ├── HomePage.tsx       ──▶     │   ├── index/index.tsx
│   ├── CreatePostPage.tsx ──▶     │   ├── create/index.tsx
│   ├── PostDetailPage.tsx ──▶     │   ├── detail/index.tsx
│   ├── ProfilePage.tsx    ──▶     │   ├── profile/index.tsx
│   ├── SkillsPage.tsx     ──▶     │   ├── skills/index.tsx
│   ├── MatchesPage.tsx    ──▶     │   ├── matches/index.tsx
│   ├── WalletPage.tsx     ──▶     │   ├── wallet/index.tsx
│   └── LoginPage.tsx      ──▶     │   └── login/index.tsx
├── hooks/api.ts                    ├── services/api.ts
├── store/authStore.ts              ├── store/auth.ts
└── types/index.ts                  └── types/index.ts (可复用)
```

## 🔄 第三步：核心代码改造对照表

### 3.1 HTML 标签 → Taro 组件

| Web (React) | Taro 小程序 | 说明 |
|-------------|-------------|------|
| `<div>` | `<View>` | 容器 |
| `<span>` `<p>` | `<Text>` | 文本 |
| `<img>` | `<Image>` | 图片 |
| `<input>` | `<Input>` | 输入框 |
| `<button>` | `<Button>` | 按钮（可调用微信API） |
| `<textarea>` | `<Textarea>` | 多行输入 |
| `<a href>` | `<Navigator url>` | 导航 |
| `<form>` | `<Form>` | 表单 |
| `<scroll>` | `<ScrollView>` | 滚动容器 |
| `className` | `className` | ✅ 相同 |
| `onClick` | `onClick` | ✅ 相同 |
| `style={{}}` | `style={{}}` | ✅ 相同 |
| `dangerouslySetInnerHTML` | ❌ 不可用 | 用 RichText 替代 |

### 3.2 路由 → Taro 路由

```typescript
// ❌ Web: react-router-dom
import { useNavigate, useParams } from 'react-router-dom';
const navigate = useNavigate();
navigate('/post/123');

// ✅ 小程序: Taro Router
import Taro from '@tarojs/taro';
Taro.navigateTo({ url: '/pages/detail/index?id=123' });

// ✅ 获取参数
const params = Taro.getCurrentInstance().router?.params;
// { id: '123' }
```

### 3.3 样式 → 小程序样式

```scss
// ❌ Web: TailwindCSS (不支持小程序)
className="flex items-center gap-2 bg-green-500 text-white rounded-xl p-4"

// ✅ 小程序: BEM + SCSS Module
import styles from './index.module.scss';
<View className={styles.card}>
  <Text className={styles.title}>标题</Text>
</View>

// 或使用 NutUI 组件
import { Button, Cell } from '@nutui/nutui-react-taro';
```

### 3.4 API 请求

```typescript
// ✅ Taro 原生请求（推荐，自动处理登录态）
import Taro from '@tarojs/taro';
const res = await Taro.request({
  url: 'https://api.qiuyou.com/api/posts',
  method: 'GET',
  header: { 'Authorization': `Bearer ${token}` }
});

// 或 axios（需配置适配器）
import axios from 'axios';
axios.defaults.baseURL = 'https://api.qiuyou.com/api';
```

### 3.5 微信登录 → 替换手机号登录

```typescript
// ❌ Web: 手机号+验证码
await api.post('/auth/login', { phone, code });

// ✅ 小程序: wx.login 获取 code
const { code } = await Taro.login();
const res = await Taro.request({
  url: 'https://api.qiuyou.com/api/auth/wechat-login',
  method: 'POST',
  data: { code }
});
// 后端用 code 换取 openid + session_key
```

---

## 🏗️ 第四步：关键文件改造示例

### 改造前 (Web) vs 改造后 (小程序)

**HomePage 改造示例：**

```tsx
// ─── Web 版 (改造前) ───
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="px-4 space-y-3">
      {posts.map(post => (
        <div key={post.id}
          onClick={() => navigate(`/post/${post.id}`)}
          className="bg-white rounded-2xl p-4 shadow-sm">
          <span className="tag tag-green">{post.title}</span>
        </div>
      ))}
    </div>
  );
}

// ─── 小程序版 (改造后) ───
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

export default function HomePage() {
  return (
    <View className={styles.container}>
      {posts.map(post => (
        <View key={post.id}
          onClick={() => Taro.navigateTo({
            url: `/pages/detail/index?id=${post.id}`
          })}
          className={styles.card}>
          <Text className={styles.tag}>{post.title}</Text>
        </View>
      ))}
    </View>
  );
}
```

### 底部导航 → 小程序 TabBar

```typescript
// app.config.ts - 小程序原生TabBar
export default {
  pages: [
    'pages/index/index',      // 首页
    'pages/create/index',     // 发帖
    'pages/matches/index',    // 匹配
    'pages/profile/index',    // 我的
  ],
  tabBar: {
    color: '#999',
    selectedColor: '#16a34a',
    list: [
      { pagePath: 'pages/index/index', text: '首页', iconPath: '...', selectedIconPath: '...' },
      { pagePath: 'pages/create/index', text: '发帖', iconPath: '...', selectedIconPath: '...' },
      { pagePath: 'pages/matches/index', text: '匹配', iconPath: '...', selectedIconPath: '...' },
      { pagePath: 'pages/profile/index', text: '我的', iconPath: '...', selectedIconPath: '...' },
    ]
  }
};
```

---

## ☁️ 第五步：后端部署要求

### 必要条件

| 要求 | 说明 |
|------|------|
| ✅ HTTPS 域名 | 微信小程序只允许 `https://` 请求 |
| ✅ ICP 备案 | 国内服务器域名必须备案 |
| ✅ 云服务器 | 推荐 2核4G 起步 |
| ✅ 数据库升级 | sql.js 换成 MySQL/PostgreSQL |
| ✅ 微信 AppID | 需注册小程序获取 |

### 推荐方案：腾讯云轻量服务器

```bash
# 1. 购买腾讯云轻量应用服务器（¥68/月起）
# 2. 安装 Node.js 18+
# 3. 安装 MySQL 8.0
# 4. 部署后端代码
git clone https://github.com/HerrQQ/SportsSocialAPP.git
cd SportsSocialAPP/server
npm install
npm run build
pm2 start dist/index.js

# 5. 配置 Nginx 反向代理 + SSL
# 6. 在微信公众平台配置服务器域名白名单
```

### 数据库迁移脚本

```sql
-- 从 sql.js 迁移到 MySQL
-- 所有建表语句替换为 MySQL 语法
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  phone VARCHAR(20) UNIQUE,
  wechat_openid VARCHAR(64),
  nickname VARCHAR(50) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## ✅ 第六步：完整部署检查清单

### 开发阶段
- [ ] 安装 Taro CLI `npm i -g @tarojs/cli`
- [ ] 创建 Taro 项目 `taro init`
- [ ] 迁移 `types/index.ts` (类型定义可复用)
- [ ] 迁移 `hooks/api.ts` → `services/api.ts` (改用 Taro.request)
- [ ] 迁移每个页面 (7个页面)
- [ ] 安装 NutUI，替换 TailwindCSS
- [ ] 集成微信登录 (wx.login)
- [ ] 微信开发者工具编译测试

### 后端部署
- [ ] 购买云服务器 + 域名
- [ ] 域名备案 (约15-20个工作日)
- [ ] 配置 SSL 证书 (Let's Encrypt 免费)
- [ ] 部署 Node.js + MySQL
- [ ] 迁移数据库到 MySQL
- [ ] 配置 PM2 守护进程
- [ ] 微信公众平台配置 request 合法域名

### 上架审核
- [ ] 小程序名称/图标审核
- [ ] 类目选择（体育 > 体育资讯 或 社交 > 社区）
- [ ] 隐私协议 + 用户协议页面
- [ ] 提交审核（1-7个工作日）

---

## 💰 成本估算

| 项目 | 费用 |
|------|------|
| 微信小程序认证 | ¥300/年 |
| 云服务器 (2核4G) | ¥68-120/月 |
| 域名 (.com) | ¥60-80/年 |
| SSL 证书 | 免费 (Let's Encrypt) |
| 短信验证码服务 | ¥0.04/条 |
| **首年总计** | **约 ¥1,500-2,000** |

---

## 🚀 快速开始

```bash
# 1. 安装 Taro
npm install -g @tarojs/cli

# 2. 创建项目
taro init sports-social-miniapp
# 选择: React + TypeScript + NutUI

# 3. 开发模式
cd sports-social-miniapp
npm run dev:weapp

# 4. 用微信开发者工具打开 dist/ 目录预览
```

> 📌 **提示**: 小程序代码包大小限制 2MB（分包 20MB），注意控制依赖体积。
