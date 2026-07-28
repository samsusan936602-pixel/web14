# Driftline — 设计系统规范（Design Spec）

> 配色：A · Obsidian & Ember ｜ 品牌：Driftline ｜ 调性：高端钓鱼生活方式（rugged-luxe）

## 1. 设计令牌（Design Tokens）

### 1.1 色彩
| Token | Hex | 用途 |
|---|---|---|
| ink | `#1A1D1A` | 主文字、导航底、主图区 |
| ember | `#C8743A` | 主强调色（CTA、价格、选中态） |
| amber | `#E0A458` | 次强调、悬停光晕 |
| moss | `#4A5D4E` | 辅助文字、自然意象 |
| bone | `#F4F0E8` | 页面底色、浅表面 |
| ivory | `#FAF7F0` | 卡片/分区底色 |
| white | `#FFFFFF` | 卡片表面 |
| muted | `#8A8478` | 次要文字、占位说明 |
| line | `#E5DFD2` | 描边/分隔线 |

### 1.2 字体
- 展示/标题：**Fraunces**（衬线，高级感）
- 正文/UI：**Inter**（现代、清晰）
- 价格/数字：Inter Tabular，对齐专业

### 1.3 间距与圆角
- 栅格 8px 基准；圆角：sm 8 / md 12 / lg 16 / pill 999
- 容器最大宽 1200px，内容区 680–1100px 区间自适应

## 2. 组件库（原子）
- **Button**：primary（ember 填充）、secondary（ink 描边）、ghost
- **Nav**：毛玻璃吸顶，logo（Fraunces）+ 菜单 + 购物车 pill（带数量徽标）
- **ProductCard**：图区（ink 圆角）+ 标题 + 价格（ember）+ Add 按钮；悬停图片缩放、卡片上浮
- **FilterSidebar**：分类/价格滑块/属性标签
- **VariantSelector**：色板圆点 / 尺寸 / 材质
- **Stepper**：结账三步进度
- **Footer**：ink 底，链接组（含法律页入口）
- **Toast / Drawer**：加购提示、购物车滑入抽屉

## 3. 页面布局要点
- **首页**：Hero（视差+揭示）→ 品类条 → 精选网格 → 品牌故事带 → 评价 → 订阅 → Footer
- **分类页**：左筛选栏 + 右产品网格 + 排序栏 + 分页
- **详情页**：左图廊（主图+缩略图）/ 右信息（标题、评分、价格、变体、数量、加购、规格表、描述）→ 相关推荐
- **购物车**：抽屉或独立页，增减/删除/小计
- **结账**：三步（配送 → 支付(mock) → 确认）+ 右侧订单摘要（含 CO 税率）
- **账户**：注册/登录表单、资料、订单列表(mock)
- **法律页**：长文排版，章节锚点，页脚常驻入口

## 4. 动效原则（充裕而克制）
- 滚动揭示（fade + translateY）
- Hero 视差与渐显
- 卡片悬停：图片 scale(1.04) + 阴影微浮
- 购物车抽屉滑入、Toast 淡入
- 页面过渡（路由级）
- 数量/价格变化数字过渡
- 尊重 `prefers-reduced-motion`

## 5. 响应式
- Mobile：单列，筛选折叠为抽屉，图廊纵向
- Tablet：2 列网格
- Desktop：3 列网格 + 侧栏

## 6. 可访问性
- 对比度达标（ink on bone）
- 焦点环（ember）
- 语义化标签、alt 文本、键盘可达

## 7. 图像策略（合规）
- 使用 Pexels / Unsplash 等 royalty-free 生活场景图
- 商品图占位结构预留 `images[]` 字段，后续替换为真实供应商图
- 不抓取竞品站点

---

## 8. Cinematic Expedition 视觉升级（2026-07-17）

本节覆盖上方旧版组件与页面描述；未明确覆盖的色彩、字体及可访问性原则继续有效。

### 8.1 品牌表达

- 视觉关键词：**cinematic、expedition、editorial、field-tested、quiet premium**。
- 使用大幅真实场景图、低饱和自然色、留白和清晰的编辑式层级，避免通用 SaaS 卡片墙与过度装饰。
- Ember 仅承担主要行动、选中状态和少量高价值提示；Obsidian 用于深色叙事区，Bone/Ivory 用于阅读与商品区域。
- 所有可见图片必须是本地、可追溯且有授权依据的资产。不得使用运行时远程热链、竞品抓图、假占位图、CSS art 或内联 SVG 充当产品/场景图。

### 8.2 商品目录模型

- 数据层继续保留 26 个基础款 × 2 色的 **52 SKU**。
- 商品列表按共享款式归并为 **26 个产品系统**，避免把颜色兄弟 SKU 当作重复产品。
- 商品卡必须提供可访问颜色切换；当前颜色决定标题旁颜色信息、详情链接和快速加购目标。
- 快速加购必须写入准确的 SKU、颜色、价格、本地图片与数量，并打开真实购物车抽屉。

### 8.3 关键组件

- **Global Nav**：首页可叠加在 Hero 上；滚动或内页状态确保文字对比度。移动菜单与购物车互斥。
- **ProductCard**：本地产品静物图、标题、颜色、价格、评分、颜色 swatch 和紧凑快速加购；不使用占满卡宽的通用 “Add to cart” 按钮。
- **FilterDrawer**：移动端 `role="dialog"`、`aria-modal="true"`，显示活动筛选数，并提供 Clear / View results。
- **CartDrawer / Menu / FilterDrawer**：统一支持初始焦点、焦点陷阱、Escape、焦点恢复、body scroll lock，以及跨断点清理。
- **TrustStrip / SectionIntro / MediaFrame / IconButton**：作为首页、商店和后续页面的共享视觉基础。

### 8.4 响应式规则

- **Mobile（约 390px）**：单列叙事、紧凑商品网格、筛选抽屉；所有关键操作触控目标至少 44px。
- **Tablet（约 768px）**：两列或混合编辑网格；移动 dialog 在进入桌面断点时自动关闭并恢复页面滚动。
- **Desktop（约 1440px）**：宽幅场景图、更强的不对称编辑构图、常驻筛选/排序控制；内容仍受最大宽度约束。
- 所有断点必须避免横向滚动、遮挡 CTA、错误图片裁切和不可达焦点。

### 8.5 动效与可访问性

- 首屏内容默认可见；动效仅增强进入体验，不能成为内容出现的前提。
- 尊重 `prefers-reduced-motion`，避免连续漂浮、滚动绑定位移或妨碍浏览的动画。
- 图标使用 Lucide，并为纯图标按钮提供可访问名称。
- 使用可见 focus ring、语义标题结构、准确 alt 文本、键盘可操作 swatch 和 dialog。

### 8.6 验证

```bash
npm test
npm run build
```

设计 QA 至少覆盖 `/`、`/shop`、商品详情、购物车和结账，在 390px、768px、1440px 下检查版式、图片裁切、对比度、键盘路径、dialog 生命周期与横向溢出。

### 8.7 非本次设计范围

- `ApiClient` 与 `docs/api-contract.md` 的 REST 契约不变；当前仍使用 `MockApi`。
- Stripe / PayPal 真实支付、Newsletter 服务、生产 API 和 CO 律师法律审阅均未完成。
