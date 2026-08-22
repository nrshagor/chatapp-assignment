# Taghyeer — Real-Time Chat Platform

A modern, production-grade real-time chat application and showcase platform built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, and **Socket.io**.

---

## 🚀 Live Demo & Links

- **Part 1 (Chat Workspace)**: `/chat`
- **Part 2 (Showcase Landing Page)**: `/`
- **API Documentation (Part 1 Deliverable)**: [`API_DOCS.md`](./API_DOCS.md)
- **Authentication**: `/login` (includes quick-fill test accounts)

---

## 🛠️ Tech Stack & Dependencies

- **Framework**: [Next.js 14 (App Router)](https://nextjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/) for strict type safety
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with custom glassmorphism and dark themes
- **Real-time Engine**: [Socket.io Client](https://socket.io/) (bidirectional event stream)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Date Formatting**: [date-fns](https://date-fns.org/)

---

## 📦 Local Setup & Installation

1. **Clone the repository**:
   ```bash
   git clone <repo_url>
   cd taghyeer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**:
   Navigate to [http://localhost:3000](http://localhost:3000).

---

## 📝 Part 3 — Thought Process Write-up

### 1. Architecture, Libraries & Technical Trade-offs (Part 1)

#### Architecture Overview
- **Hybrid Communication Layer**: The frontend pairs a standard REST client (`lib/api.ts`) for deterministic CRUD operations (login, user search, group management, pagination) with a persistent Socket.io client (`lib/socket.ts`) for reactive event streaming (`message:new`, `conversation:updated`).
- **Unidirectional State Flow**: The chat view maintains a single source of truth for messages and active conversations. When a message is sent, an optimistic local state update is applied immediately, followed by server reconciliation.
- **Smart Auto-Scroll Logic**: In chat applications, force-scrolling down while a user is reading older history leads to frustrating UX. We implemented a distance-from-bottom threshold calculation (`scrollHeight - (scrollTop + clientHeight) < 120`). If the user is at the bottom, incoming messages auto-scroll smoothly; if the user has scrolled up, position is locked and a floating *"New messages ↓"* badge appears.
- **Cursor-Based Pagination**: Rather than offset-based pagination (which breaks when new messages arrive), messages are fetched backward using the oldest message's `_id` cursor (`before={id}`), ensuring history remains continuous without duplicates.

#### Trade-offs Considered
- **React Context vs. External State Stores (Zustand/Redux)**: For an application of this scope, React's Context API combined with focused component state provides clean separation without adding unnecessary boilerplate.
- **REST Send vs. WebSocket Send**: We prioritized sending messages via the REST endpoint with local optimistic update and relying on WebSocket broadcast for other participants, ensuring robust error handling with HTTP status codes and fallback if the socket temporarily drops.

---

### 2. Design Choices & Visual Direction (Part 2)

- **Dark-Mode-First Visual Identity**: Messaging tools are high-usage applications where dark mode reduces eye strain. We crafted a dark palette (`#070a13`, `#0b0f19`) elevated by subtle indigo/purple gradients and glassmorphism.
- **Interactive Live Sandbox**: Instead of static screenshots, the landing page includes a functional mini-chat simulator right on the hero section. This allows users to experience the feel of the UI instantly before entering the workspace.
- **Information Hierarchy**: The landing page flows naturally from a high-impact hero to key metrics, an interactive sandbox, core features, architecture deep-dive, and actionable CTAs.

---

### 3. Development Workflow & Approach

- Structured the project strictly in modular layers: type contracts first (`lib/types.ts`), followed by the API layer (`lib/api.ts`), real-time socket layer (`lib/socket.ts`), and modular atomic UI components.
- Wrote clean, production-level code with thorough error handling, input sanitization, and responsive mobile-first layouts.

---

### 4. API Observations & Handled Edge Cases

While testing and integrating the live backend (`https://frontend-task-chatapp.onrender.com`), we identified several nuances and handled them gracefully:

1. **Root vs. `/api` Prefix Inconsistency**:
   - The health check endpoint is served at root `/health`, whereas all REST resources are nested under `/api/*`.
   - The Socket.io connection must be established at the root origin (`https://frontend-task-chatapp.onrender.com`) without the `/api` prefix. Handled by creating dedicated baseURL constants.

2. **Group Member Minimum Requirement**:
   - The backend validates that a group conversation must contain at least 3 members (creator + 2 participants). If fewer are sent, it returns `400 Validation Error` (`a group needs at least 3 members`).
   - We implemented client-side validation in the `CreateGroupModal` to enforce selecting at least 2 other contacts before submission is enabled.

3. **Backend Acceptance of Empty/Whitespace Messages**:
   - The backend allows empty strings `""` or whitespace `" "` if posted directly.
   - We implemented strict client-side trimming and validation in `ChatPanel` and `lib/api.ts` so users cannot dispatch empty messages.

4. **Participant Structure Divergence**:
   - Direct conversation creation returns raw string user IDs in `participants: string[]`, while `GET /conversations` populates a `participant: { _id, name, phone }` object.
   - We normalized these structures so the UI renders names and avatars consistently across all conversation types.

---

### 5. Future Enhancements (With More Time)

- **End-to-End Encryption (E2EE)**: Implement Web Crypto API client-side key exchange for zero-knowledge message security.
- **File & Media Attachments**: Support image and document uploads with CDN preview generation.
- **Typing Indicators & Read Receipts**: Dispatch `user:typing` events over the socket stream.
- **Voice / Audio Notes**: Record and stream audio blobs directly in chat bubbles.
- **Offline Message Cache**: Integrate IndexedDB with a Service Worker for full offline history access.

---

## 📄 License
MIT © 2026 Taghyeer. All rights reserved.
