# HANDOFF — Driftline (Web14 / 第14个独立站)

> 本文件用于把当前项目状态交接给**全新的对话/代码环境**继续开发。
> 项目已完成：纯静态前端站点（已构建出 `out/` 静态导出）、完整状态管理、预留后端接口结构。
> 最后构建状态：**成功**（52 个商品页 + 全部路由静态导出）。

---

## 0. 30 秒速览（给接手者）

- **项目**：Driftline — 高端钓鱼生活方式电商品牌（Fishing Lifestyle Gear）
- **定位**：美国钓鱼/露营人群，客单价 $30–$150
- **品类**：鱼线收纳、鱼钩整理盒、路亚收纳、钓鱼工具、渔具包、防水装备、钓鱼电子小配件（**不涉及鱼竿/鱼轮**）
- **技术形态**：Next.js 14 App Router 纯静态导出（`output: 'export'`），**无后端**
- **数据层**：单接口 `ApiClient` → 当前 `MockApi`（localStorage 鉴权 + 内存商品库），可零改 UI 切换为真实后端
- **状态管理**：Zustand（cart / auth / ui，含 persist 到 localStorage）
- **设计**：Obsidian & Ember 配色；Fraunces + Inter 字体；Framer Motion 动效
- **法律合规**：科罗拉多州（CO）合规模板，但**需 CO 执业律师审阅**

---

## 1. 已确认的决策（2026-07-17）

| 项 | 决策 |
|---|---|
| 配色方案 | **A · Obsidian & Ember** |
| 品牌名 | **Driftline** |
| 技术栈 | **Next.js 14（静态导出）** |
| 竞品数据采集 | **不抓取**（版权/ToS 风险）；改用 royalty-free 图 + 结构化 mock 商品库 |
| 合规 | 归属科罗拉多州公司；隐私/退款/条款走 CO 合规模板 + 律师审阅声明 |
| 交付 | 无后端完整前端 + 清晰后端接口预留 |

---

## 2. 环境 & 命令

```bash
cd <项目根>/web14
npm install            # 安装依赖（next 14.2.35 已锁）
npm run dev            # 本地开发 http://localhost:3000
npm run build          # 静态导出 → 生成 out/ 目录
# 部署：直接把 out/ 丢到任意静态托管（Netlify / Vercel Static / S3 / Nginx）
```

依赖：`next@14.2.35`、`react@18.3.1`、`react-dom@18.3.1`、`zustand@^4.5.5`、`framer-motion@^11.5.4`；dev：`typescript`、`tailwindcss@^3.4`、`postcss`、`autoprefixer`。

> ⚠️ `next@14.2.35` 是安全补丁版本（原 14.2.15 有安全公告），不要回退。

---

## 3. 目录结构与职责

```
web14/
├─ next.config.mjs          # output:'export', images.unoptimized, trailingSlash
├─ tailwind.config.ts       # 设计令牌（ink/ember/amber/moss/bone/ivory/muted/line）+ fade-up
├─ tsconfig.json            # @/* → ./src/*
├─ postcss.config.mjs
├─ docs/
│  ├─ implementation-plan.md  # 实施计划（含第11节已确认决策）
│  ├─ design-spec.md          # 设计系统规范（配色/字体/组件/动效/图像策略）
│  ├─ api-contract.md         # 后端对接契约（保留的 REST 端点 + 切换步骤）
│  └─ HANDOFF.md              # 本文件
└─ src/
   ├─ app/
   │  ├─ layout.tsx           # 根布局：Nav + Footer + CartDrawer + Google Fonts(Fraunces/Inter)
   │  ├─ globals.css          # Tailwind 指令 + CSS 变量 + prefers-reduced-motion
   │  ├─ page.tsx             # 首页：Hero(Framer)→品类条→精选→故事带→评价→订阅
   │  ├─ shop/page.tsx        # 分类页：筛选(品类/属性/价格滑块)+搜索+排序+Suspense
   │  ├─ product/[id]/page.tsx# 详情页：generateStaticParams 预渲染 52 页
   │  ├─ cart/page.tsx        # 购物车：增减/删除/小计(含税与运费)
   │  ├─ checkout/page.tsx    # 三步结账：配送→支付(mock)→确认
   │  ├─ account/page.tsx     # 登录/注册(mock localStorage) + 资料 + 登出
   │  ├─ about/page.tsx       # 品牌故事
   │  ├─ privacy|refund|terms/page.tsx  # CO 合规法律模板(LegalPage 包装)
   │  └─ not-found.tsx        # 404
   ├─ components/
   │  ├─ Nav.tsx              # 毛玻璃吸顶导航 + 购物车徽标 + 移动菜单
   │  ├─ Footer.tsx           # 4 列 footer（含法律页入口）
   │  ├─ ProductCard.tsx      # 商品卡（图片缩放 + Add 按钮）
   │  ├─ ProductView.tsx      # 详情：图廊 + 变体选择 + 数量 + 加购 + 规格 + 相关
   │  ├─ CartDrawer.tsx       # 滑入式购物车抽屉(AnimatePresence)
   │  ├─ Reveal.tsx           # 滚动揭示包装(whileInView)
   │  └─ LegalPage.tsx        # 法律页统一布局 + 律师审阅声明
   └─ lib/
      ├─ api/
      │  ├─ types.ts          # ApiClient 接口 + 全部数据模型
      │  ├─ mock.ts           # MockApi 实现（localStorage 鉴权 + 内存商品）
      │  └─ client.ts         # 单一入口：export const api = new MockApi()
      ├─ data/
      │  ├─ products.ts       # 26 基础款 × 2 色 = 52 SKU + categories
      │  └─ placeholder.ts    # productImage() 生成离线 SVG data-URI 占位图
      ├─ store/
      │  ├─ cart.ts           # Zustand persist（cartCount/cartSubtotal）
      │  ├─ auth.ts           # useAuth（register/login/logout via api）
      │  └─ ui.ts             # useUI（cartOpen 抽屉状态）
      └─ format.ts            # formatUSD() / coTax() (2.9%) / shipping() (≥$75 免)
```

