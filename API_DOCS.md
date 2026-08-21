# Chat Application — API Specification & Documentation

> **Base REST URL**: `https://frontend-task-chatapp.onrender.com/api`  
> **WebSocket URL**: `https://frontend-task-chatapp.onrender.com` (Root Origin)  
> **Authentication Scheme**: Bearer Token (`Authorization: Bearer <jwt_token>`)  
> **Content-Type**: `application/json`

---

## Table of Contents
1. [Overview & Architecture](#overview--architecture)
2. [Authentication & Session](#authentication--session)
3. [User Discovery](#user-discovery)
4. [Conversations (Direct & Group)](#conversations-direct--group)
5. [Messages & Pagination](#messages--pagination)
6. [Group Management (Admins & Members)](#group-management-admins--members)
7. [WebSocket (Real-Time Events)](#websocket-real-time-events)
8. [Error Handling & Status Codes](#error-handling--status-codes)
9. [System Health](#system-health)

---

## Overview & Architecture

The Chat Application backend exposes two communication layers:
1. **REST API**: For transactional operations including authentication, user lookup, conversation initialization, group administration, and cursor-based message history retrieval.
2. **WebSocket (Socket.io)**: For instantaneous bi-directional event delivery (`message:new`, `conversation:updated`, `message:send`).

---

## Authentication & Session

### 1. Login / Register
Single entry point for both existing user login and new user onboarding. If the phone number does not exist in the database, a new user account is automatically provisioned.

- **Endpoint**: `POST /auth/login`
- **Auth Required**: `None`
- **Request Body**:
  ```json
  {
    "phone": "+15559876543",
    "name": "Alex Mercer"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "6a882f6de5d6aac97521e902",
      "name": "Alex Mercer",
      "phone": "+15559876543",
      "createdAt": "2026-08-21T10:58:53.614Z"
    }
  }
  ```

---

### 2. Get Current Authenticated User (`/auth/me`)
Restores user session upon page reload or app re-entry using the stored JWT token.

- **Endpoint**: `GET /auth/me`
- **Auth Required**: `Bearer <token>`
- **Response `200 OK`**:
  ```json
  {
    "_id": "6a882f6de5d6aac97521e902",
    "name": "Alex Mercer",
    "phone": "+15559876543",
    "createdAt": "2026-08-21T10:58:53.614Z"
  }
  ```
- **Response `401 Unauthorized`**:
  ```json
  {
    "error": {
      "message": "Invalid or missing token",
      "code": "UNAUTHORIZED"
    }
  }
  ```

---

## User Discovery

### 3. Search Users
Search registered users by either their display name or phone number.

- **Endpoint**: `GET /users/search?q={query}`
- **Auth Required**: `Bearer <token>`
- **Query Parameters**:
  - `q` (string, required): Search query (partial name or phone).
- **Response `200 OK`**:
  ```json
  [
    {
      "_id": "6a882468e5d6aac97521e25e",
      "name": "Ada Lovelace",
      "phone": "+15551234567"
    },
    {
      "_id": "6a8827c4e5d6aac97521e3ec",
      "name": "Ada Probe",
      "phone": "+15550001001"
    }
  ]
  ```

---

## Conversations (Direct & Group)

### 4. List User Conversations
Retrieves all direct and group conversations that the authenticated user belongs to, sorted with recent updates.

- **Endpoint**: `GET /conversations`
- **Auth Required**: `Bearer <token>`
- **Response `200 OK`**:
  ```json
  {
    "data": [
      {
        "_id": "6a882f71e5d6aac97521e90d",
        "type": "direct",
        "lastMessage": {
          "text": "Hey, are you free for a quick sync?",
          "sender": "6a882468e5d6aac97521e25e",
          "createdAt": "2026-08-21T13:13:15.383Z"
        },
        "updatedAt": "2026-08-21T13:13:15.618Z",
        "participant": {
          "_id": "6a882468e5d6aac97521e25e",
          "name": "Ada Lovelace",
          "phone": "+15551234567"
        }
      },
      {
        "_id": "6a884f07e5d6aac975223a43",
        "type": "group",
        "name": "Product Core",
        "createdBy": "6a882f6de5d6aac97521e902",
        "admins": [
          "6a882f6de5d6aac97521e902"
        ],
        "participants": [
          {
            "_id": "6a882f6de5d6aac97521e902",
            "name": "Alex Mercer",
            "phone": "+15559876543"
          },
          {
            "_id": "6a882468e5d6aac97521e25e",
            "name": "Ada Lovelace",
            "phone": "+15551234567"
          },
          {
            "_id": "6a8827c4e5d6aac97521e3ec",
            "name": "Ada Probe",
            "phone": "+15550001001"
          }
        ],
        "lastMessage": {
          "text": "Sprint plan deployed!",
          "sender": "6a882f6de5d6aac97521e902",
          "createdAt": "2026-08-21T13:20:00.000Z"
        },
        "updatedAt": "2026-08-21T13:20:00.000Z"
      }
    ]
  }
  ```

---

### 5. Start / Open Direct Conversation
Creates a new 1-to-1 conversation or returns the existing conversation with target user.

- **Endpoint**: `POST /conversations`
- **Auth Required**: `Bearer <token>`
- **Request Body**:
  ```json
  {
    "userId": "6a882468e5d6aac97521e25e"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "_id": "6a882f71e5d6aac97521e90d",
    "participants": [
      "6a882468e5d6aac97521e25e",
      "6a882f6de5d6aac97521e902"
    ],
    "createdAt": "2026-08-21T10:58:57.218Z"
  }
  ```

---

## Messages & Pagination

### 6. Get Conversation Message History
Fetches messages for a specific conversation with cursor-based pagination.

- **Endpoint**: `GET /conversations/{id}/messages`
- **Auth Required**: `Bearer <token>`
- **Path Parameters**:
  - `id` (string, required): Conversation ID.
- **Query Parameters**:
  - `limit` (integer, optional): Page size (default: 20).
  - `before` (string, optional): Message ID cursor to fetch older history before this ID.
- **Response `200 OK`**:
  ```json
  {
    "messages": [
      {
        "_id": "6a884eebe5d6aac9752239c5",
        "conversation": "6a882f71e5d6aac97521e90d",
        "sender": "6a882f6de5d6aac97521e902",
        "text": "Looking great so far!",
        "createdAt": "2026-08-21T13:13:15.383Z"
      },
      {
        "_id": "6a8846d2e5d6aac975221f77",
        "conversation": "6a882f71e5d6aac97521e90d",
        "sender": "6a882468e5d6aac97521e25e",
        "text": "Let me know when you finish reviewing the PR.",
        "createdAt": "2026-08-21T12:38:42.940Z"
      }
    ],
    "hasMore": true
  }
  ```

---

### 7. Send Message (REST)
Sends a new message to any direct or group conversation.

- **Endpoint**: `POST /messages`
- **Auth Required**: `Bearer <token>`
- **Request Body**:
  ```json
  {
    "conversationId": "6a882f71e5d6aac97521e90d",
    "text": "Hello! Everything is connected smoothly."
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "_id": "6a884eebe5d6aac9752239c5",
    "conversation": "6a882f71e5d6aac97521e90d",
    "sender": "6a882f6de5d6aac97521e902",
    "text": "Hello! Everything is connected smoothly.",
    "createdAt": "2026-08-21T13:13:15.383Z"
  }
  ```

---

## Group Management (Admins & Members)

### 8. Create Group Conversation
Creates a new group conversation. The creator automatically becomes the first group admin. **Note**: A group requires at least 3 total members (the creator + at least 2 participants in `participantIds`).

- **Endpoint**: `POST /conversations/group`
- **Auth Required**: `Bearer <token>`
- **Request Body**:
  ```json
  {
    "name": "Design & Engineering",
    "participantIds": [
      "6a882468e5d6aac97521e25e",
      "6a8827c4e5d6aac97521e3ec"
    ]
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "_id": "6a884f07e5d6aac975223a43",
    "type": "group",
    "name": "Design & Engineering",
    "createdBy": "6a882f6de5d6aac97521e902",
    "admins": [
      "6a882f6de5d6aac97521e902"
    ],
    "participants": [
      {
        "_id": "6a882f6de5d6aac97521e902",
        "name": "Alex Mercer",
        "phone": "+15559876543"
      },
      {
        "_id": "6a882468e5d6aac97521e25e",
        "name": "Ada Lovelace",
        "phone": "+15551234567"
      },
      {
        "_id": "6a8827c4e5d6aac97521e3ec",
        "name": "Ada Probe",
        "phone": "+15550001001"
      }
    ],
    "createdAt": "2026-08-21T13:13:43.633Z",
    "updatedAt": "2026-08-21T13:13:43.633Z"
  }
  ```

---

### 9. Add Group Participants
Allows group administrators to add one or more members to the group.

- **Endpoint**: `POST /conversations/{id}/participants`
- **Auth Required**: `Bearer <token>`
- **Path Parameters**:
  - `id` (string, required): Group conversation ID.
- **Request Body**:
  ```json
  {
    "userIds": [
      "6a882f6ee5d6aac97521e905"
    ]
  }
  ```
- **Response `200 OK`**: Returns updated group conversation object.

---

### 10. Remove Participant / Leave Group
- If an admin passes a member's `userId`, that member is removed from the group.
- If a user passes their own `userId`, they leave the group.

- **Endpoint**: `DELETE /conversations/{id}/participants/{userId}`
- **Auth Required**: `Bearer <token>`
- **Path Parameters**:
  - `id` (string, required): Group conversation ID.
  - `userId` (string, required): Target user ID.
- **Response `200 OK`**: Returns updated group conversation object.

---

### 11. Promote Member to Admin
Promotes an existing group participant to group administrator status (Admins only).

- **Endpoint**: `POST /conversations/{id}/admins`
- **Auth Required**: `Bearer <token>`
- **Path Parameters**:
  - `id` (string, required): Group conversation ID.
- **Request Body**:
  ```json
  {
    "userId": "6a882468e5d6aac97521e25e"
  }
  ```
- **Response `200 OK`**: Returns updated group conversation object with updated `admins` array.

---

### 12. Rename Group
Updates the display name of a group (Admins only).

- **Endpoint**: `PATCH /conversations/{id}`
- **Auth Required**: `Bearer <token>`
- **Path Parameters**:
  - `id` (string, required): Group conversation ID.
- **Request Body**:
  ```json
  {
    "name": "Engineering Leadership"
  }
  ```
- **Response `200 OK`**: Returns updated group conversation object.

---

## WebSocket (Real-Time Events)

The real-time layer is powered by **Socket.io**.  
> ⚠️ **Important**: Connect to the server's root origin (`https://frontend-task-chatapp.onrender.com`), not the `/api` prefix.

### Connection Initialization
```typescript
import { io, Socket } from "socket.io-client";

const socket: Socket = io("https://frontend-task-chatapp.onrender.com", {
  auth: {
    token: "<jwt_token>"
  },
  transports: ["websocket", "polling"],
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000
});
```

### Event Specifications

#### 1. Outgoing Events (Client → Server)
- **`message:send`**: Sends a real-time message to a conversation.
  - **Payload**:
    ```json
    {
      "conversationId": "6a882f71e5d6aac97521e90d",
      "text": "Hey team!"
    }
    ```
  - **Optional Ack Callback**: `(ack: { success: boolean; data?: Message; error?: string }) => void`

#### 2. Incoming Events (Server → Client)
- **`message:new`**: Broadcast when a new message is received in any conversation the user is part of.
  - **Payload**:
    ```json
    {
      "_id": "6a884eebe5d6aac9752239c5",
      "conversation": "6a882f71e5d6aac97521e90d",
      "sender": "6a882468e5d6aac97521e25e",
      "text": "Hey team!",
      "createdAt": "2026-08-21T13:13:15.383Z"
    }
    ```
- **`conversation:updated`**: Triggered when a group is created, renamed, or members/admins change.
  - **Payload**: Updated conversation object or delta notification.

---

## Error Handling & Status Codes

All non-2xx responses follow a standardized error structure:

```json
{
  "error": {
    "message": "Validation failed",
    "code": "VALIDATION_ERROR",
    "details": [
      {
        "path": "participantIds",
        "message": "a group needs at least 3 members"
      }
    ]
  }
}
```

| HTTP Status | Error Code | Description |
|---|---|---|
| `400 Bad Request` | `VALIDATION_ERROR` | Missing or invalid parameters in payload / query. |
| `401 Unauthorized` | `UNAUTHORIZED` | Invalid, missing, or expired JWT bearer token. |
| `403 Forbidden` | `FORBIDDEN` | Action not permitted (e.g. non-admin performing admin action). |
| `404 Not Found` | `NOT_FOUND` | Resource or conversation ID does not exist. |
| `500 Server Error` | `INTERNAL_SERVER_ERROR` | Unhandled server-side exception. |

---

## System Health

- **Endpoint**: `GET /health` (at server root)
- **Auth Required**: `None`
- **Response `200 OK`**:
  ```json
  {
    "status": "ok"
  }
  ```
