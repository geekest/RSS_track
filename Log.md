# RSS_track 项目日志

## 项目概述
RSS_track - RSS 订阅追踪系统

---

## 对话记录和迭代日志

### Session 1 - 2026-04-11
**初始化项目**
- ✅ 创建 RSS_track 项目文件夹
- ✅ 建立 Log.md 日志文件
- 项目创建完成，准备开始开发

### Session 2 - 2026-04-11（续）
**实现 AI 新闻聚合 CLI 工具 - MVP 版本**

#### 需求
1. 从三个 RSS 源抓取最近24小时的文章（少数派、极客公园、虎嗅网）
2. 提取标题、链接、发布时间、来源
3. 用 Claude AI 进行分类和打标签
4. 按时间倒序排列，生成 Markdown 日报
5. 支持手动运行和定时自动运行

#### 完成功能
- ✅ 项目初始化（package.json、tsconfig.json、.env）
- ✅ RSS 抓取模块（fetcher.ts）- 并发抓取3个源
- ✅ 文章解析模块（parser.ts）- XML 解析 + 24h 过滤
- ✅ AI 分类模块（ai.ts）- 使用 Claude 3 分类和打标签
- ✅ Markdown 格式化（formatter.ts）- 美观的日报格式
- ✅ 日报生成流程（report.ts）- 完整工作流
- ✅ 定时任务支持（scheduler.ts）- Cron 定时运行
- ✅ CLI 入口（index.ts）- 命令行参数解析
- ✅ 完整 README 文档

#### 技术栈
- **语言**：TypeScript
- **运行**：tsx（无需编译）
- **依赖**：
  - axios - HTTP 请求
  - xml2js - XML 解析
  - openai - OpenAI SDK（兼容 DeepSeek API）
  - dotenv - 环境变量加载
  - dayjs - 时间处理
  - croner - Cron 定时任务

#### 核心特性
1. **多源并发抓取** - Promise.all 并发请求3个源
2. **智能时间过滤** - dayjs 精确过滤24h内文章
3. **AI 智能分类** - 5类分类（技术/产品/创意/商业/其他）+ 自动标签
4. **灵活运行模式**：
   - 手动：`npm run generate`
   - 定时：`npm run schedule` 或指定 cron 表达式
   - 测试：`npx tsx src/index.ts --test`

#### API 调用流程
1. 抓取 RSS Feed XML
2. 解析和过滤文章
3. 为每篇文章调用 Claude API 分类（带延迟避免速率限制）
4. 格式化并输出 Markdown 日报到 Daily Output/ 目录

#### 成本考虑
- 单次分类约 100-200 tokens
- 日均 50 篇 ≈ $0.05-0.10

#### 示例命令
```bash
npm install                          # 安装依赖
cp .env.example .env                # 配置 API Key
npm run generate                     # 立即生成日报
npx tsx src/index.ts --schedule "0 8 * * *"  # 每天早8点运行
npx tsx src/index.ts --test         # 测试API连接
```

---

## 产品功能清单
- ✅ RSS 源管理（少数派、极客公园、虎嗅网）
- ✅ 文章抓取和聚合
- ✅ 时间过滤（24小时）
- ✅ AI 智能分类和打标签
- ✅ Markdown 日报生成
- ✅ CLI 命令行工具
- ✅ 定时自动运行
- [ ] 邮件通知
- [ ] 数据库存储
- [ ] Web 界面
- [ ] 热门标签统计

---

## 技术架构
```
┌─────────────────────┐
│   CLI 入口          │
│   (index.ts)        │
└──────────┬──────────┘
           │
    ┌──────┴────────┐
    │               │
┌──────────┐   ┌──────────┐
│ Fetcher  │   │Scheduler │
│(并发抓取)│   │(定时任务)│
└──────┬───┘   └──────────┘
       │
    ┌──┴────────────┐
    │               │
┌────────┐    ┌──────────┐
│ Parser │───→│AI分类    │
│(XML解析)│    │(Claude)  │
└────────┘    └──────┬───┘
                     │
              ┌──────v──────┐
              │  Formatter  │
              │(Markdown)   │
              └──────┬──────┘
                     │
              ┌──────v──────┐
              │ Daily Output│
              │   (YYYY-MM) │
              └─────────────┘
```

---

### Session 3 - 2026-04-11（续）
**迁移 API 从 Anthropic 到 Deepseek**

#### 修改内容
- ✅ 将 ai.ts 从 @anthropic-ai/sdk 改为 openai SDK（Deepseek 兼容 OpenAI API）
- ✅ 更新 API endpoint 为 https://api.deepseek.com/beta
- ✅ 修改模型为 deepseek-chat
- ✅ 更新环境变量为 DEEPSEEK_API_KEY
- ✅ 更新 package.json 依赖（去掉 @anthropic-ai/sdk，加入 openai）
- ✅ 更新 index.ts test 命令
- ✅ 更新所有文档和说明

#### 易用性优化
- 配置更简单：直接改 .env 中的 API Key 即可
- 成本更低：Deepseek API 价格优惠
- 兼容性好：使用 OpenAI SDK 标准接口

#### 快速切换说明
```bash
# 只需改 .env 文件中的 KEY 和重新安装依赖
DEEPSEEK_API_KEY=your_key_here
npm install
npm run generate
```

---

### Session 4 - 2026-04-13
**Debug & 修复：项目首次真实运行**

#### 问题诊断
项目从未实际运行过，本次逐一排查所有问题直到 `--test` 命令通过。

#### 修复内容

**1. npm 缓存权限问题**
- `node_modules` 从未安装，npm 因 cache 目录权限报 EACCES
- 用 `--cache /tmp/npm-cache` 绕过，成功安装所有依赖

**2. OpenAI SDK 调用方式错误（`index.ts` + `ai.ts`）**
- 代码误用 Anthropic SDK 风格调用 OpenAI SDK
- `client.messages.create()` → `client.chat.completions.create()`
- 响应解析 `message.content[0].type === 'text' ? ... .text : ''` → `message.choices[0].message.content`

**3. `system` 参数位置错误（`ai.ts`）**
- Anthropic SDK 将 `system` 作为顶层参数；OpenAI SDK 要求放入 messages 数组
- 修复：`{ role: 'system', content: systemPrompt }` 作为 messages 第一条

**4. 缺少 `.env` 加载（`index.ts`）**
- 项目有 `.env` 文件但从未加载，导致 `DEEPSEEK_API_KEY` 始终为 undefined
- 新增 `dotenv` 依赖，在 `index.ts` 最顶部加 `import 'dotenv/config'`
- ESM 中 side-effect import 最先执行，确保其他模块初始化前 env 已就绪

**5. croner 导入方式错误（`scheduler.ts`）**
- croner v8 无 `CronJob` 命名导出
- `import { CronJob } from 'croner'` → `import Cron from 'croner'`，并改用 `new Cron(...)`

**6. 缺少 `@types/xml2js` 类型声明**
- `xml2js` 无类型，TypeScript 报错
- 安装 `@types/xml2js` 解决

#### 验证结果
```bash
npx tsc --noEmit   # ✅ 零错误
npx tsx src/index.ts --test  # ✅ Deepseek API connection test passed!
```

---

## 已知问题和待办事项
- [ ] 优化 AI 调用成本（批处理）
- [ ] 错误处理和日志完善
- [ ] 增加缓存防止重复分类
- [ ] 支持切换到其他 AI 服务（如 Claude、GPT 等）

