# 实施计划 — 钓鱼生活方式装备电商前端（第 14 个独立站）

> 状态：待确认（本文档仅规划，不进入开发）
> 品类：钓鱼专业用品（Fishing Niche），定位 Fishing Lifestyle Gear
> 归属：美国科罗拉多州公司管理

---

## 0. 项目概述

| 项 | 内容 |
|---|---|
| 形态 | 纯静态前端网站（可部署到 Vercel / Netlify / 任意静态托管） |
| 后端 | 无后端；以「Typed API Adapter 层」预留接口，后续可无缝切换真实后端 |
| 目标用户 | 美国钓鱼与露营人群，客单价 $30–$150 |
| 销售品类 | 鱼线收纳、鱼钩整理盒、路亚收纳、钓鱼工具、渔具包、防水装备、钓鱼电子小配件 |
| 明确不含 | 鱼竿、鱼轮（供应链复杂，不在本期范围） |
| 调性 | 高端钓鱼生活方式品牌（rugged-luxe / outdoorsy lifestyle） |

---

## 1. 品牌与定位

- **候选品牌名**：Driftline / Stillwater Supply Co. / Riverbound / Wader & Oak / Current Reserve
- **一句话定位**：为认真的水边生活而生的收纳、整理与工具装备。
- **视觉核心**：质感材质 + 自然环境 + 克制的奢华感。

---

## 2. 设计系统（待确认）

### 2.1 配色方案（三选一，见可视化稿）
- **A. Obsidian & Ember** — 炭黑底 + 暖铜/琥珀点缀（硬朗奢华，推荐）
- **B. River Teal & Sand** — 深青 + 沙色 + 黄铜（户外自然感）
- **C. Coastal Navy & Foam** — 海军蓝 + 海沫绿 + 铜（经典海岸风）

### 2.2 字体
- 标题展示体：**Fraunces**（高级衬线）
- 正文 / UI：**Inter**（清晰现代）
- 数字 / 价格：Inter Tabular，强调对齐与专业感

### 2.3 视觉与动效语言
- 滚动揭示（scroll reveal）、Hero 视差、悬停微交互
- 页面过渡、购物车滑入抽屉、毛玻璃吸顶导航
- 商品图缩放 / 多图廊切换、骨架屏加载
- 强调「充裕而克制」的动画，而非堆砌

---

## 3. 信息架构 / 页面清单

1. **首页** — Hero、系列入口、精选商品、品牌故事、用户评价、邮件订阅
2. **商店 / 分类页** — 7 大品类，含筛选（价格/属性）、排序、分页
3. **商品详情页** — 图廊、变体选择、规格表、加购、相关推荐
4. **购物车** — 增减、删除、小计、去结账
5. **结账流程** — 多步：配送信息 → 支付方式（mock）→ 订单确认
6. **账户** — 注册 / 登录、资料、订单列表（mock）
7. **品牌故事 / About**
8. **法律页** — 隐私政策、退款政策、服务条款（科州合规）
9. **404**

---

## 4. 技术架构

### 4.1 推荐技术栈
- **React + Vite + TypeScript**（编译为静态 `dist/`，纯静态可部署）
- **Zustand** 状态管理（auth / cart / catalog），localStorage 持久化（mock）
- **Tailwind CSS** 设计令牌与样式
- **Framer Motion** 动效
- 客户端路由（hash 或 SPA fallback），无需服务端

### 4.2 备选
- 原生 HTML/CSS/JS（MPA，无构建）
- Vue 3 + Vite

### 4.3 API 适配层（核心：后端预留）
统一 `ApiClient` 接口，当前为 `MockAdapter` 实现，后续替换为 `HttpAdapter` 即可接真实后端。

**预留接口契约（REST 风格）**
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
GET    /api/categories
GET    /api/products?category=&page=&sort=&minPrice=&maxPrice=
GET    /api/products/:id
GET    /api/cart
POST   /api/cart                 # 同步购物车
POST   /api/checkout             # 创建订单（mock 支付）
GET    /api/orders/:id
```

### 4.4 目录结构（草案）
```
src/
  api/            # ApiClient 接口 + MockAdapter + 类型
  store/          # zustand: auth, cart, catalog
  data/           # mock 商品库 (JSON/TS)
  components/     # UI 组件库
  pages/          # 各页面
  styles/         # 设计令牌 / 全局样式
  legal/          # 科州政策模板
