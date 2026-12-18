import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  Bot,
  Send,
  User,
  Sparkles,
  FileText,
  MessageSquare,
  Plus,
  LoaderCircle,
  ArrowUpRight,
} from "lucide-react";

import toast from "react-hot-toast";

import assistantService from "../services/assistantService";

const suggestedQuestions = [
  "How many paid sick days do full-time employees receive?",
  "What is the company's maternity leave policy?",
  "How many paid holidays do employees receive?",
  "What benefits are mentioned in the HR policy?",
];

export default function Assistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const handleSend = async (question = input) => {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) return;

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedQuestion,
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await assistantService.askQuestion(trimmedQuestion);

      const assistantMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.answer,
        sources: response.sources || [],
      };

      setMessages((previous) => [...previous, assistantMessage]);
    } catch (error) {
      console.error("Assistant API Error:", error);

      toast.error(
        error.response?.data?.detail ||
          "Unable to get a response. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    if (loading) return;

    setMessages([]);
    setInput("");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-[calc(100vh-2rem)] min-h-[600px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200">
            <Bot size={23} />
          </div>

          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              HirePilot AI
            </h1>

            <div className="mt-0.5 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <p className="text-xs text-slate-500">AI Recruitment Assistant</p>
            </div>
          </div>
        </div>

        <button
          onClick={handleNewChat}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={17} />
          <span className="hidden sm:inline">New chat</span>
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto bg-slate-50/60 px-4 py-6 sm:px-8">
        <div className="mx-auto flex max-w-4xl flex-col gap-6">
          {/* Welcome Screen */}
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex min-h-[420px] flex-col items-center justify-center text-center"
            >
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-200">
                <Sparkles size={30} />
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                How can I help you today?
              </h2>

              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
                Ask questions about HR policies and recruitment. I'll search
                your available documents and provide answers with source
                references.
              </p>

              {/* Suggested Questions */}
              <div className="mt-9 grid w-full gap-3 sm:grid-cols-2">
                {suggestedQuestions.map((question, index) => (
                  <motion.button
                    key={question}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                    onClick={() => handleSend(question)}
                    disabled={loading}
                    className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md disabled:opacity-50"
                  >
                    <MessageSquare
                      size={18}
                      className="mt-0.5 shrink-0 text-indigo-500"
                    />

                    <span className="flex-1 text-sm leading-5 text-slate-600 group-hover:text-indigo-600">
                      {question}
                    </span>

                    <ArrowUpRight
                      size={16}
                      className="shrink-0 text-slate-400 group-hover:text-indigo-500"
                    />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Conversation Messages */}
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${
                  message.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                {/* Avatar */}
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    message.role === "user"
                      ? "bg-slate-200 text-slate-600"
                      : "bg-indigo-600 text-white"
                  }`}
                >
                  {message.role === "user" ? (
                    <User size={18} />
                  ) : (
                    <Bot size={19} />
                  )}
                </div>

                {/* Message */}
                <div
                  className={`max-w-[85%] sm:max-w-[75%] ${
                    message.role === "user" ? "text-right" : "text-left"
                  }`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "rounded-tr-sm bg-indigo-600 text-white"
                        : "rounded-tl-sm border border-slate-200 bg-white text-slate-700 shadow-sm"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>

                  {/* Sources */}
                  {message.role === "assistant" &&
                    message.sources?.length > 0 && (
                      <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                          <FileText size={15} className="text-indigo-500" />
                          Sources
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {message.sources.map((source, index) => (
                            <div
                              key={`${source.source}-${source.page}-${index}`}
                              className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600"
                            >
                              <FileText size={13} className="text-indigo-500" />

                              <span>{source.source}</span>

                              <span className="text-slate-400">
                                Page {source.page}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Loading Indicator */}
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Bot size={19} />
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                <LoaderCircle
                  size={16}
                  className="animate-spin text-indigo-600"
                />
                HirePilot AI is thinking...
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="border-t border-slate-100 bg-white px-4 py-4 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-end gap-3 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm transition focus-within:border-indigo-300 focus-within:ring-4 focus-within:ring-indigo-50">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask HirePilot AI anything..."
              rows={1}
              disabled={loading}
              className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-50"
            />

            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </div>

          <p className="mt-2 text-center text-xs text-slate-400">
            HirePilot AI can make mistakes. Verify important information against
            source documents.
          </p>
        </div>
      </div>
    </div>
  );
}
