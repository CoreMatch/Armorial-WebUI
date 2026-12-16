<div align="center">
  <h1>ha-ui</h1>
  <p><strong>Armorial 桌面工具，共享一套深色视觉语言。</strong></p>
  <p><a href="./README.md">English</a></p>
</div>

ha-ui 是面向 MatchCoreArena-Client、SamuelClient 与 Cupbearer WebUI 开发者的源码级设计系统。它让信息密集的运维与玩家界面保持一致，无需每个客户端重复搭建相同基础。

## 为什么选择 ha-ui

- **令牌即约定。** Tailwind v4 令牌与稳定的 `--ha-*` 命名，让视觉决策保持一致。
- **交互基础组件。** 基于 Radix 的组件提供可复用的控件、面板、表格与对话框。
- **图标表现统一。** Lucide 封装统一各客户端的尺寸与线条样式。
- **图形随包提供。** 内置 SVG `Asset` 与 `patternStyle` API，覆盖常用插画和重复纹理。

## 进一步了解

- [GitHub 上的 ha-ui](https://github.com/CoreMatch/ha-ui) — 规范源码仓库
- [设计令牌](src/styles/tokens.css) — 色彩、间距、字体与动效
- [组件基础](src/components/) — 共享交互构件
- [内置 SVG 素材](src/assets/svg/) — 插画与纹理

## 边界

这是私有、以源码方式消费的软件包，不是已发布的 npm 主题、通用主题系统或无障碍认证。

## 许可证

本仓库未声明许可证。
