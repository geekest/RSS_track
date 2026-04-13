# 📰 AI 新闻聚合 CLI 工具

一个用 TypeScript 构建的 CLI 工具，从多个 RSS 源实时抓取新闻，使用 Claude AI 进行智能分类和标签提取，生成每日新闻日报。

## 📋 功能特性

- 🌐 **多源聚合**：从少数派、极客公园、虎嗅网实时抓取最新文章
- ⏰ **24小时过滤**：自动筛选过去24小时内发布的文章
- 🤖 **AI 智能分类**：使用 Claude 3 对文章进行分类（技术/产品/创意/商业/其他）和标签提取
- 📄 **Markdown 输出**：生成格式精美的日报，保存到 `Daily Output/` 目录
- 🔄 **双模运行**：支持手动执行和定时自动运行

## 🚀 快速开始

### 前置要求

- Node.js 18+
- npm 或 yarn
- Deepseek API Key（从 [platform.deepseek.com](https://platform.deepseek.com) 获取）

### 安装

1. **克隆或进入项目目录**
```bash
cd /Users/WANGHONGWEI/Claude/RSS_track
```

2. **安装依赖**
```bash
npm install
```

3. **配置 API Key**
```bash
# 复制 .env.example 为 .env
cp .env.example .env

# 编辑 .env 文件，填入你的 DEEPSEEK_API_KEY
DEEPSEEK_API_KEY=sk_...your_deepseek_key_here...
```

### 使用方法

#### 立即生成日报
```bash
npm run generate
# 或者
npx tsx src/index.ts --generate
```

#### 定时每天早上 8 点运行
```bash
npm run schedule
# 或者指定自定义时间
npx tsx src/index.ts --schedule "0 8 * * *"
```

Cron 表达式格式：`分 时 日 月 周`
- `0 8 * * *` - 每天早上 8 点
- `0 */6 * * *` - 每6小时一次
- `0 9-17 * * 1-5` - 工作日 9-17 点每小时

#### 测试 API 连接
```bash
npx tsx src/index.ts --test
```

#### 查看帮助
```bash
npx tsx src/index.ts --help
```

## 📁 项目结构

```
RSS_track/
├── src/
│   ├── index.ts           # CLI 入口和命令解析
│   ├── fetcher.ts         # RSS 源抓取逻辑
│   ├── parser.ts          # 文章解析和24h过滤
│   ├── ai.ts              # Claude API 分类和标签
│   ├── formatter.ts       # Markdown 格式化
│   ├── report.ts          # 日报生成流程
│   └── scheduler.ts       # 定时任务管理
├── Daily Output/          # 生成的日报输出目录
├── package.json
├── tsconfig.json
├── .env                   # API Key 配置（需自行创建）
└── .env.example          # 配置示例
```

## 📖 核心工作流

```
CLI 启动
  ↓
1. 并发抓取三个 RSS 源 📡
  ↓
2. 解析 XML，提取文章信息
  ↓
3. 筛选过去 24 小时的文章
  ↓
4. 调用 Claude API 分类和打标签 🤖
  ↓
5. 按分类分组，格式化为 Markdown
  ↓
6. 保存到 Daily Output/YYYY-MM-DD.md ✅
```

## 📝 输出示例

生成的日报格式示例（`Daily Output/2026-04-11.md`）：

```markdown
# 📰 AI 新闻日报 2026-04-11

## 📌 今日概览
- 总文章数：**12** 篇
- 信息来源：少数派、极客公园、虎嗅网
- 生成时间：2026-04-11 10:30:45 UTC

---

## 技术 (5 篇)

1. **Anthropic 发布 Claude 3 最新版本**
   - 来源：极客公园 | 时间：09:45 | 标签：#AI #模型
   - [阅读全文](https://example.com/article)

2. **开源 AI 框架对比分析**
   - 来源：少数派 | 时间：08:30 | 标签：#开源 #开发
   - [阅读全文](https://example.com/article)

...
```

## 🔑 API 成本优化

- 单次分类约消耗少量 tokens（Deepseek 价格较便宜）
- 日均 50 篇文章成本更低
- 可根据需要调整分类频率或使用缓存

## 🔐 安全注意事项

- ✅ API Key 存储在 `.env` 文件中
- ✅ `.env` 已添加到 `.gitignore`，不会提交到 Git
- ✅ 不要在代码中硬编码 API Key
- ✅ 定期在 Deepseek 平台轮换 API Key

## 🐛 故障排除

### 问题：npm install 失败
```bash
npm install --legacy-peer-deps
```

### 问题：API 连接失败
```bash
# 验证 Deepseek API Key 是否正确
npx tsx src/index.ts --test

# 检查网络连接
ping api.deepseek.com
```

### 问题：没有 RSS 文章
- 检查网络连接是否正常
- 验证 RSS 源 URL 是否可访问
- 查看是否有超过 24 小时的限制

## 🚀 后续增强

- [ ] 邮件通知（订阅者发送日报）
- [ ] 数据库存储（历史查询和统计）
- [ ] Web 界面查看日报
- [ ] 热门标签云可视化
- [ ] 多语言支持
- [ ] 自定义 RSS 源配置

## 📄 许可证

MIT

## 👨‍💻 开发者

Created with ❤️ using TypeScript, Deepseek AI, and Node.js

---

有问题？查看 GitHub Issues 或提交 Pull Request！
