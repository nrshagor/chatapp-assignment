"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { User, Conversation, Message } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";
import {
  Send,
  Users,
  Info,
  ArrowLeft,
  ChevronDown,
  Loader2,
  Smile,
} from "lucide-react";

interface ChatPanelProps {
  conversation: Conversation | null;
  currentUser: User | null;
  messages: Message[];
  isLoadingMessages: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  isLoadingMore: boolean;
  onSendMessage: (text: string) => Promise<void>;
  onBackToList?: () => void;
  onOpenGroupInfo: () => void;
}

const QUICK_EMOJIS = ["👍", "❤️", "🔥", "🚀", "🎉", "👏", "😊", "✨"];

export const ChatPanel: React.FC<ChatPanelProps> = ({
  conversation,
  currentUser,
  messages,
  isLoadingMessages,
  hasMore,
  onLoadMore,
  isLoadingMore,
  onSendMessage,
  onBackToList,
  onOpenGroupInfo,
}) => {
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [showScrollBottomBtn, setShowScrollBottomBtn] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isAutoScrollActive = useRef(true);

  // Map participant IDs to User Objects for sender display
  const participantMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!conversation) return map;

    if (currentUser) {
      map.set(currentUser._id, currentUser.name);
    }

    if (conversation.participant) {
      map.set(conversation.participant._id, conversation.participant.name);
    }

    if (Array.isArray(conversation.participants)) {
      conversation.participants.forEach((p) => {
        if (typeof p === "object" && p._id) {
          map.set(p._id, p.name);
        }
      });
    }

    return map;
  }, [conversation, currentUser]);

  const sortedMessages = useMemo(() => {
    return [...messages].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }, [messages]);

  const scrollToBottom = useCallback((smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: smooth ? "smooth" : "auto",
        block: "end",
      });
    }
  }, []);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);

    const nearBottom = distanceFromBottom < 120;
    isAutoScrollActive.current = nearBottom;
    setShowScrollBottomBtn(!nearBottom);
  };

  useEffect(() => {
    if (isAutoScrollActive.current) {
      scrollToBottom(false);
    }
  }, [sortedMessages, scrollToBottom]);

  useEffect(() => {
    if (conversation) {
      isAutoScrollActive.current = true;
      scrollToBottom(false);
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [conversation, scrollToBottom]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const cleanText = inputText.trim();
    if (!cleanText || isSending) return;

    setIsSending(true);
    setInputText("");

    try {
      await onSendMessage(cleanText);
      isAutoScrollActive.current = true;
      scrollToBottom(true);
    } catch {
      setInputText(cleanText);
    } finally {
      setIsSending(false);
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const addEmoji = (emoji: string) => {
    setInputText((prev) => prev + emoji);
    setShowEmojiBar(false);
    textareaRef.current?.focus();
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-slate-50 dark:bg-[#090d16] text-slate-500">
        <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center mb-3 text-slate-400 dark:text-slate-500">
          <Send className="w-5 h-5 opacity-60" />
        </div>
        <h2 className="text-sm font-semibold text-slate-800 dark:text-white mb-1">No conversation selected</h2>
        <p className="text-xs text-slate-500 max-w-xs">
          Choose a conversation from the sidebar or start a new direct chat.
        </p>
      </div>
    );
  }

  const isGroup = conversation.type === "group";
  const title =
    conversation.name || conversation.participant?.name || "Conversation";
  const subtitle = isGroup
    ? `${conversation.participants?.length || 0} participants`
    : conversation.participant?.phone || "Direct Chat";

  return (
    <main className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-[#090d16] relative overflow-hidden transition-colors">
      {/* Header */}
      <header className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1117] flex items-center justify-between z-10">
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile Back Button */}
          {onBackToList && (
            <button
              onClick={onBackToList}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          {/* Avatar */}
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
              isGroup
                ? "bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-200 border border-purple-200 dark:border-purple-700/50"
                : "bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-200 border border-blue-200 dark:border-blue-700/50"
            }`}
          >
            {isGroup ? <Users className="w-4 h-4" /> : title.charAt(0).toUpperCase()}
          </div>

          {/* Details */}
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
              {title}
            </h2>
            <p className="text-[10px] text-slate-500 font-mono truncate">{subtitle}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {isGroup && (
            <button
              onClick={onOpenGroupInfo}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors"
            >
              <Info className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Group Info</span>
            </button>
          )}
        </div>
      </header>

      {/* Messages Scroll Area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-1 relative bg-slate-100/50 dark:bg-[#090d16]"
      >
        {/* Load More Button */}
        {hasMore && (
          <div className="text-center py-2">
            <button
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className="px-3 py-1 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 transition-colors disabled:opacity-50 shadow-xs"
            >
              {isLoadingMore ? "Loading history..." : "Load earlier messages"}
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {isLoadingMessages && messages.length === 0 && (
          <div className="space-y-3 py-6">
            <div className="flex justify-start">
              <div className="w-40 h-8 bg-slate-200 dark:bg-slate-800/60 rounded-xl animate-pulse" />
            </div>
            <div className="flex justify-end">
              <div className="w-56 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-xl animate-pulse" />
            </div>
          </div>
        )}

        {/* Empty Conversation State */}
        {!isLoadingMessages && sortedMessages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center py-12 text-slate-400 dark:text-slate-500">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">No messages yet</p>
            <p className="text-[11px] text-slate-500 mt-1">
              Send a message below to start the chat.
            </p>
          </div>
        )}

        {/* Messages */}
        {sortedMessages.map((msg) => (
          <MessageBubble
            key={msg._id}
            message={msg}
            currentUser={currentUser}
            senderName={participantMap.get(msg.sender) || "Member"}
            isGroup={isGroup}
          />
        ))}

        <div ref={messagesEndRef} className="h-1" />
      </div>

      {/* Scroll to Bottom Button */}
      {showScrollBottomBtn && (
        <button
          onClick={() => {
            isAutoScrollActive.current = true;
            scrollToBottom(true);
          }}
          className="absolute bottom-16 right-5 z-20 px-3 py-1 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium shadow-lg flex items-center gap-1 cursor-pointer"
        >
          <span>New messages</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Emoji Drawer */}
      {showEmojiBar && (
        <div className="px-3 py-1.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-1.5 animate-fade-in shadow-xs">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => addEmoji(emoji)}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-base transition-transform hover:scale-110 cursor-pointer"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <footer className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1117]">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEmojiBar(!showEmojiBar)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <Smile className="w-4 h-4" />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message... (Enter to send)"
            className="flex-1 px-3.5 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none max-h-24 leading-normal"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition-colors cursor-pointer flex-shrink-0"
          >
            {isSending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>
      </footer>
    </main>
  );
};