---

## 4. 数据模型（src/lib/api/types.ts）

- `CategorySlug`：7 个品类字面量
- `Product`：`id, sku, title, category, price, currency:'USD', images[], description, specs[], attributes, variants[], tags[], stock, rating, reviews`
- `Variant`：`{ name, options:[{label,value,available}] }`
- `CartItem`：`{ productId, title, price, image, qty, variant? }`
- `User`：`{ id, name, email }`
- `Order`：`{ id, items, total, createdAt, status:'confirmed' }`
- `ProductQuery`：`{ category?, sort?, search?, tag?, min?, max? }`
- `ApiClient`（核心接口，UI 只依赖它）：
  `getCategories / getProducts / getProduct / register / login / me / logout / checkout`

---

## 5. 后端对接（关键：零 UI 改动）

见 `docs/api-contract.md`。要点：

1. 新建 `src/lib/api/http.ts`，实现 `ApiClient` 接口（用 `fetch` 打保留端点）。
2. 改 `src/lib/api/client.ts` 一行：
   ```ts
   export const api: ApiClient = new HttpApi(); // was: new MockApi()
   ```
3. 设置 `NEXT_PUBLIC_API_URL` 并 `npm run build`。

保留的 REST 端点（base = `NEXT_PUBLIC_API_URL`）：
`POST /api/auth/register`、`POST /api/auth/login`、`POST /api/auth/logout`、
`GET /api/auth/me`、`GET /api/categories`、`GET /api/products`、
`GET /api/products/:id`、`POST /api/checkout`。

鉴权 mock 用的是 localStorage 键：`driftline-users`、`driftline-session`。接真实后端时替换为 token/cookie 方案。

---

## 6. 设计令牌

| Token | Hex | 用途 |
|---|---|---|
| ink | `#1A1D1A` | 主文字/导航底 |
| ember | `#C8743A` | 主强调（CTA/价格/选中） |
| amber | `#E0A458` | 次强调/悬停光晕 |
| moss | `#4A5D4E` | 辅助自然意象 |
| bone | `#F4F0E8` | 页面底色 |
| ivory | `#FAF7F0` | 卡片/分区底 |
| muted | `#8A8478` | 次要文字 |
| line | `#E5DFD2` | 描边/分隔 |

字体：Fraunces（标题，Google Fonts）+ Inter（正文/UI）。
商品图当前为 `placeholder.ts` 生成的 **离线 SVG data-URI**（无外链、无破图），字段 `images[]` 已预留，替换为真实供应商图即可。

---

## 7. 已知限制 / 待办（接手者注意）

