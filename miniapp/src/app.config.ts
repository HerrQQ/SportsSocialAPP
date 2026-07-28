export default {
    pages: [
        'pages/index/index',
        'pages/create/index',
        'pages/matches/index',
        'pages/profile/index',
        'pages/login/index',
        'pages/detail/index',
        'pages/skills/index',
        'pages/wallet/index',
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
            { pagePath: 'pages/index/index', text: '首页' },
            { pagePath: 'pages/create/index', text: '发帖' },
            { pagePath: 'pages/matches/index', text: '匹配' },
            { pagePath: 'pages/profile/index', text: '我的' },
        ],
    },
};
