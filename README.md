# 税务智能问答

AI 驱动的税务问答助手，基于 Next.js + Vercel AI SDK 构建。

## 功能

- 类 DeepSeek 风格的现代化聊天界面（淡绿色主题）
- 支持多模型切换（DeepSeek V3.2 / R1、GPT-4o、Claude Sonnet 4.5、Gemini 2.5 Flash）
- AI 回复支持 Markdown 渲染
- 响应式设计，支持移动端
- 支持亮色 / 暗色模式

## 本地开发

```bash
# 安装依赖
pnpm install

# 配置环境变量
cp .env.local.example .env.local
# 编辑 .env.local，填入你的 AI Gateway API Key

# 启动开发服务器
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看效果。

## 环境变量

| 变量名 | 说明 |
|--------|------|
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway 的 API Key，用于调用各模型 |

## 部署到 Vercel

1. 将代码推送到 GitHub 仓库
2. 在 [Vercel Dashboard](https://vercel.com/new) 中导入该仓库
3. 在 Vercel 项目的 **Settings > Environment Variables** 中添加：
   - `AI_GATEWAY_API_KEY`：你的 AI Gateway API Key
4. 点击 Deploy 即可

> **注意**：`.env.local` 仅用于本地开发，不会被提交到 Git。部署时必须在 Vercel Dashboard 中手动配置环境变量。

## 技术栈

- [Next.js](https://nextjs.org/) 16
- [Vercel AI SDK](https://sdk.vercel.ai/) 6
- [Tailwind CSS](https://tailwindcss.com/) 4
- [React Markdown](https://github.com/remarkjs/react-markdown)
