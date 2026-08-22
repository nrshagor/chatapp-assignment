"use client";

import React, { useState } from "react";
import { User, Conversation } from "@/lib/types";
import {
  MessageSquare,
  Users,
  Search,
  LogOut,
  User as UserIcon,
  UserPlus,
} from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";
import { ThemeToggle } from "@/components/ThemeToggle";

interface SidebarProps {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  onSelectConversation: (conv: Conversation) => void;
  currentUser: User | null;
  onOpenNewChat: () => void;
  onOpenNewGroup: () => void;
  onLogout: () => void;
  isSocketConnected: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeConversation,
  onSelectConversation,
  currentUser,
  onOpenNewChat,
  onOpenNewGroup,
  onLogout,
  isSocketConnected,
}) => {
  const [filterType, setFilterType] = useState<"all" | "direct" | "group">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const formatLastMessageTime = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return "";
      if (isToday(date)) return format(date, "h:mm a");
      if (isYesterday(date)) return "Yesterday";
      return format(date, "MMM d");
    } catch {
      return "";
    }
  };

  const getConversationTitle = (conv: Conversation): string => {
    if (conv.type === "group") {
      return conv.name || "Group Conversation";
    }
    if (conv.participant?.name) {
      return conv.participant.name;
    }
    if (Array.isArray(conv.participants)) {
      const other = conv.participants.find(
        (p) => (typeof p === "string" ? p : p._id) !== currentUser?._id
      );
      if (other && typeof other !== "string") {
        return other.name;
      }
    }
    return "Direct Chat";
  };

  const getConversationSubtitle = (conv: Conversation): string => {
    if (conv.lastMessage?.text) {
      const prefix =
        conv.lastMessage.sender === currentUser?._id ? "You: " : "";
      return `${prefix}${conv.lastMessage.text}`;
    }
    if (conv.type === "group") {
      const count = conv.participants?.length || 0;
      return `${count} participants`;
    }
    if (conv.participant?.phone) {
      return conv.participant.phone;
    }
    return "No messages yet";
  };

  const filteredConversations = conversations.filter((conv) => {
    if (filterType !== "all" && conv.type !== filterType) {
      return false;
    }
    if (!searchQuery.trim()) return true;

    const q = searchQuery.toLowerCase().trim();
    const title = getConversationTitle(conv).toLowerCase();
    const lastMsg = (conv.lastMessage?.text || "").toLowerCase();
    const directPhone = (conv.participant?.phone || "").toLowerCase();
    const groupMemberPhones = Array.isArray(conv.participants)
      ? conv.participants
          .map((p) => (typeof p === "object" && p.phone ? p.phone.toLowerCase() : ""))
          .join(" ")
      : "";

    return (
      title.includes(q) ||
      lastMsg.includes(q) ||
      directPhone.includes(q) ||
      groupMemberPhones.includes(q)
    );
  });

  return (
    <aside className="w-full md:w-80 lg:w-96 flex flex-col h-full bg-white dark:bg-[#0d1117] border-r border-slate-200 dark:border-slate-800 select-none transition-colors">
      {/* Top App Header */}
      <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-[#0d1117]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
              Taghyeer Chat
            </h1>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isSocketConnected ? "bg-emerald-400" : "bg-amber-400 animate-pulse"
                }`}
              />
              <span>{isSocketConnected ? "Connected" : "Connecting..."}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <button
            onClick={onOpenNewChat}
            title="New Direct Chat (Search by name or number)"
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer text-xs flex items-center gap-1"
          >
            <UserPlus className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenNewGroup}
            title="New Group"
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer text-xs flex items-center gap-1"
          >
            <Users className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search & Tabs */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/40">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search by name, phone or message..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1 mt-2">
          <button
            onClick={() => setFilterType("all")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              filterType === "all"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            All ({conversations.length})
          </button>
          <button
            onClick={() => setFilterType("direct")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              filterType === "direct"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Direct
          </button>
          <button
            onClick={() => setFilterType("group")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              filterType === "group"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Groups
          </button>
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filteredConversations.length === 0 ? (
          <div className="text-center py-10 px-4 text-slate-400 dark:text-slate-500">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">No conversations</p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
              Start a new chat using the buttons above.
            </p>
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const isSelected = activeConversation?._id === conv._id;
            const title = getConversationTitle(conv);
            const subtitle = getConversationSubtitle(conv);
            const isGroup = conv.type === "group";
            const timeStr = formatLastMessageTime(
              conv.lastMessage?.createdAt || conv.updatedAt
            );

            return (
              <button
                key={conv._id}
                onClick={() => onSelectConversation(conv)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer text-left ${
                  isSelected
                    ? "bg-blue-50 dark:bg-blue-600/15 border border-blue-200 dark:border-blue-500/30 text-blue-900 dark:text-white"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-transparent"
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                    isGroup
                      ? "bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-200 border border-purple-200 dark:border-purple-700/50"
                      : "bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-200 border border-blue-200 dark:border-blue-700/50"
                  }`}
                >
                  {isGroup ? <Users className="w-4 h-4" /> : title.charAt(0).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-200 truncate">
                      {title}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 flex-shrink-0 ml-1">
                      {timeStr}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate leading-snug">
                    {subtitle}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* User Footer Bar */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center text-xs flex-shrink-0 border border-slate-300 dark:border-slate-700">
            {currentUser?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-900 dark:text-white truncate">
              {currentUser?.name || "User"}
            </div>
            <div className="text-[10px] text-slate-500 font-mono truncate">
              {currentUser?.phone || ""}
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          title="Sign out"
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
