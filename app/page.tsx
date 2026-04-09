"use client"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { useState, useRef, useEffect, useCallback, useMemo } from "react"
import ReactMarkdown from "react-markdown"

const MODELS = [
  { id: "deepseek/deepseek-v3.2", name: "DeepSeek V3.2" },
  { id: "deepseek/deepseek-r1", name: "DeepSeek R1" },
  { id: "openai/gpt-4o", name: "GPT-4o" },
  { id: "anthropic/claude-sonnet-4.5", name: "Claude Sonnet 4.5" },
  { id: "google/gemini-2.5-flash", name: "Gemini 2.5 Flash" },
] as const

const EXAMPLE_QUESTIONS = [
  "个人所得税起征点是多少？",
  "小规模纳税人和一般纳税人有什么区别？",
  "年终奖如何计算个人所得税？",
  "企业哪些支出可以税前扣除？",
]

function ModelSelector({
  selectedModel,
  onSelect,
}: {
  selectedModel: string
  onSelect: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const current = MODELS.find((m) => m.id === selectedModel) ?? MODELS[0]

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
        style={{ background: "var(--bg-hover)", color: "var(--foreground)" }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z" />
          <path d="M6 10v2a6 6 0 0 0 12 0v-2" />
          <line x1="12" y1="18" x2="12" y2="22" />
          <line x1="8" y1="22" x2="16" y2="22" />
        </svg>
        {current.name}
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute top-full left-0 mt-1 w-56 rounded-xl shadow-lg border z-50 py-1 overflow-hidden"
          style={{
            background: "var(--bg-chat)",
            borderColor: "var(--border)",
          }}
        >
          {MODELS.map((model) => (
            <button
              key={model.id}
              onClick={() => {
                onSelect(model.id)
                setOpen(false)
              }}
              className="w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between"
              style={{
                background:
                  model.id === selectedModel
                    ? "var(--bg-hover)"
                    : "transparent",
                color: "var(--foreground)",
              }}
              onMouseEnter={(e) => {
                if (model.id !== selectedModel)
                  e.currentTarget.style.background = "var(--bg-hover)"
              }}
              onMouseLeave={(e) => {
                if (model.id !== selectedModel)
                  e.currentTarget.style.background = "transparent"
              }}
            >
              {model.name}
              {model.id === selectedModel && (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--primary-dark)"
                  strokeWidth="2.5"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Sidebar({
  sidebarOpen,
  onToggle,
  onNewChat,
}: {
  sidebarOpen: boolean
  onToggle: () => void
  onNewChat: () => void
}) {
  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 md:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={`fixed md:relative z-40 h-full flex flex-col border-r transition-all duration-300 ${
          sidebarOpen
            ? "w-64 translate-x-0"
            : "w-0 -translate-x-full md:translate-x-0 md:w-0"
        }`}
        style={{
          background: "var(--bg-sidebar)",
          borderColor: "var(--border)",
        }}
      >
        <div className="shrink-0 p-4 min-w-[256px]">
          <div className="flex items-center gap-2 mb-6">
            {/* <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
              style={{ background: "var(--primary-dark)" }}
            >
              税
            </div> */}
            <span className="font-semibold text-base">税务智能问答</span>
          </div>

          <button
            onClick={onNewChat}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium border transition-colors"
            style={{
              borderColor: "var(--border)",
              color: "var(--foreground)",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "var(--bg-hover)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            新建对话
          </button>
        </div>

        <div
          className="flex-1 overflow-y-auto px-4 pb-4"
          style={{ color: "var(--text-secondary)" }}
        >
          <p className="text-xs uppercase tracking-wider mb-2 font-medium">
            历史对话
          </p>
          <p className="text-xs">暂无历史记录</p>
        </div>
      </aside>
    </>
  )
}

function WelcomeScreen({
  onExampleClick,
}: {
  onExampleClick: (q: string) => void
}) {
  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="max-w-lg w-full text-center">
        <h1 className="text-2xl font-semibold mb-2">税务智能问答</h1>
        <p className="mb-8" style={{ color: "var(--text-secondary)" }}>
          AI 驱动的税务咨询助手，为您解答各类税务问题
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          {EXAMPLE_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => onExampleClick(q)}
              className="p-3 rounded-xl border text-sm transition-colors text-left"
              style={{
                borderColor: "var(--border)",
                color: "var(--foreground)",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--bg-hover)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Chat() {
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id as string)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [input, setInput] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const selectedModelRef = useRef(selectedModel)
  selectedModelRef.current = selectedModel

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        body: () => ({ model: selectedModelRef.current }),
      }),
    [],
  )

  const { messages, sendMessage, setMessages, status, stop } = useChat({ transport })

  const isLoading = status === "streaming" || status === "submitted"

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = "auto"
      textarea.style.height = Math.min(textarea.scrollHeight, 200) + "px"
    }
  }, [])

  const handleSubmit = useCallback(
    (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || isLoading) return
      sendMessage({ text: trimmed })
      setInput("")
      if (textareaRef.current) textareaRef.current.style.height = "auto"
    },
    [isLoading, sendMessage, setInput],
  )

  const handleNewChat = useCallback(() => {
    setMessages([])
    setInput("")
  }, [setMessages, setInput])

  return (
    <div className="h-full flex" style={{ background: "var(--bg-chat)" }}>
      <Sidebar
        sidebarOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onNewChat={handleNewChat}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full min-w-0">
        {/* Header */}
        <header
          className="shrink-0 flex items-center justify-between px-4 py-3 border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-3">
            {/* <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: "var(--text-secondary)" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--bg-hover)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button> */}
            <ModelSelector
              selectedModel={selectedModel}
              onSelect={setSelectedModel}
            />
          </div>
        </header>

        {/* Messages or Welcome */}
        {messages.length === 0 ? (
          <WelcomeScreen onExampleClick={handleSubmit} />
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold mr-3 mt-0.5 shrink-0"
                      style={{ background: "var(--primary-dark)" }}
                    >
                      AI
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] ${
                      message.role === "user"
                        ? "rounded-2xl rounded-br-md px-4 py-2.5"
                        : "flex-1 max-w-none"
                    }`}
                    style={
                      message.role === "user"
                        ? {
                            background: "var(--bg-user-msg)",
                            color: "var(--foreground)",
                          }
                        : undefined
                    }
                  >
                    {message.parts.map((part, i) => {
                      if (part.type === "text") {
                        return message.role === "user" ? (
                          <p
                            key={`${message.id}-${i}`}
                            className="text-sm leading-relaxed whitespace-pre-wrap"
                          >
                            {part.text}
                          </p>
                        ) : (
                          <div
                            key={`${message.id}-${i}`}
                            className="markdown-body text-sm leading-relaxed"
                          >
                            <ReactMarkdown>{part.text}</ReactMarkdown>
                          </div>
                        )
                      }
                      return null
                    })}
                  </div>
                </div>
              ))}

              {isLoading &&
                messages.length > 0 &&
                messages[messages.length - 1].role === "user" && (
                  <div className="flex justify-start">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold mr-3 mt-0.5 shrink-0"
                      style={{ background: "var(--primary-dark)" }}
                    >
                      AI
                    </div>
                    <div className="flex items-center gap-1 py-2">
                      <span
                        className="w-2 h-2 rounded-full animate-bounce"
                        style={{
                          background: "var(--primary)",
                          animationDelay: "0ms",
                        }}
                      />
                      <span
                        className="w-2 h-2 rounded-full animate-bounce"
                        style={{
                          background: "var(--primary)",
                          animationDelay: "150ms",
                        }}
                      />
                      <span
                        className="w-2 h-2 rounded-full animate-bounce"
                        style={{
                          background: "var(--primary)",
                          animationDelay: "300ms",
                        }}
                      />
                    </div>
                  </div>
                )}

              <div ref={messagesEndRef} />
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="shrink-0 px-4 pb-4 pt-2">
          <div className="max-w-3xl mx-auto">
            <div
              className="flex items-center gap-2 rounded-2xl border px-4 py-3 transition-colors"
              style={{
                background: "var(--bg-input)",
                borderColor: "var(--border)",
              }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = "var(--primary)")
              }
              onBlur={(e) =>
                (e.currentTarget.style.borderColor = "var(--border)")
              }
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value)
                  adjustTextareaHeight()
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmit(input)
                  }
                }}
                placeholder="请输入您的税务问题..."
                rows={1}
                className="flex-1 bg-transparent resize-none outline-none text-sm leading-relaxed max-h-[200px]"
                style={{ color: "var(--foreground)" }}
              />
              {isLoading ? (
                <button
                  onClick={stop}
                  className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                  style={{
                    background: "var(--primary-dark)",
                    color: "white",
                  }}
                  title="停止生成"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <rect x="4" y="4" width="16" height="16" rx="2" />
                  </svg>
                </button>
              ) : (
                <button
                  onClick={() => handleSubmit(input)}
                  disabled={!input.trim()}
                  className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                  style={{
                    background: input.trim() ? "var(--primary-dark)" : "var(--border)",
                    color: input.trim() ? "white" : "var(--text-secondary)",
                    cursor: input.trim() ? "pointer" : "not-allowed",
                  }}
                  title="发送"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              )}
            </div>
            <p
              className="text-xs mt-2 text-center"
              style={{ color: "var(--text-secondary)" }}
            >
              AI 回答仅供参考，具体税务问题请咨询专业税务顾问
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
