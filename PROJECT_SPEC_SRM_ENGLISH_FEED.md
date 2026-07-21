# SRM English Feed — 项目概要

## 1. 项目定位

这是一个面向个人使用的 **专业英语口语练习 PWA**。

核心定位不是课程、题库网站或聊天机器人，而是：

> TikTok for Professional English

用户打开后，不需要输入 Prompt，不需要选择课程，也不需要决定今天学什么。系统直接展示一个真实业务问题，用户回答后获得简洁反馈，然后继续下一题。

当前内容领域以 **SRM（Supplier Relationship Management）及采购业务英语** 为主。

---

## 2. 核心使用场景

用户在打车、排队、通勤等碎片时间打开 iPhone 主屏幕上的 Web App。

核心流程：

1. 打开应用。
2. 直接看到一道英文业务问题。
3. 输入英文回答。
4. 点击获取反馈。
5. 查看更正确、更自然的商务表达。
6. 点击或滑动进入下一题。

最终目标流程将扩展为：

1. 查看问题。
2. 点击录音。
3. 用英文回答。
4. 语音自动转成英文文本。
5. 文本发送给大模型。
6. 返回纠错和自然表达。
7. 进入下一题。

---

## 3. 第一阶段目标

第一阶段只验证核心交互和线上部署。

必须实现：

- 可在电脑和 iPhone Safari 打开。
- 可部署到 Cloudflare Pages。
- 支持添加到 iPhone 主屏幕。
- 打开后直接显示问题，不出现欢迎页。
- 用户可以输入英文回答。
- 点击 `Get Feedback` 后显示预设反馈。
- 可以切换下一题。
- 使用本地 JSON 保存示例题目。
- 使用 localStorage 保存当前题目和未提交的输入。
- 支持基础 PWA 能力。

第一阶段不接入任何真实 AI 服务。

---

## 4. 明确不做的功能

第一阶段不要实现以下功能：

- OpenAI API
- 其他大模型 API
- 语音录音
- Speech-to-Text
- 登录注册
- 用户账号
- 数据库
- 云端同步
- 收藏
- 学习统计
- 积分和签到
- 排行榜
- 推荐算法
- 推送通知
- 聊天记录
- ChatGPT 式对话框
- 后台管理系统

避免过度设计。

---

## 5. 产品交互原则

产品必须遵循以下固定流程：

> Question → Answer → Feedback → Next Question

不要设计成聊天机器人。

禁止出现：

- “How can I help you today?”
- 空白聊天输入框
- 对话气泡
- 历史会话列表
- 用户主动输入学习目标的首页
- 课程选择页面

打开应用后应立即进入练习。

---

## 6. 第一阶段页面结构

整个应用第一阶段只需要一个主页面。

### 6.1 问题区域

显示：

- 模块名称
- 场景提示，例如 `Customer asks`
- 英文问题

示例：

```text
Supplier Qualification

Customer asks

What happens when a supplier's certificate expires?
```

### 6.2 回答区域

提供多行文本输入框。

Placeholder：

```text
Type your answer in English...
```

主要按钮：

```text
Get Feedback
```

### 6.3 反馈区域

点击按钮后展示：

1. `Your Answer`
2. `Corrected Version`
3. `Natural Business Version`
4. `Main Improvement`
5. `Useful Expression`
6. 中文含义

### 6.4 下一题

提供：

```text
Next Question
```

第一阶段点击按钮切换即可，不必实现真正的 TikTok 上下滑。

---

## 7. 示例数据结构

在以下文件中维护问题：

```text
/public/questions.json
```

建议结构：

```json
[
  {
    "id": "supplier-qualification-001",
    "module": "Supplier Qualification",
    "promptLabel": "Customer asks",
    "question": "What happens when a supplier's certificate expires?",
    "corrected": "If a supplier's certificate expires, the supplier may be restricted from processing new orders.",
    "natural": "If a supplier's certificate expires, the system can issue a reminder, restrict new transactions, or trigger a requalification process, depending on the procurement policy.",
    "mainImprovement": "Use the present simple when explaining a general business rule.",
    "expression": "trigger a requalification process",
    "meaning": "触发重新认证流程"
  }
]
```

第一阶段先准备 10 道左右的示例题即可。

题库内容后续会单独梳理，因此不要把题库写死在组件代码中。

---

## 8. 技术栈

推荐使用：

- React
- Vite
- TypeScript
- CSS 或轻量 CSS Modules
- `vite-plugin-pwa`
- localStorage
- Cloudflare Pages

避免引入：

- Redux
- Next.js
- 大型 UI 组件库
- 复杂状态管理框架
- 后端服务
- 数据库

项目应保持轻量、易读、易修改。

---

## 9. 建议代码结构

```text
src/
├── components/
│   ├── QuestionCard.tsx
│   ├── AnswerInput.tsx
│   └── FeedbackCard.tsx
├── services/
│   └── feedbackService.ts
├── types/
│   └── question.ts
├── App.tsx
├── main.tsx
└── styles.css

public/
├── questions.json
├── manifest.webmanifest
└── icons/
```

`feedbackService.ts` 第一阶段只读取当前题目的预设反馈。

后续应能方便替换为：

