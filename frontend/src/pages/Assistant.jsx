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
  CheckCircle2,
  XCircle,
  Clock3,
} from "lucide-react";

import toast from "react-hot-toast";
import assistantService from "../services/assistantService";

const suggestedQuestions = [
  "How many candidates do I have?",
  "Find candidates with Python skills.",
  "What is the company's notice period policy?",
  "Can employees carry forward unused leaves?",
];

const intentLabels = {
  recruitment: "Recruitment Insights",
  recruitment_action: "Recruitment Action",
  hr_policy: "HR Policy",
  general: "General AI",
};

const formatRecruitmentData = (data) => {
  if (!data) return "No recruitment data available.";

  if (data.metric === "total_candidates") {
    return `You currently have ${data.value} candidates in your recruitment database.`;
  }

  if (data.metric === "candidates_by_stage") {
    return `There are ${data.value} candidates in the ${data.stage} stage.`;
  }

  if (data.metric === "open_jobs") {
    return `You currently have ${data.total} open jobs.`;
  }

  if (data.metric === "candidates_by_skill") {
    const candidates = data.candidates || [];

    if (!candidates.length) {
      return `I couldn't find any candidates with ${data.skill} skills.`;
    }

    const candidateDetails = candidates
      .map(
        (candidate, index) =>
          `${index + 1}. ${candidate.full_name}
   Experience: ${candidate.experience ?? "Not specified"} years
   Skills: ${(candidate.skills || []).join(", ")}
   Current stage: ${candidate.current_stage}`,
      )
      .join("\n\n");

    return `Found ${data.total} candidates with ${data.skill} skills:\n\n${candidateDetails}`;
  }

  if (data.metric === "candidates_for_job") {
    const candidates = data.candidates || [];

    if (!candidates.length) {
      return "No candidates were found for this job.";
    }

    return `Found ${candidates.length} candidates for this job:\n\n${candidates
      .map(
        (candidate, index) =>
          `${index + 1}. ${candidate.full_name} — ${candidate.current_stage}`,
      )
      .join("\n")}`;
  }

  return JSON.stringify(data, null, 2);
};

const getAssistantContent = (response) => {
  if (!response.success) {
    return response.error || "Unable to process your question.";
  }

  if (response.intent === "recruitment") {
    return formatRecruitmentData(response.data);
  }

  return response.answer || "I couldn't generate a response.";
};

export default function Assistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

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
        content: getAssistantContent(response),
        intent: response.intent || null,
        sources: response.sources || [],
        action: response.action || null,
        candidate: response.candidate || null,
      };

      setMessages((previous) => [...previous, assistantMessage]);

      if (!response.success) {
        toast.error(response.error || "Unable to process your question.");
      }
    } catch (error) {
      console.error("Assistant API Error:", error);

      const errorMessage =
        error.response?.data?.detail ||
        "Unable to get a response. Please try again.";

      // Display the error inside the conversation
      const assistantErrorMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: errorMessage,
        intent: "recruitment_action",
        sources: [],
        action: null,
        candidate: null,
      };

      setMessages((previous) => [...previous, assistantErrorMessage]);

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAction = async (messageId, actionId) => {
    setActionLoadingId(actionId);
    try {
      const result = await assistantService.approveAction(actionId);

      setMessages((previous) =>
        previous.map((message) =>
          message.id === messageId
            ? {
                ...message,
                action: {
                  ...message.action,
                  status: "executed",
                },
                content:
                  result.message || "Recruitment action executed successfully.",
              }
            : message,
        ),
      );

      toast.success("Recruitment action approved successfully.");
    } catch (error) {
      console.error("Approve Action Error:", error);

      toast.error(
        error.response?.data?.detail ||
          "Unable to approve this recruitment action.",
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRejectAction = async (messageId, actionId) => {
    setActionLoadingId(actionId);
    try {
      const result = await assistantService.rejectAction(actionId);

      setMessages((previous) =>
        previous.map((message) =>
          message.id === messageId
            ? {
                ...message,
                action: {
                  ...message.action,
                  status: "rejected",
                },
                content: result.message || "Recruitment action rejected.",
              }
            : message,
        ),
      );

      toast.success("Recruitment action rejected.");
    } catch (error) {
      console.error("Reject Action Error:", error);

      toast.error(
        error.response?.data?.detail ||
          "Unable to reject this recruitment action.",
      );
    } finally {
      setActionLoadingId(null);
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
                Ask questions about your candidates, recruitment activities and
                HR policies. HirePilot AI can also help with general
                recruitment-related questions.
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
                  {/* Intent Badge */}
                  {message.role === "assistant" && message.intent && (
                    <div className="mb-2">
                      <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
                        {intentLabels[message.intent] || message.intent}
                      </span>
                    </div>
                  )}

                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "rounded-tr-sm bg-indigo-600 text-white"
                        : "rounded-tl-sm border border-slate-200 bg-white text-slate-700 shadow-sm"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>

                  {/* Recruitment Action Proposal */}
                  {message.role === "assistant" && message.action && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-indigo-100 bg-white shadow-sm">
                      {/* Card Header */}
                      <div className="flex items-center justify-between border-b border-slate-100 bg-indigo-50/60 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Clock3 size={17} className="text-indigo-600" />

                          <span className="text-sm font-semibold text-slate-800">
                            Recruitment Action Proposal
                          </span>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            message.action.status === "pending"
                              ? "bg-amber-100 text-amber-700"
                              : message.action.status === "executed"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {message.action.status}
                        </span>
                      </div>

                      {/* Card Body */}
                      <div className="space-y-3 p-4">
                        <div>
                          <p className="text-xs text-slate-500">Candidate</p>

                          <p className="mt-1 text-sm font-semibold text-slate-800">
                            {message.candidate?.name || "Candidate"}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-lg bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">
                              Current Stage
                            </p>

                            <p className="mt-1 text-sm font-medium text-slate-700">
                              {message.action.old_value?.current_stage?.replaceAll(
                                "_",
                                " ",
                              )}
                            </p>
                          </div>

                          <div className="rounded-lg bg-indigo-50 p-3">
                            <p className="text-xs text-indigo-500">
                              Proposed Stage
                            </p>

                            <p className="mt-1 text-sm font-semibold capitalize text-indigo-700">
                              {message.action.new_value?.current_stage?.replaceAll(
                                "_",
                                " ",
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Approval Buttons */}
                        {message.action.status === "pending" && (
                          <div className="flex gap-3 border-t border-slate-100 pt-3">
                            <button
                              onClick={() =>
                                handleApproveAction(
                                  message.id,
                                  message.action.id,
                                )
                              }
                              disabled={actionLoadingId === message.action.id}
                              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <CheckCircle2 size={16} />
                              Approve
                            </button>

                            <button
                              onClick={() =>
                                handleRejectAction(
                                  message.id,
                                  message.action.id,
                                )
                              }
                              disabled={actionLoadingId === message.action.id}
                              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <XCircle size={16} />
                              Reject
                            </button>
                          </div>
                        )}

                        {message.action.status === "executed" && (
                          <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-sm font-medium text-emerald-600">
                            <CheckCircle2 size={17} />
                            Action executed successfully.
                          </div>
                        )}

                        {message.action.status === "rejected" && (
                          <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-sm font-medium text-red-600">
                            <XCircle size={17} />
                            Action rejected.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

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

                              {source.page != null && (
                                <span className="text-slate-400">
                                  Page {source.page}
                                </span>
                              )}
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
            source documents and recruitment records.
          </p>
        </div>
      </div>
    </div>
  );
}
