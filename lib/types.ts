export interface User {
  _id: string;
  name: string;
  phone: string;
  createdAt?: string;
}

export interface DirectParticipant {
  _id: string;
  name: string;
  phone: string;
}

export interface LastMessage {
  text?: string;
  sender?: string;
  createdAt?: string;
}

export interface Conversation {
  _id: string;
  type: "direct" | "group";
  name?: string;
  createdBy?: string;
  admins?: string[];
  participants?: DirectParticipant[] | string[];
  participant?: DirectParticipant;
  lastMessage?: LastMessage;
  updatedAt?: string;
  createdAt?: string;
}

export interface Message {
  _id: string;
  conversation: string;
  sender: string;
  text: string;
  createdAt: string;
  status?: "sending" | "sent" | "failed";
}

export interface MessageHistoryResponse {
  messages: Message[];
  hasMore: boolean;
}

export interface ApiErrorDetail {
  path?: string;
  message: string;
}

export interface ApiErrorResponse {
  error: {
    message: string;
    code?: string;
    details?: ApiErrorDetail[];
  };
}