```text
POST /api/feedback
```

不要让组件直接依赖未来的大模型实现。

---

## 10. 本地存储

使用 localStorage 保存：

- 当前题目的 ID 或索引
- 当前尚未提交的英文回答
- 可选：最近浏览过的题目 ID

刷新页面后恢复。

不需要保存真实反馈历史。

---

## 11. UI 风格

目标风格：

- 简洁
- 现代
- 接近 iPhone 原生应用
- 大量留白
- 卡片式布局
- 清晰的大字号
- 圆角按钮
- 适合单手操作
- 移动端优先

不要做成：

- 企业后台管理系统
- 英语考试页面
- 传统在线课程网站
- 多邻国式游戏界面
- ChatGPT 聊天界面

建议：

- 页面最大宽度约 600px
- 手机上接近全屏
- 主操作按钮位于拇指容易点击的位置
- 反馈内容不要一次堆得过密
- 支持浅色模式即可，深色模式不是第一阶段要求

---

## 12. PWA 要求

必须支持：

- Manifest
- Service Worker
- HTTPS 环境下安装
- Safari 添加到主屏幕
- `display: standalone`
- 合理的应用名称和图标
- 基础静态资源缓存

应用名称：

```text
SRM English Feed
```

短名称：

```text
SRM English
```

不要要求 Apple 开发者账号。

---

## 13. Cloudflare Pages 部署要求

项目必须支持：

```bash
npm install
npm run dev
npm run build
```

`npm run build` 应输出：

```text
dist/
```

Cloudflare Pages 配置：

```text
Framework preset: Vite
Build command: npm run build
Build output directory: dist
```

项目不得依赖传统服务器。

README 必须包含两种部署方式：

### 方式一：Cloudflare Pages 直接连接 GitHub

说明：

1. 将代码提交到 GitHub。
2. 在 Cloudflare Pages 创建项目。
3. 连接 GitHub 仓库。
4. 设置构建命令。
5. 部署。
6. 获取 `pages.dev` 地址。

### 方式二：本地构建后上传

说明：

1. 执行 `npm run build`。
2. 上传 `dist` 文件夹到 Cloudflare Pages Direct Upload。
3. 获取公开网址。

---

## 14. iPhone 验收方式

部署成功后，应能完成：

1. 使用 iPhone Safari 打开公开网址。
2. 页面正常显示。
3. 输入英文回答。
4. 点击 `Get Feedback`。
5. 查看反馈。
6. 点击 `Next Question`。
7. 点击 Safari 分享按钮。
8. 选择“添加到主屏幕”。
9. 从主屏幕图标重新打开。
10. 页面以 standalone 模式运行，尽量不显示普通 Safari 地址栏。

---

## 15. 第一阶段验收标准

满足以下条件即可视为第一阶段完成：

- [ ] `npm install` 成功
- [ ] `npm run dev` 成功
- [ ] `npm run build` 成功
- [ ] Cloudflare Pages 部署成功
- [ ] iPhone Safari 可以访问
- [ ] 可添加到主屏幕
- [ ] 首屏直接显示问题
- [ ] 输入回答后能显示模拟反馈
- [ ] 下一题可以正常切换
- [ ] 刷新后恢复当前输入和题目
- [ ] 题目来自独立 JSON 文件
- [ ] 没有聊天机器人界面
- [ ] README 部署步骤清楚

---

## 16. 后续阶段预留

第一阶段完成后，再按以下顺序扩展。

### 第二阶段：真实大模型反馈

流程：

```text
文本回答
→ Cloudflare Worker
→ LLM API
→ 返回结构化 JSON 反馈
```

大模型返回建议结构：

```json
{
  "corrected": "...",
  "natural": "...",
  "mainIssue": "...",
  "expressions": [
    {
      "phrase": "...",
      "meaning": "..."
    }
  ]
}
```

API Key 必须保存在 Cloudflare Worker 环境变量中，不能放在前端。

### 第三阶段：语音转文字

流程：

```text
浏览器录音
→ 上传短音频
→ Speech-to-Text
→ 显示英文转写
→ 用户可修改
→ 提交大模型反馈
```

必须先显示转写文本，允许用户修改，再提交点评。

### 第四阶段：Feed 体验

可能增加：

- 上下滑切题
- 收藏表达
- 本地历史
- 错题回访
- 反馈逐层展开

### 第五阶段：个性化推荐

记录用户常见问题，例如：

- 冠词
- 时态
- 介词
- 第三人称单数
- 过度使用 `can`
- 商务词汇不自然
- 审批、权限、例外场景表达不足

根据薄弱点生成后续问题。

---

## 17. 给 Codex 的执行要求

请基于本文件直接创建完整项目。

执行时：

1. 优先完成可以实际运行和部署的版本。
2. 不要擅自增加产品范围。
3. 不要接入任何收费 API。
4. 不要要求用户补充题库。
5. 可以自行创建 10 道占位示例题。
6. 完成后运行构建并修复错误。
7. 输出清晰的 README。
8. 保证项目适合后续加入 Cloudflare Worker、语音转写和大模型反馈。
9. 保持代码简单，避免为了“架构完整”而过度抽象。
10. 不要把产品做成聊天机器人。
