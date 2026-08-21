import {
  User,
  Conversation,
  Message,
  MessageHistoryResponse,
  ApiErrorResponse,
} from "./types";

const API_BASE = "https://frontend-task-chatapp.onrender.com/api";
const TOKEN_KEY = "taghyeer_chat_token";

export class ApiError extends Error {
  code?: string;
  status: number;
  details?: { path?: string; message: string }[];

  constructor(message: string, status: number, code?: string, details?: { path?: string; message: string }[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function removeStoredToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = `${API_BASE}${endpoint}`;
  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Network error";
    throw new ApiError(`Unable to connect to server: ${errorMsg}`, 0, "NETWORK_ERROR");
  }

  let data: unknown;
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const errorData = data as ApiErrorResponse | null;
    let message = "Request failed";
    let code: string | undefined;
    let details: { path?: string; message: string }[] | undefined;

    if (errorData?.error) {
      message = errorData.error.message || message;
      code = errorData.error.code;
      details = errorData.error.details;
      if (details && details.length > 0 && details[0].message) {
        message = details[0].message;
      }
    } else if (response.status === 401) {
      message = "Session expired. Please log in again.";
      code = "UNAUTHORIZED";
      removeStoredToken();
    } else if (response.status === 404) {
      message = "Resource not found.";
      code = "NOT_FOUND";
    }

    throw new ApiError(message, response.status, code, details);
  }

  return data as T;
}

export const api = {
  async login(phone: string, name: string): Promise<{ token: string; user: User }> {
    const res = await request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ phone: phone.trim(), name: name.trim() }),
    });
    if (res.token) {
      setStoredToken(res.token);
    }
    return res;
  },

  async getMe(): Promise<User> {
    return request<User>("/auth/me");
  },

  async searchUsers(query: string): Promise<User[]> {
    if (!query || !query.trim()) return [];
    return request<User[]>(`/users/search?q=${encodeURIComponent(query.trim())}`);
  },

  async getConversations(): Promise<Conversation[]> {
    const res = await request<{ data: Conversation[] }>("/conversations");
    return res.data || [];
  },

  async startDirectConversation(userId: string): Promise<Conversation> {
    return request<Conversation>("/conversations", {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
  },

  async getMessages(
    conversationId: string,
    limit = 20,
    before?: string
  ): Promise<MessageHistoryResponse> {
    let url = `/conversations/${conversationId}/messages?limit=${limit}`;
    if (before) {
      url += `&before=${encodeURIComponent(before)}`;
    }
    return request<MessageHistoryResponse>(url);
  },

  async sendMessage(conversationId: string, text: string): Promise<Message> {
    const cleanText = text.trim();
    if (!cleanText) {
      throw new ApiError("Message cannot be empty", 400, "EMPTY_MESSAGE");
    }
    return request<Message>("/messages", {
      method: "POST",
      body: JSON.stringify({ conversationId, text: cleanText }),
    });
  },

  async createGroup(name: string, participantIds: string[]): Promise<Conversation> {
    const cleanName = name.trim();
    if (!cleanName) {
      throw new ApiError("Group name is required", 400, "INVALID_NAME");
    }
    if (!participantIds || participantIds.length < 2) {
      throw new ApiError("Please select at least 2 participants for a group", 400, "MIN_PARTICIPANTS");
    }
    return request<Conversation>("/conversations/group", {
      method: "POST",
      body: JSON.stringify({ name: cleanName, participantIds }),
    });
  },

  async addGroupParticipants(conversationId: string, userIds: string[]): Promise<Conversation> {
    return request<Conversation>(`/conversations/${conversationId}/participants`, {
      method: "POST",
      body: JSON.stringify({ userIds }),
    });
  },

  async removeGroupParticipant(conversationId: string, userId: string): Promise<Conversation> {
    return request<Conversation>(`/conversations/${conversationId}/participants/${userId}`, {
      method: "DELETE",
    });
  },

  async promoteGroupAdmin(conversationId: string, userId: string): Promise<Conversation> {
    return request<Conversation>(`/conversations/${conversationId}/admins`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
  },

  async renameGroup(conversationId: string, name: string): Promise<Conversation> {
    const cleanName = name.trim();
    if (!cleanName) {
      throw new ApiError("Group name cannot be empty", 400, "INVALID_NAME");
    }
    return request<Conversation>(`/conversations/${conversationId}`, {
      method: "PATCH",
      body: JSON.stringify({ name: cleanName }),
    });
  },
};