- [ ] **图片**：当前全是占位图。需替换为 royalty-free 生活场景图（Pexels/Unsplash）或供应商实拍图。
- [ ] **后端**：`MockApi` 仅前端。真实注册/登录/结账需落地 `HttpApi` + 服务端。
- [ ] **支付**：结账为 mock，未接 Stripe/PayPal。
- [ ] **法律页**：隐私/退款/条款为 CO 合规模板草稿，**必须经科罗拉多执业律师审阅**后方可上线。
- [ ] **SEO/元数据**：可补充 `metadata`、sitemap、OG 图。
- [ ] **测试**：尚无单元测试/构建守卫（仅 `npm run build` 验证）。
- [ ] **可访问性**：基础达标，可进一步做键盘/读屏审计。

---

## 8. 在新对话框继续工作的提示词（可直接复制粘贴）

> 把下面整段复制到新的 Codex / 对话窗口即可无缝接手。

````markdown
我在做一个叫 **Driftline** 的纯静态电商前端（Next.js 14 App Router，`output:'export'`），
项目根目录是 `web14/`。这是第 14 个独立站，品类是高端钓鱼生活方式用品
（鱼线收纳、鱼钩盒、路亚收纳、工具、渔具包、防水装备、电子小配件；不含鱼竿鱼轮）。

当前已完成：
- 全部页面与组件（首页/shop/商品详情/购物车/结账/账户/about/隐私/退款/条款/404）
- 状态管理用 Zustand（cart/auth/ui，persist 到 localStorage）
- 数据层用单接口 `ApiClient`（src/lib/api/types.ts），
  当前实现 `MockApi`（src/lib/api/mock.ts，localStorage 鉴权 + 内存商品库），
  入口在 src/lib/api/client.ts（`export const api = new MockApi()`）
- 52 个 SKU（26 基础款 × 2 色），商品数据在 src/lib/data/products.ts
- 商品图为离线 SVG 占位图（src/lib/data/placeholder.ts）
- 已成功 `npm run build` 导出到 out/
- 设计令牌见 src/tailwind.config.ts（ink/ember/amber/moss/bone/ivory/muted/line），
  字体 Fraunces + Inter
- 后端对接契约见 docs/api-contract.md（保留 REST 端点 + 切换步骤）

已确认决策：配色 A·Obsidian & Ember，品牌 Driftline，Next.js 静态导出，不抓竞品数据，
法律页走科罗拉多州合规模板但需律师审阅。

请先阅读 docs/HANDOFF.md、docs/api-contract.md、docs/design-spec.md 和 src/lib/api 目录，
确认你理解了现有架构。然后（在我下一步指令下）继续下面的工作之一：
1) 把占位图替换为真实 royalty-free 商品/场景图；
2) 实现 HttpApi 对接真实后端（按 api-contract.md）；
3) 接入 Stripe/PayPal 真实支付；
4) 补充 SEO/metadata/sitemap；
5) 完善法律页并经 CO 律师审阅后的定稿。
先别乱改架构，等我给具体任务。
````

---

## 9. 验证当前构建

```bash
npm run build && ls out/            # 应看到 404/ about/ account/ cart/ checkout/
                                    # privacy/ product/(52页) refund/ shop/ terms/ index.html
```

---

## 10. Cinematic Expedition 重设计交接（2026-07-17）

Driftline 已从原有通用电商视觉升级为 **Cinematic Expedition**：以 Obsidian、Bone、Moss 与 Ember 构成低饱和户外编辑风格，保留 Fraunces + Inter 字体组合，并通过大幅实景影像、克制的排版层级和高对比行动按钮建立高端钓鱼生活方式品牌感。

### 已实施

- 首页、全局导航、页脚、购物车抽屉、商店发现体验及共享组件已按新方向重构。
- 商品目录仍保留 **52 个可购买 SKU**，但列表展示按款式归并为 **26 个产品系统**；颜色切换会准确指向并加入对应 SKU。
- 商品卡和主要编辑区使用仓库内的本地 WebP 图片，不再依赖运行时远程图片或离线 SVG 占位图。资产来源与使用说明记录在 `public/images/driftline/PROVENANCE.md`。
- 图片政策：仅使用已获授权、royalty-free 或为本项目生成并保存到仓库的资产；不抓取竞品图片，不在生产界面使用伪造占位图、CSS 绘图或内联 SVG 商品图。
- 响应式覆盖手机、平板和桌面：移动端采用单列/双列与筛选抽屉，桌面端采用更宽的编辑式网格和常驻筛选控制。
- 导航菜单、购物车和筛选抽屉使用可访问 dialog 语义，支持初始焦点、焦点陷阱、Escape 关闭、焦点恢复、背景滚动锁定及断点清理。
- 共享交互遵守 `prefers-reduced-motion`；主要图标使用 Lucide，交互目标按至少 44px 设计。
- 已加入 Vitest + Testing Library 测试基础设施。

