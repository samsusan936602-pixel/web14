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
