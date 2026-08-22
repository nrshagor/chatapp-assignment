"use client";

import React, { useState } from "react";
import { Message, User } from "@/lib/types";
import { format, isToday, isYesterday } from "date-fns";
import { Check, CheckCheck, Clock, Copy, Check as CopyCheck } from "lucide-react";

interface MessageBubbleProps {
  message: Message;
  currentUser: User | null;
  senderName?: string;
  isGroup?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  currentUser,
  senderName,
  isGroup = false,
}) => {
  const isMe = currentUser?._id === message.sender;
  const [copied, setCopied] = useState(false);

  const formatTimestamp = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return "";
      
      const timeStr = format(date, "h:mm a");
      if (isToday(date)) return timeStr;
      if (isYesterday(date)) return `Yesterday ${timeStr}`;
      return `${format(date, "MMM d")}, ${timeStr}`;
    } catch {
      return "";
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getInitials = (name?: string) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <div
      className={`group flex items-end gap-2 my-1.5 transition-all duration-200 ${
        isMe ? "justify-end" : "justify-start"
      }`}
    >
      {/* Avatar for received group messages */}
      {!isMe && isGroup && (
        <div
          title={senderName || "Member"}
          className="w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-900/60 border border-purple-200 dark:border-purple-700/50 text-purple-700 dark:text-purple-300 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mb-0.5 shadow-xs"
        >
          {getInitials(senderName)}
        </div>
      )}

      <div
        className={`relative max-w-[82%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 shadow-xs transition-all duration-150 ${
          isMe
            ? "bg-blue-600 text-white rounded-br-xs shadow-blue-600/10"
            : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700/60 rounded-bl-xs shadow-xs"
        }`}
      >
        {/* Sender Name in Group Chat */}
        {!isMe && isGroup && senderName && (
          <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mb-0.5 select-none">
            {senderName}
          </div>
        )}

        {/* Message Text with preserved line breaks */}
        <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
          {message.text}
        </p>

        {/* Footer: Timestamp & Delivery Status */}
        <div
          className={`flex items-center justify-end gap-1.5 mt-1 text-[10px] select-none ${
            isMe ? "text-blue-100/90" : "text-slate-400 dark:text-slate-500"
          }`}
        >
          <span>{formatTimestamp(message.createdAt)}</span>
          
          {isMe && (
            <span>
              {message.status === "sending" ? (
                <Clock className="w-2.5 h-2.5 animate-pulse" />
              ) : (
                <CheckCheck className="w-3 h-3 text-blue-100" />
              )}
            </span>
          )}
        </div>

        {/* Copy Quick Action on Hover */}
        <button
          onClick={handleCopy}
          title="Copy text"
          className={`absolute -top-3 ${
            isMe ? "-left-3" : "-right-3"
          } p-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-sm cursor-pointer`}
        >
          {copied ? (
            <CopyCheck className="w-3 h-3 text-emerald-500" />
          ) : (
            <Copy className="w-3 h-3" />
          )}
        </button>
      </div>
    </div>
  );
};
