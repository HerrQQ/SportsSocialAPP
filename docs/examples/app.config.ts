// Taro 小程序 app.config.ts - 全局配置
export default {
    pages: [
        'pages/index/index',       // 首页 Feed
        'pages/create/index',      // 发帖
        'pages/matches/index',     // 匹配消息
        'pages/profile/index',    // 我的
        'pages/login/index',      // 登录
        'pages/detail/index',     // 帖子详情
        'pages/skills/index',     // 技能标签
        'pages/wallet/index',     // 钱包 & 会员
    ],
    window: {
        backgroundTextStyle: 'light',
        navigationBarBackgroundColor: '#16a34a',
        navigationBarTitleText: '球友+',
        navigationBarTextStyle: 'white',
    },
    tabBar: {
        color: '#999999',
        selectedColor: '#16a34a',
        backgroundColor: '#ffffff',
        borderStyle: 'white',
        list: [
            {
                pagePath: 'pages/index/index',
                text: '首页',
                iconPath: 'assets/tab/home.png',
                selectedIconPath: 'assets/tab/home-active.png',
            },
            {
                pagePath: 'pages/create/index',
                text: '发帖',
                iconPath: 'assets/tab/create.png',
                selectedIconPath: 'assets/tab/create-active.png',
            },
            {
                pagePath: 'pages/matches/index',
                text: '匹配',
                iconPath: 'assets/tab/matches.png',
                selectedIconPath: 'assets/tab/matches-active.png',
            },
            {
                pagePath: 'pages/profile/index',
                text: '我的',
                iconPath: 'assets/tab/profile.png',
                selectedIconPath: 'assets/tab/profile-active.png',
            },
        ],
    },
    // 权限说明（用户授权时展示）
    permission: {
        'scope.userLocation': {
            desc: '用于推荐附近的球友',
        },
    },
    // 分包配置（优化加载速度）
    subPackages: [],
};