### 架构边界未改变

- 仍为 Next.js 14 App Router，`output: 'export'`，构建结果输出到 `out/`。
- UI 仍只依赖 `ApiClient`；当前入口仍为 `MockApi`。`docs/api-contract.md` 中的 REST 契约和切换方式未变。
- Zustand 的 cart/auth/ui 与 localStorage 持久化结构仍为现有实现。

### 验证命令

```bash
npm test
npm run build
```

提交前还应至少手动检查 `/`、`/shop`、任一 `/product/[id]`、购物车和结账流程在 390px、768px、1440px 宽度下的布局、键盘操作与横向溢出。

### 明确未完成

- **真实 API**：尚未实现 `HttpApi`，注册、登录、商品与结账仍由 `MockApi` 提供。
- **真实支付**：Stripe / PayPal 尚未接入；当前支付与订单确认仍为 mock 流程。
- **Newsletter**：订阅界面尚未接入邮件服务或营销平台。
- **法律定稿**：隐私、退款与条款仍是科罗拉多州合规模板，发布前必须由 CO 执业律师审阅并确认。
- **部署级运营配置**：真实域名、分析、邮件、支付密钥与生产 API 环境变量不在本次视觉重设计范围内。

## 11. 多来源采购候选导入（2026-07-18）

- 在原有 52 个 Driftline 概念 SKU 之外追加了 8 个真实品牌采购候选，当前目录共 60 个可展示记录、34 个产品系统。
- 来源不再仅限 Open Icecat：工具分类已改用 New Zealand Strike Indicator 公开经销商资源中的钓鱼专用 Tool Kit，替换适配性较弱的通用检查灯。
- 候选覆盖全部 7 个站内分类；其中 Leitz 两款为跨场景收纳适配，文案明确说明其原始用途和限制，不宣称为原厂钓鱼产品。
- 商品身份、GTIN、厂商型号、来源 URL 和适用的目录标识保存在 `attributes`；售价是计划零售价，库存是建议首批采购量，均不是供应商报价或现货承诺。
- 商品图已下载到 `public/images/driftline/products/icecat/` 和 `public/images/driftline/products/dealer/`，没有远程热链；来源与使用边界记录在 `public/images/driftline/ASSET-SOURCES.md`。
- 采购前必须逐项核对供应商授权、到岸成本、MOQ、区域保修、实际库存和产品适配性。

---

## 12. Production commerce gate (2026-07-19)

Run these checks before every production build:

```bash
npm run commerce:test
npm run commerce:validate
```

Preview mode may pass with warnings. Production mode fails until all required
operational values are real and complete.

Required production environment variables:

```text
NEXT_PUBLIC_SITE_MODE=production
NEXT_PUBLIC_COMPANY_LEGAL_NAME
NEXT_PUBLIC_COMPANY_ADDRESS
NEXT_PUBLIC_SUPPORT_EMAIL
NEXT_PUBLIC_PRIVACY_EMAIL
NEXT_PUBLIC_ACCESSIBILITY_EMAIL
NEXT_PUBLIC_SUPPORT_PHONE
NEXT_PUBLIC_LEGAL_REVIEWED=true
NEXT_PUBLIC_LIVE_PAYMENTS_ENABLED=true
NEXT_PUBLIC_DESTINATION_TAX_ENABLED=true
```

Optional-service disclosure flags default to `false`:

```text
NEXT_PUBLIC_ANALYTICS_ENABLED
NEXT_PUBLIC_MARKETING_EMAIL_ENABLED
NEXT_PUBLIC_TARGETED_ADVERTISING_ENABLED
```

Final launch checklist:

- Have a Colorado-licensed attorney approve the final legal entity, venue,
  privacy, returns, shipping, and contact language, then set
  `NEXT_PUBLIC_LEGAL_REVIEWED=true`.
- Connect a real payment provider, complete test and live transactions, confirm
  the methods actually available, then enable the live-payment flag.
- Use destination-aware sales-tax calculation; never restore a flat Colorado
  tax percentage.
- Replace planning inventory with a supplier or warehouse source of truth.
- Confirm manufacturer/dealer media authorization for public commercial use.
- Verify the legal name, mailing address, support, privacy, accessibility, and
  phone details in the rendered production export.
- Re-run catalog validation, commerce validation, the full test suite, and the
  static export.
