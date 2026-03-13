# Changelog

## v1.2

### 新增
- 新增 2×2 小组件：显示城市名、天气图标、当前温度、天气描述及高低温
- 替换应用图标为自定义 icon.png，覆盖所有密度 mipmap
- 应用名称改为"天气"

### 变更
- 移除 adaptive icon XML（mipmap-anydpi-v26），直接使用 PNG 图标
- WeatherDataPlugin 数据同步时同时刷新 4×2 和 2×2 两种小组件
- versionCode 升至 3，versionName 升至 "1.2"

## v1.1

### 新增
- 新增 4×2 桌面小组件：左侧显示城市、温度、天气描述及高低温，右侧显示 4 天预报（含天气图标）
- WeatherDataPlugin 原生插件：Capacitor 桥接同步天气数据到 SharedPreferences
- 小组件点击跳转主应用
- 天气图标资源（晴、多云、阴、雨、雷）