```

---

## 5. 商品数据模型

```ts
type Product = {
  id: string
  sku: string
  title: string
  category: Category
  price: number          // USD
  currency: 'USD'
  images: string[]       // 占位 / 授权图
  gallery: string[]
  description: string
  specs: { label: string; value: string }[]
  attributes: Record<string, string>
  variants: Variant[]    // color / size / material / bundle
  tags: string[]
  stock: number
  rating: number
}
```

- **Mock 商品库**：7 大类，每类 6–10 个，共 **约 50+ SKU**，含变体、规格、属性。
- 品类：Line Storage / Hook Boxes / Lure Storage / Tools / Tackle Bags / Waterproof Gear / Electronics。

---

## 6. 数据采集 — 合规与伦理（重要）

**我们不会抓取竞品网站的商品图片与数据。** 原因：
- 抓取并复用他人版权图片构成侵权；
- 多数站点 ToS 禁止自动化抓取；
- 用于商业站点存在法律与商誉风险。

**合规替代方案（见确认问题）**
1. **授权图库 + 结构化 mock 数据（推荐）**：使用 Pexels / Unsplash 等 royalty-free 生活场景图，配合我们建模的真实感商品数据；schema 预留「真实供应商图片位」，你后续可直接替换。
2. **你提供自有素材**：先用占位图搭好结构，你接入自有商品图与 SKU。
3. **AI 生成商品图**：合成视觉（不与真实 SKU 一一对应）。

商品的 SKU、规格、属性、变体结构由我们按品类建模并填充合理 mock 数据，确保前端功能完整可演示。

---

## 7. 合规 — 科罗拉多州

- **隐私政策**：符合 Colorado Privacy Act (CPA) — 含消费者权利（访问/更正/删除/可携/退出销售与定向广告）、数据收集披露。
- **退款政策**：清晰披露退换货、时效、运费与（如适用）补货费。
- **服务条款**：标准电商条款 + 科州管辖与法律适用。
- **同时覆盖** FTC 通用电商规则（美国适用）。
- ⚠️ **免责声明**：以上模板为上线起点，正式发布前**须经科罗拉多州执业律师审核**，我方不提供法律意见。

---

## 8. 开发阶段（确认后执行）

- **A 阶段**：脚手架 + 设计系统（配色 / 字体 / 组件库）
- **B 阶段**：数据层 + API 适配层 + mock 商品库
- **C 阶段**：核心页面（首页 / 分类 / 详情 / 购物车 / 结账 / 账户）
- **D 阶段**：法律页 + 合规钩子
- **E 阶段**：动效打磨、响应式、可访问性
- **F 阶段**：构建、自测、出部署包

---

## 9. 交付物

- 静态站点 `dist/`（可部署到任意静态托管）
- API 契约文档（`docs/api-contract.md`）
- mock 商品数据库
- 科州政策模板（隐私 / 退款 / 条款）

---

## 10. 待确认决策

1. 配色方案（A / B / C）
2. 商品图与数据策略（合规三选一）
3. 技术栈（React+Vite / 原生 / Vue）
4. 品牌名（候选或自定义）

> 流程：确认本计划 + 配色 → 我产出**完整可视化设计稿**二次确认 → 再进入开发。

---

## 11. 已确认决策（2026-07-17）

| 决策项 | 结论 |
|---|---|
| 配色方案 | **A · Obsidian & Ember**（炭黑 #1A1D1A + 暖铜 #C8743A + 琥珀 #E0A458 + 苔绿 #4A5D4E + 骨白 #F4F0E8） |
| 品牌名 | **Driftline** |
| 技术栈 | **Next.js（App Router）+ TypeScript + Tailwind + Zustand + Framer Motion**，配置 `output: 'export'` 静态导出；API 以客户端 MockAdapter 实现，预留 REST 契约供后续真实后端 |
| 商品图与数据 | **不抓取竞品**；采用授权 royalty-free 图库（Pexels/Unsplash）+ 结构化 mock 商品库，schema 预留真实供应商图片位 |
| 法律合规 | 按科罗拉多州标准起草隐私/退款/条款模板，上线前须经 CO 执业律师审核 |

> 下一步：提交完整可视化设计稿（首页/分类/详情/结账等）二次确认 → 进入开发。
