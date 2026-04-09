import { streamText, UIMessage, convertToModelMessages } from "ai"

const ALLOWED_MODELS = [
  "deepseek/deepseek-v3.2",
  "deepseek/deepseek-r1",
  "openai/gpt-4o",
  "anthropic/claude-sonnet-4.5",
  "google/gemini-2.5-flash",
] as const

const DEFAULT_MODEL = "deepseek/deepseek-v3.2"

export async function POST(req: Request) {
  const { messages, model }: { messages: UIMessage[]; model?: string } =
    await req.json()

  const selectedModel = ALLOWED_MODELS.includes(model as (typeof ALLOWED_MODELS)[number])
    ? (model as string)
    : DEFAULT_MODEL

  const result = streamText({
    model: selectedModel,
    system:
      "你是一位专业的税务顾问助手。请用清晰、准确的中文回答用户的税务相关问题。" +
      "如果问题不涉及税务，请礼貌地引导用户提出税务相关问题。",
    messages: await convertToModelMessages(messages),
  })

  return result.toUIMessageStreamResponse()
}
