# 🏰 废土防线 — Wasteland Defense

<p align="center">
  <img src="public/favicon.svg" width="80" alt="logo" />
</p>

<p align="center">
  <strong>一款末世科幻风格的 2D 塔防游戏</strong><br>
  建造防御塔 · 部署地面单位 · 阻挡变异生物入侵
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61dafb?logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript" />
  <img src="https://img.shields.io/badge/Vite-8-646cff?logo=vite" />
  <img src="https://img.shields.io/badge/license-MIT-green" />
</p>

> ⚠️ **声明：这并不是一个成品，仅作为塔防游戏的试手作品。** 项目处于早期开发阶段，功能和数值仍在迭代中，欢迎交流思路但不建议直接用于生产环境。

---

## 🎮 游戏截图

（运行 `pnpm dev` 后截图替换此处）

---

## ✨ 已实现功能

- ✅ **5 种防御塔**：箭塔 / 炮塔 / 冰塔 / 电塔 / 医疗塔，各有独特定位
- ✅ **2 种地面单位**：近卫（单体阻挡）/ 重装（多目标阻挡），路径堵截
- ✅ **5 种敌方单位**：辐射工蚁 / 疾行猎犬 / 重甲巨兽 / 幽影射手 / 辐射领主
- ✅ **拖拽部署**：从面板拖拽单位到地图，实时显示攻击范围圈
- ✅ **难度梯度**：10 关渐进式难度曲线，敌人数量和间隔动态缩放
- ✅ **波次系统**：每关最多 7 波，BOSS 波、远程威胁波
- ✅ **图鉴系统**：敌方/友方单位完整属性一览
- ✅ **自动存档**：通关自动解锁下一关，进度持久化本地
- ✅ **单位退场**：右键已部署单位退还 60% 金币

---

## 🚀 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 类型检查
pnpm build    # tsc -b && vite build

# 代码检查
pnpm lint     # oxlint
```

打开浏览器访问 `http://localhost:5173`，输入任意用户名即可开始游戏。

---

## 🗺️ 游戏流程

```
登录 → 选择战区 → 选择关卡 → 部署单位 → 开始战斗 → 击败所有波次 → 通关
```

- 防御塔部署在**草地**（绿色高亮瓦片）
- 地面单位部署在**路径**（棕色路径瓦片）
- 右键单位可退场（返还 60% 金币）
- 按 `ESC` 取消当前选中

---

## 📖 完整设计文档

详见 [`GDD.md`](./GDD.md)，包含：
- 完整数值表（5 塔 / 2 地面 / 5 敌人）
- 伤害公式（溅射 / 减速 / 治疗 / 护甲减伤）
- 波次强度曲线（含第 1~10 关梯度公式）
- 经济系统建模
- 关卡平衡分析

---

## 🛠 技术栈

| 类别 | 选型 |
|------|------|
| 渲染引擎 | Canvas 2D（原生） |
| UI 框架 | React 19 |
| 类型系统 | TypeScript 6 |
| 构建工具 | Vite 8 |
| 路由 | React Router 7 |
| 代码检查 | oxlint |
| 存档 | localStorage |

---

## 📁 项目结构

```
src/
├── game/                # 游戏核心引擎
│   ├── config.ts        # 全量数值配置 + 波次/地图生成
│   ├── types.ts         # 类型定义
│   ├── state.ts         # 状态初始化
│   ├── loop.ts          # 游戏主循环
│   ├── map.ts           # 地图/瓦片/放置判定
│   ├── towers.ts        # 防御塔逻辑
│   ├── enemies.ts       # 敌人 AI + 移动
│   ├── groundUnits.ts   # 地面单位 + 交战
│   ├── projectiles.ts   # 弹丸飞行 + 溅射
│   ├── renderer.ts      # Canvas 渲染
│   └── encyclopedia.ts  # 图鉴数据
├── components/          # React UI 组件
│   ├── GameCanvas.tsx   # 画布 + 拖拽交互
│   ├── GameHUD.tsx      # 状态栏 + 部署面板
│   ├── UnitInfoPanel.tsx
│   └── Encyclopedia.tsx # 图鉴弹窗
├── pages/               # 页面路由
│   ├── Login.tsx
│   ├── Home.tsx
│   ├── LevelSelect.tsx
│   └── Battle.tsx
└── utils/
    └── storage.ts       # localStorage 存档
```

---

## 📄 License

MIT © 2026
