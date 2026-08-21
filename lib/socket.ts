import { io, Socket } from "socket.io-client";
import { Message, Conversation } from "./types";

const SOCKET_URL = "https://frontend-task-chatapp.onrender.com";

let socketInstance: Socket | null = null;

export function getSocket(token?: string | null): Socket | null {
  if (typeof window === "undefined") return null;

  if (!token) {
    if (socketInstance) {
      socketInstance.disconnect();
      socketInstance = null;
    }
    return null;
  }

  // If socket exists and is connected with the same token, return it
  if (socketInstance) {
    const currentAuth = socketInstance.auth as { token?: string };
    if (currentAuth?.token === token && socketInstance.connected) {
      return socketInstance;
    }
    socketInstance.disconnect();
    socketInstance = null;
  }

  socketInstance = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000,
  });

  return socketInstance;
}

export function disconnectSocket(): void {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}

export interface SocketEvents {
  onNewMessage: (message: Message) => void;
  onConversationUpdated: (conversation: Conversation) => void;
  onConnect?: () => void;
  onDisconnect?: (reason: string) => void;
  onError?: (err: Error) => void;
}

export function subscribeToSocketEvents(
  socket: Socket,
  events: SocketEvents
): () => void {
  const handleNewMessage = (data: Message) => {
    events.onNewMessage(data);
  };

  const handleConversationUpdated = (data: Conversation) => {
    events.onConversationUpdated(data);
  };

  const handleConnect = () => {
    events.onConnect?.();
  };

  const handleDisconnect = (reason: string) => {
    events.onDisconnect?.(reason);
  };

  const handleConnectError = (err: Error) => {
    events.onError?.(err);
  };

  socket.on("message:new", handleNewMessage);
  socket.on("conversation:updated", handleConversationUpdated);
  socket.on("connect", handleConnect);
  socket.on("disconnect", handleDisconnect);
  socket.on("connect_error", handleConnectError);

  return () => {
    socket.off("message:new", handleNewMessage);
    socket.off("conversation:updated", handleConversationUpdated);
    socket.off("connect", handleConnect);
    socket.off("disconnect", handleDisconnect);
    socket.off("connect_error", handleConnectError);
  };
}
