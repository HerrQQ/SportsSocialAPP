import { defineConfig } from '@tarojs/cli';

export default defineConfig({
    projectName: 'sports-social-miniapp',
    date: '2026-7-29',
    designWidth: 375,
    deviceRatio: {
        375: 2,
        640: 2.34 / 2,
        750: 1,
        828: 1.81 / 2,
    },
    sourceRoot: 'src',
    outputRoot: 'dist',
    plugins: ['@tarojs/plugin-framework-react'],
    defineConstants: {},
    copy: {
        patterns: [],
        options: {},
    },
    framework: 'react',
    compiler: 'webpack5',
    cache: { enable: false },
    mini: {
        postcss: {
            pxtransform: { enable: true, config: {} },
            cssModules: { enable: false, config: { namingPattern: 'module', generateScopedName: '[name]__[local]___[hash:base64:5]' } },
        },
    },
    h5: {
        publicPath: '/',
        staticDirectory: 'static',
        esnextModules: ['taro-ui'],
        postcss: {
            autoprefixer: { enable: true, config: {} },
            cssModules: { enable: false, config: { namingPattern: 'module', generateScopedName: '[name]__[local]___[hash:base64:5]' } },
        },
    },
});
