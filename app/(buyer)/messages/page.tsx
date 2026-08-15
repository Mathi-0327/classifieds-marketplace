"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";
import { ConversationWithDetails } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatRelativeTime } from "@/utils/formatters";
import { useToast } from "@/components/ui/ToastContext";
import {
  Send,
  MessageSquare,
  ArrowLeft,
  Store,
  ExternalLink,
  ShieldCheck,
  Check,
  CheckCheck,
} from "lucide-react";
import { motion } from "framer-motion";

function MessagesInterface() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeParamId = searchParams.get("conversation");

  const { user, isAuthenticated, isLoading } = useAuth();
  const { conversations, refresh: refreshConversations, loading: convsLoading } = useConversations();
  const { error: toastError } = useToast();

  const [activeConversationId, setActiveConversationId] = useState<string | null>(activeParamId);
  const [activeThread, setActiveThread] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [threadLoading, setThreadLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto select first conversation or URL conversation
  useEffect(() => {
    if (activeParamId) {
      setActiveConversationId(activeParamId);
    } else if (conversations.length > 0 && !activeConversationId) {
      setActiveConversationId(conversations[0].id);
    }
  }, [activeParamId, conversations, activeConversationId]);

  // Fetch full active thread
  const fetchThread = useCallback(async (convId: string) => {
    try {
      setThreadLoading(true);
      const res = await fetch(`/api/conversations/${convId}`);
      const json = await res.json();
      if (json.success && json.data) {
        setActiveThread(json.data);
        setMessages(json.data.messages || []);
        refreshConversations();
      }
    } catch (err) {
      console.error("Failed to fetch conversation thread", err);
    } finally {
      setThreadLoading(false);
    }
  }, [refreshConversations]);

  useEffect(() => {
    if (activeConversationId) {
      fetchThread(activeConversationId);
    }
  }, [activeConversationId, fetchThread]);

  // Scroll to bottom on messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConversationId || sending) return;

    const content = inputText.trim();
    setInputText("");

    // Optimistic message append
    const tempId = `temp_${Date.now()}`;
    const optimisticMsg = {
      id: tempId,
      senderId: user?.id,
      content,
      isRead: false,
      createdAt: new Date().toISOString(),
      sender: {
        id: user?.id,
        name: user?.name,
        avatar: user?.avatar,
      },
    };

    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      setSending(true);
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeConversationId,
          content,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to send message.");
      }

      // Replace temp with real response
      setMessages((prev) =>
        prev.map((m) => (m.id === tempId ? json.data.message : m))
      );
      refreshConversations();
    } catch (err: any) {
      toastError(err.message || "Failed to send message.", "Error");
      // Remove failed optimistic message
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    } finally {
      setSending(false);
    }
  };

  const getOtherParticipant = (conv: any) => {
    if (!user) return { name: "User", avatar: null };
    return conv.buyerId === user.id ? conv.seller : conv.buyer;
  };

  if (!isLoading && !isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center rounded-3xl border bg-white dark:bg-gray-900">
        <h2 className="text-xl font-bold mb-2">Sign in to view messages</h2>
        <p className="text-xs text-gray-500 mb-6">Log in to view your chats and contact sellers.</p>
        <Link href="/login?callbackUrl=/messages">
          <Button variant="primary" size="md">Sign In</Button>
        </Link>
      </div>
    );
  }

  const otherUser = activeThread ? getOtherParticipant(activeThread) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden h-[calc(100vh-12rem)] min-h-[550px] flex">
        {/* Left Pane: Conversation List (Desktop always, Mobile when no active conversation selected) */}
        <div
          className={`w-full lg:w-80 xl:w-96 border-r border-gray-200 dark:border-gray-800 flex flex-col shrink-0 ${
            activeConversationId ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="p-4 border-b border-gray-100 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Messages</h2>
            <p className="text-xs text-gray-500">Conversations with buyers and sellers</p>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800/60 no-scrollbar">
            {convsLoading ? (
              <div className="p-4 space-y-3">
                <Skeleton className="h-16 rounded-2xl" />
                <Skeleton className="h-16 rounded-2xl" />
                <Skeleton className="h-16 rounded-2xl" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-xs">No conversations yet.</p>
              </div>
            ) : (
              conversations.map((conv) => {
                const partner = getOtherParticipant(conv);
                const isSelected = activeConversationId === conv.id;

                return (
                  <button
                    key={conv.id}
                    onClick={() => setActiveConversationId(conv.id)}
                    className={`w-full p-4 flex items-start gap-3.5 text-left transition-colors ${
                      isSelected
                        ? "bg-indigo-50/80 dark:bg-indigo-950/40"
                        : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    }`}
                  >
                    <img
                      src={partner.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(partner.name)}`}
                      alt={partner.name}
                      className="w-11 h-11 rounded-2xl object-cover border border-gray-200 dark:border-gray-700 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="text-sm font-bold text-gray-900 dark:text-white truncate">
                          {partner.name}
                        </span>
                        <span className="text-[10px] text-gray-400 shrink-0">
                          {formatRelativeTime(conv.updatedAt)}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 truncate">
                        {conv.product?.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                        {conv.lastMessage?.content || "Tap to chat"}
                      </p>
                    </div>

                    {conv.unreadCount !== undefined && conv.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 animate-pulse">
                        {conv.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Active Chat Window */}
        <div
          className={`flex-1 flex flex-col bg-gray-50/40 dark:bg-gray-950/40 ${
            !activeConversationId ? "hidden lg:flex" : "flex"
          }`}
        >
          {activeThread ? (
            <>
              {/* Chat Header with Product Preview */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActiveConversationId(null)}
                    className="lg:hidden p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <img
                    src={otherUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(otherUser?.name || "user")}`}
                    alt={otherUser?.name}
                    className="w-10 h-10 rounded-2xl object-cover border border-gray-200 dark:border-gray-700"
                  />

                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                        {otherUser?.name}
                      </h3>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    </div>
                    <p className="text-[11px] text-gray-500">
                      {activeThread.buyerId === user?.id ? "Seller" : "Buyer"}
                    </p>
                  </div>
                </div>

                {/* Referenced Product Header Card */}
                {activeThread.product && (
                  <Link
                    href={`/products/${activeThread.productId}`}
                    target="_blank"
                    className="flex items-center gap-2.5 p-2 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/80 hover:border-indigo-500/40 transition-colors max-w-[240px] sm:max-w-xs"
                  >
                    <img
                      src={activeThread.product.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100"}
                      alt={activeThread.product.title}
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                        {activeThread.product.title}
                      </p>
                      <p className="text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400">
                        {formatCurrency(activeThread.product.price)}
                      </p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  </Link>
                )}
              </div>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                {threadLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-10 w-2/3 rounded-2xl" />
                    <Skeleton className="h-10 w-1/2 ml-auto rounded-2xl" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center text-gray-400 my-12">
                    <p className="text-xs">No messages yet. Send a greeting to start the negotiation!</p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderId === user?.id;

                    return (
                      <motion.div
                        key={m.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                            isMe
                              ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-br-none"
                              : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200/80 dark:border-gray-700 rounded-bl-none"
                          }`}
                        >
                          <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                        </div>
                        <span className="text-[10px] text-gray-400 mt-1 px-1">
                          {formatRelativeTime(m.createdAt)}
                        </span>
                      </motion.div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Send Box */}
              <form onSubmit={handleSendMessage} className="p-3.5 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex items-center gap-2">
                <Input
                  placeholder="Type a message, offer, or question..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="bg-gray-50 dark:bg-gray-800/80 border-transparent focus:border-indigo-500"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={!inputText.trim() || sending}
                  isLoading={sending}
                  leftIcon={<Send className="w-4 h-4" />}
                >
                  Send
                </Button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400">
              <MessageSquare className="w-12 h-12 mb-3 opacity-40" />
              <h3 className="text-base font-bold text-gray-700 dark:text-gray-300">
                Select a conversation
              </h3>
              <p className="text-xs max-w-xs mt-1">
                Choose a chat from the sidebar or click "Contact Seller" on any product page.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh] flex items-center justify-center">Loading messages...</div>}>
      <MessagesInterface />
    </Suspense>
  );
}
