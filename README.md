# AnonChat

A privacy-first anonymous random stranger chat app. No accounts, no history, no trace.

**Stack:** Next.js 15 · TypeScript · Tailwind CSS · Firebase Anonymous Auth · Cloud Firestore · Vercel

---

## Features

- 🕵️ **Fully anonymous** — Firebase Anonymous Auth, no email or password
- ⚡ **Instant matching** — random one-on-one pairing via Firestore queue
- 💬 **Real-time chat** — Firestore live subscriptions
- 🔒 **No history** — ended chats vanish from the UI
- 🚫 **Block & report** — safety moderation built in
- ♻️ **Session recovery** — refresh during an active chat and return to it
- 🚀 **Vercel-ready** — deploy in minutes

---

## Project Structure

```
anonychat/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── globals.css             # Global styles
│   ├── page.tsx                # Landing page (/)
│   ├── start/
│   │   └── page.tsx            # Matchmaking page (/start)
│   ├── chat/
│   │   └── [chatId]/
│   │       └── page.tsx        # Active chat (/chat/:id)
│   ├── ended/
│   │   └── page.tsx            # Post-chat screen (/ended)
│   └── settings/
│       └── page.tsx            # Minimal settings (/settings)
│
├── components/
│   ├── chat/
│   │   ├── ChatBubble.tsx      # Message bubble
│   │   ├── ChatHeader.tsx      # Chat top bar
│   │   ├── MessageInput.tsx    # Text input + send
│   │   ├── ReportModal.tsx     # Report dialog
│   │   └── BlockModal.tsx      # Block confirmation
│   └── ui/
│       ├── Button.tsx          # Reusable button
│       ├── AliasTag.tsx        # Alias display badge
│       ├── Spinner.tsx         # Loading states
│       └── Modal.tsx           # Base modal
│
├── firebase/
│   ├── config.ts               # Firebase init
│   └── refs.ts                 # Collection/doc refs
│
├── hooks/
│   ├── useAuth.ts              # Anonymous auth hook
│   ├── useAppUser.ts           # Firestore user subscription
│   ├── useChat.ts              # Real-time chat + messages
│   └── useMatchmaking.ts       # Queue + polling logic
│
├── lib/
│   ├── alias.ts                # Random alias generator
│   └── utils.ts                # cn(), formatTime(), etc.
│
├── services/
│   ├── auth.ts                 # signInAnon, bootstrapUser
│   ├── user.ts                 # getUser, updateUserStatus, etc.
│   ├── matchmaking.ts          # matchmake(), cancelMatchmaking()
│   ├── chat.ts                 # sendMessage, endChat, subscribeChat
│   └── moderation.ts           # blockUser, reportUser
│
├── types/
│   └── index.ts                # All TypeScript types
│
├── firestore.rules             # Firestore security rules
├── firestore.indexes.json      # Required Firestore indexes
├── firebase.json               # Firebase CLI config
├── .env.example                # Environment variable template
└── vercel.json                 # Vercel deployment config
```

---

## Local Setup

### 1. Clone & Install

```bash
git clone https://github.com/your-username/anonychat.git
cd anonychat
npm install
```

### 2. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (disable Analytics if you want)
3. Go to **Project Settings → General → Your Apps**
4. Click **Add App → Web**
5. Copy the Firebase config object

### 3. Enable Firebase Services

In your Firebase project:

**Authentication:**
- Go to Authentication → Sign-in method
- Enable **Anonymous** provider

**Firestore:**
- Go to Firestore Database
- Click **Create database**
- Choose **Production mode** (rules are applied below)
- Select a region close to your users

### 4. Configure Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Firebase config values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 5. Deploy Firestore Rules & Indexes

Install the Firebase CLI if you haven't:

```bash
npm install -g firebase-tools
firebase login
```

Set your project:

```bash
firebase use your-project-id
```

Deploy rules and indexes:

```bash
firebase deploy --only firestore
```

### 6. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploying to Vercel

### Option A: Vercel CLI

```bash
npm install -g vercel
vercel
```

Follow the prompts. When asked about environment variables, add all `NEXT_PUBLIC_FIREBASE_*` values.

### Option B: Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your GitHub repository
4. Under **Environment Variables**, add all values from `.env.example`
5. Click **Deploy**

> **Important:** Vercel automatically detects Next.js. No additional build configuration is needed.

---

## Firestore Data Schema

### `users/{uid}`
```
uid: string
alias: string           // e.g. "Shadow17"
status: "idle" | "waiting" | "matched" | "offline"
createdAt: Timestamp
lastSeen: Timestamp
isBanned: boolean
activeChatId: string | null
```

### `queue/{uid}`
```
uid: string
joinedAt: Timestamp
status: "waiting"
```

### `chats/{chatId}`
```
participants: string[]  // [uid1, uid2]
createdAt: Timestamp
status: "active" | "ended"
lastMessage: string | null
lastMessageAt: Timestamp | null
endedBy: string | null
```

### `chats/{chatId}/messages/{messageId}`
```
senderId: string
text: string
createdAt: Timestamp
type: "text"
```

### `reports/{reportId}`
```
reporterId: string
reportedUserId: string
chatId: string
reason: string
details: string
createdAt: Timestamp
```

### `blocks/{blockId}`
```
blockerId: string
blockedUserId: string
createdAt: Timestamp
```

---

## How Matchmaking Works

1. User clicks **Find Someone**
2. App checks if user already has an `activeChatId` → redirect to that chat
3. App fetches blocked user IDs for filtering
4. App queries `queue` collection ordered by `joinedAt` (oldest first)
5. Skips: self, banned users, blocked users, users already in a chat
6. **If a valid candidate found:** Firestore transaction atomically:
   - Creates `chats/{chatId}` document
   - Updates both users' `status` → `matched`, `activeChatId` → chatId
   - Deletes both queue entries
7. **If no candidate:** Adds current user to `queue`, sets status → `waiting`
8. A Firestore `onSnapshot` listener on the user doc detects when they get matched (triggered by the other user's matchmaking call) and navigates them to the chat

---

## Security Notes

- All data writes are authenticated (Firebase Anonymous Auth required)
- Users can only update their own `users/{uid}` document
- Chat messages can only be sent by participants
- Blocks and reports are write-once (no update/delete)
- Ended chats are kept in Firestore for moderation but never surfaced to users in the UI
- No real identity is stored anywhere

---

## Extending the App

| Feature | Where to add |
|---|---|
| Typing indicators | Add `isTyping` field to chat doc, update on keypress |
| Image messages | Firebase Storage + `type: "image"` messages |
| Admin panel | Separate Next.js route reading `reports` collection (server-side) |
| Rate limiting | Firebase App Check + Cloud Functions |
| Presence/online status | Firebase Realtime Database (better for presence than Firestore) |

---

## License

MIT
