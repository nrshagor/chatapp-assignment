"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, ExternalLink, Code, Layers, Server } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function ApiDocsViewerPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070a13] text-slate-900 dark:text-slate-100 p-4 sm:p-8 transition-colors">
      <div className="max-w-4xl mx-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-slate-200 dark:border-slate-800">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <a
              href="https://frontend-task-chatapp.onrender.com/docs/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-medium text-blue-600 dark:text-blue-400 transition-colors"
            >
              <span>Swagger Server</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Title */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-500/30 text-xs text-blue-700 dark:text-blue-300 mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Part 1 Deliverable</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            API Specification & Documentation
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            Formalized REST and WebSocket endpoints for the Taghyeer Chat Architecture.
          </p>
        </div>

        {/* Quick Reference Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs">
            <Server className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-2" />
            <div className="text-xs font-semibold text-slate-900 dark:text-white">REST Base URL</div>
            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 mt-1 break-all">
              https://frontend-task-chatapp.onrender.com/api
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs">
            <Layers className="w-5 h-5 text-purple-600 dark:text-purple-400 mb-2" />
            <div className="text-xs font-semibold text-slate-900 dark:text-white">WebSocket Origin</div>
            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 mt-1 break-all">
              https://frontend-task-chatapp.onrender.com
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs">
            <Code className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-2" />
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Authentication</div>
            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 mt-1">
              Bearer &lt;JWT_Token&gt;
            </div>
          </div>
        </div>

        {/* Endpoints Table Summary */}
        <div className="space-y-6">
          {/* Section: Auth */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-[10px] uppercase font-bold text-white">
                Auth
              </span>
              <span>Authentication Endpoints</span>
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">POST</span>
                  <span className="text-slate-900 dark:text-slate-200">/auth/login</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Log in or automatically provision a new user account with phone and name.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">GET</span>
                  <span className="text-slate-900 dark:text-slate-200">/auth/me</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Retrieve current session profile using bearer token.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Conversations & Messages */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-purple-600 text-[10px] uppercase font-bold text-white">
                Chat
              </span>
              <span>Conversations & Messaging</span>
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">GET</span>
                  <span className="text-slate-900 dark:text-slate-200">/users/search?q=&#123;query&#125;</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Search registered users by name or phone number.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">GET</span>
                  <span className="text-slate-900 dark:text-slate-200">/conversations</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  List all direct and group conversations for the authenticated user.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">POST</span>
                  <span className="text-slate-900 dark:text-slate-200">/conversations</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Start or open a direct 1-to-1 conversation with a target user ID.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">GET</span>
                  <span className="text-slate-900 dark:text-slate-200">/conversations/&#123;id&#125;/messages?limit=20&before=&#123;id&#125;</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Cursor-based pagination of conversation message history.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">POST</span>
                  <span className="text-slate-900 dark:text-slate-200">/messages</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Send a message to a direct or group conversation.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Groups */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-purple-600 text-[10px] uppercase font-bold text-white">
                Groups
              </span>
              <span>Group Channel Management</span>
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">POST</span>
                  <span className="text-slate-900 dark:text-slate-200">/conversations/group</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Create a new group (requires at least 2 other participant IDs).
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">POST</span>
                  <span className="text-slate-900 dark:text-slate-200">/conversations/&#123;id&#125;/participants</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Add one or more members to the group (Admin only).
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-red-600 dark:text-red-400 font-bold">DELETE</span>
                  <span className="text-slate-900 dark:text-slate-200">/conversations/&#123;id&#125;/participants/&#123;userId&#125;</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Remove a participant or leave the group.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-amber-600 dark:text-amber-400 font-bold">PATCH</span>
                  <span className="text-slate-900 dark:text-slate-200">/conversations/&#123;id&#125;</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Rename the group title (Admin only).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
