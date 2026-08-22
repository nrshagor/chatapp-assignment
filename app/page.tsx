"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MessageSquare,
  Users,
  ArrowRight,
  Send,
  Menu,
  X,
  Clock,
  Zap,
  ShieldCheck,
  Globe,
  Radio,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoInput, setDemoInput] = useState("");
  const [demoMessages, setDemoMessages] = useState([
    {
      id: 1,
      sender: "Ada Lovelace",
      text: "Hey! Just testing the real-time chat flow.",
      time: "10:42 AM",
      isMe: false,
    },
    {
      id: 2,
      sender: "You",
      text: "Looks smooth! Instant delivery without page refresh.",
      time: "10:43 AM",
      isMe: true,
    },
  ]);

  const handleDemoSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoInput.trim()) return;

    const newMsg = {
      id: Date.now(),
      sender: "You",
      text: demoInput.trim(),
      time: "Just now",
      isMe: true,
    };

    setDemoMessages((prev) => [...prev, newMsg]);
    setDemoInput("");

    setTimeout(() => {
      setDemoMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "Ada Lovelace",
          text: "Got it! Open the workspace to test with multiple tabs.",
          time: "Just now",
          isMe: false,
        },
      ]);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0d1117] text-slate-900 dark:text-slate-100 flex flex-col font-sans antialiased transition-colors duration-150">
      {/* Navigation */}
      <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0d1117]/90 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
              <MessageSquare className="w-4 h-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Taghyeer Chat
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-blue-600 dark:hover:text-white transition-colors">
              Features
            </a>
            <a href="#demo" className="hover:text-blue-600 dark:hover:text-white transition-colors">
              Live Preview
            </a>
            <Link href="/docs" className="hover:text-blue-600 dark:hover:text-white transition-colors">
              API Specs
            </Link>
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/chat"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-all"
            >
              Open App
            </Link>
          </div>

          {/* Mobile Action & Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <Link
              href="/chat"
              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium"
            >
              Open App
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3 animate-fade-in shadow-lg">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white py-1.5"
            >
              Features
            </a>
            <a
              href="#demo"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white py-1.5"
            >
              Live Preview
            </a>
            <Link
              href="/docs"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white py-1.5"
            >
              API Specification
            </Link>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium"
              >
                Sign In / Register
              </Link>
              <Link
                href="/chat"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold shadow-sm"
              >
                Go to Workspace
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-12 sm:py-20 px-4 sm:px-6 max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Simple, real-time messaging for teams and individuals.
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
            Create direct chats, start group discussions, manage members, and chat
            seamlessly across devices with instant message delivery.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/chat"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <span>Launch Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-medium text-sm transition-colors"
            >
              Sign In (with Demo Accounts)
            </Link>
          </div>
        </section>

        {/* Live Interactive Preview Box */}
        <section id="demo" className="py-8 px-4 sm:px-6 max-w-3xl mx-auto">
          <div className="text-center mb-4">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Interactive Preview
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  A
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">Ada Lovelace</div>
                  <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Online</div>
                </div>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                <Radio className="w-3 h-3 text-emerald-500 animate-pulse" />
                <span>1-to-1 Stream</span>
              </div>
            </div>

            {/* Messages Body */}
            <div className="p-4 h-64 overflow-y-auto space-y-2.5 bg-slate-50 dark:bg-[#0a0e17]">
              {demoMessages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.isMe ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-md px-3.5 py-2 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      m.isMe
                        ? "bg-blue-600 text-white rounded-br-xs"
                        : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/60 rounded-bl-xs shadow-xs"
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 px-1">{m.time}</span>
                </div>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleDemoSend}
              className="p-2.5 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Type a message..."
                value={demoInput}
                onChange={(e) => setDemoInput(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={!demoInput.trim()}
                className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </section>

        {/* Feature Highlights */}
        <section id="features" className="py-14 px-4 sm:px-6 max-w-5xl mx-auto border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="p-5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                <MessageSquare className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Direct & Group Chats</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Start 1-to-1 conversations by searching contacts or create group channels with multiple teammates.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-600/10 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-3">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Group Management</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Add participants, assign administrators, rename channels, or leave groups with clean validation.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Smart Auto-Scroll & History</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Preserves reading position when browsing older messages and automatically scrolls on new incoming text.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 px-4 sm:px-6 max-w-6xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
        <div>Taghyeer Chat Platform © 2026</div>
        <div className="flex items-center gap-4">
          <Link href="/chat" className="hover:text-slate-700 dark:hover:text-slate-300">
            Workspace
          </Link>
          <Link href="/login" className="hover:text-slate-700 dark:hover:text-slate-300">
            Login
          </Link>
          <Link href="/docs" className="hover:text-slate-700 dark:hover:text-slate-300">
            API Documentation
          </Link>
        </div>
      </footer>
    </div>
  );
}
