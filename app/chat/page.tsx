"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";
import { getSocket, subscribeToSocketEvents } from "@/lib/socket";
import { Conversation, Message } from "@/lib/types";
import { Sidebar } from "@/components/chat/Sidebar";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { NewChatModal } from "@/components/chat/NewChatModal";
import { CreateGroupModal } from "@/components/chat/CreateGroupModal";
import { GroupManagementModal } from "@/components/chat/GroupManagementModal";
import { Loader2 } from "lucide-react";

export default function ChatPage() {
  const router = useRouter();
  const { user, token, isLoading: isAuthLoading, logout } = useAuth();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);

  // Modals state
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [isNewGroupOpen, setIsNewGroupOpen] = useState(false);
  const [isGroupInfoOpen, setIsGroupInfoOpen] = useState(false);

  // Mobile navigation state (sidebar vs chat view)
  const [mobileView, setMobileView] = useState<"sidebar" | "chat">("sidebar");

  const activeConvRef = useRef<Conversation | null>(null);
  activeConvRef.current = activeConversation;

  // 1. Auth Guard
  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.replace("/login");
    }
  }, [user, isAuthLoading, router]);

  // 2. Fetch Conversations
  const fetchConversations = useCallback(async () => {
    try {
      const list = await api.getConversations();
      setConversations(list);
      return list;
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    if (user && token) {
      fetchConversations();
    }
  }, [user, token, fetchConversations]);

  // 3. Socket.io Real-time Connection
  useEffect(() => {
    if (!token) return;

    const socket = getSocket(token);
    if (!socket) return;

    const unsubscribe = subscribeToSocketEvents(socket, {
      onConnect: () => {
        setIsSocketConnected(true);
      },
      onDisconnect: () => {
        setIsSocketConnected(false);
      },
      onNewMessage: (incomingMsg: Message) => {
        if (activeConvRef.current?._id === incomingMsg.conversation) {
          setMessages((prev) => {
            if (prev.some((m) => m._id === incomingMsg._id)) return prev;
            return [...prev, incomingMsg];
          });
        }

        setConversations((prev) => {
          const index = prev.findIndex((c) => c._id === incomingMsg.conversation);
          if (index !== -1) {
            const updatedConv = {
              ...prev[index],
              lastMessage: {
                text: incomingMsg.text,
                sender: incomingMsg.sender,
                createdAt: incomingMsg.createdAt,
              },
              updatedAt: incomingMsg.createdAt,
            };
            const copy = [...prev];
            copy.splice(index, 1);
            return [updatedConv, ...copy];
          } else {
            fetchConversations();
            return prev;
          }
        });
      },
      onConversationUpdated: (updatedConv: Conversation) => {
        setConversations((prev) => {
          const idx = prev.findIndex((c) => c._id === updatedConv._id);
          if (idx !== -1) {
            const copy = [...prev];
            copy[idx] = { ...copy[idx], ...updatedConv };
            return copy;
          }
          return [updatedConv, ...prev];
        });

        if (activeConvRef.current?._id === updatedConv._id) {
          setActiveConversation((prev) => (prev ? { ...prev, ...updatedConv } : null));
        }
      },
    });

    if (socket.connected) {
      setIsSocketConnected(true);
    }

    return () => {
      unsubscribe();
    };
  }, [token, fetchConversations]);

  // 4. Load Messages for Active Conversation
  const loadMessages = useCallback(async (convId: string) => {
    setIsLoadingMessages(true);
    try {
      const res = await api.getMessages(convId, 30);
      setMessages(res.messages || []);
      setHasMoreMessages(res.hasMore || false);
    } catch {
      setMessages([]);
    } finally {
      setIsLoadingMessages(false);
    }
  }, []);

  const handleSelectConversation = (conv: Conversation) => {
    setActiveConversation(conv);
    setMobileView("chat");
    loadMessages(conv._id);
  };

  // 5. Load Older Messages (Pagination)
  const handleLoadMore = async () => {
    if (!activeConversation || isLoadingMore || !hasMoreMessages || messages.length === 0) {
      return;
    }

    setIsLoadingMore(true);
    const oldestMsg = [...messages].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )[0];

    try {
      const res = await api.getMessages(activeConversation._id, 20, oldestMsg._id);
      if (res.messages && res.messages.length > 0) {
        setMessages((prev) => [...res.messages, ...prev]);
      }
      setHasMoreMessages(res.hasMore || false);
    } catch {
      // error handled
    } finally {
      setIsLoadingMore(false);
    }
  };

  // 6. Send Message Handler
  const handleSendMessage = async (text: string) => {
    if (!activeConversation || !user) return;

    const sentMsg = await api.sendMessage(activeConversation._id, text);

    setMessages((prev) => {
      if (prev.some((m) => m._id === sentMsg._id)) return prev;
      return [...prev, sentMsg];
    });

    setConversations((prev) => {
      const index = prev.findIndex((c) => c._id === activeConversation._id);
      if (index !== -1) {
        const updatedConv = {
          ...prev[index],
          lastMessage: {
            text: sentMsg.text,
            sender: sentMsg.sender,
            createdAt: sentMsg.createdAt,
          },
          updatedAt: sentMsg.createdAt,
        };
        const copy = [...prev];
        copy.splice(index, 1);
        return [updatedConv, ...copy];
      }
      return prev;
    });
  };

  // 7. Group Creation / Update Callbacks
  const handleGroupCreated = (newGroup: Conversation) => {
    setConversations((prev) => [newGroup, ...prev]);
    handleSelectConversation(newGroup);
  };

  const handleConversationUpdated = (updated: Conversation) => {
    setConversations((prev) =>
      prev.map((c) => (c._id === updated._id ? { ...c, ...updated } : c))
    );
    if (activeConversation?._id === updated._id) {
      setActiveConversation((prev) => (prev ? { ...prev, ...updated } : null));
    }
  };

  const handleLeftGroup = (conversationId: string) => {
    setConversations((prev) => prev.filter((c) => c._id !== conversationId));
    if (activeConversation?._id === conversationId) {
      setActiveConversation(null);
      setMessages([]);
      setMobileView("sidebar");
    }
  };

  if (isAuthLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0d1117] text-slate-900 dark:text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-slate-50 dark:bg-[#0d1117] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Sidebar (Full screen on mobile if active, otherwise static column) */}
      <div
        className={`${
          mobileView === "sidebar" ? "flex" : "hidden"
        } md:flex h-full w-full md:w-auto flex-shrink-0`}
      >
        <Sidebar
          conversations={conversations}
          activeConversation={activeConversation}
          onSelectConversation={handleSelectConversation}
          currentUser={user}
          onOpenNewChat={() => setIsNewChatOpen(true)}
          onOpenNewGroup={() => setIsNewGroupOpen(true)}
          onLogout={logout}
          isSocketConnected={isSocketConnected}
        />
      </div>

      {/* Main Chat Panel */}
      <div
        className={`${
          mobileView === "chat" ? "flex" : "hidden"
        } md:flex flex-1 h-full min-w-0`}
      >
        <ChatPanel
          conversation={activeConversation}
          currentUser={user}
          messages={messages}
          isLoadingMessages={isLoadingMessages}
          hasMore={hasMoreMessages}
          onLoadMore={handleLoadMore}
          isLoadingMore={isLoadingMore}
          onSendMessage={handleSendMessage}
          onBackToList={() => setMobileView("sidebar")}
          onOpenGroupInfo={() => setIsGroupInfoOpen(true)}
        />
      </div>

      {/* Modals */}
      <NewChatModal
        isOpen={isNewChatOpen}
        onClose={() => setIsNewChatOpen(false)}
        onSelectConversation={handleSelectConversation}
        currentUser={user}
      />

      <CreateGroupModal
        isOpen={isNewGroupOpen}
        onClose={() => setIsNewGroupOpen(false)}
        onGroupCreated={handleGroupCreated}
        currentUser={user}
      />

      {activeConversation && activeConversation.type === "group" && (
        <GroupManagementModal
          isOpen={isGroupInfoOpen}
          onClose={() => setIsGroupInfoOpen(false)}
          conversation={activeConversation}
          currentUser={user}
          onConversationUpdated={handleConversationUpdated}
          onLeftGroup={handleLeftGroup}
        />
      )}
    </div>
  );
}
