# SlideCraft 🎨✨

**AI-powered presentation builder** — Describe a topic, choose a theme, and Claude AI generates beautiful HTML presentations in seconds. Built with React, Node.js, and the Anthropic Claude API.

---

## Features

- 🤖 **AI Generation** — Claude AI creates complete, styled HTML presentations from a topic description
- 🎨 **Smart Themes** — Upload images, paste URLs, or choose presets to extract design themes
- 💬 **Contextual Comments** — Pin annotations to specific positions on any slide
- 👥 **Collaboration** — Invite teammates with view/comment/edit permissions
- 📧 **Pending Invites** — Send invites to users who don't have accounts yet
- ✏️ **AI Slide Editing** — Click a slide and describe changes in natural language
- 📽️ **Presentation Mode** — Full-screen, keyboard-navigable presentation view
- 🔐 **JWT Auth** — Secure authentication with token refresh

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, React Router, Zustand, Framer Motion |
| Backend | Node.js, Express, pg (PostgreSQL) |
| AI | Anthropic Claude API (Opus + Sonnet) |
| Database | PostgreSQL |
| Frontend Deploy | Netlify |
| Backend Deploy | Render |

---

## Getting Started (Local Development)

### Prerequisites

- Node.js 18+
- PostgreSQL database (or use [Supabase](https://supabase.com) free tier)
- Anthropic API key from [console.anthropic.com](https://console.anthropic.com)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/slidecraft.git
cd slidecraft
```

### 2. Set up the Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/slidecraft
DATABASE_SSL=false
JWT_SECRET=your_random_64_char_string
JWT_REFRESH_SECRET=another_random_64_char_string
ANTHROPIC_API_KEY=sk-ant-...
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Generate JWT secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Create the database:
```bash
# PostgreSQL
psql -U postgres -c "CREATE DATABASE slidecraft;"
npm run migrate  # or the schema auto-applies on first startup
```

Start the backend:
```bash
npm run dev  # or: npm start
```

### 3. Set up the Frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:3001/api
```

Start the frontend:
```bash
npm run dev
```

Open http://localhost:5173 🚀

---

## Deploying to Production

### Backend → Render

1. Create account at [render.com](https://render.com)
2. New → **Web Service** → Connect your GitHub repo
3. Settings:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Add a **PostgreSQL** database: New → PostgreSQL → copy `Internal Database URL`
5. Set Environment Variables:
   ```
   DATABASE_URL         = [from Render PostgreSQL]
   JWT_SECRET           = [generate a secure random string]
   JWT_REFRESH_SECRET   = [generate another secure random string]
   ANTHROPIC_API_KEY    = sk-ant-...
   FRONTEND_URL         = https://YOUR_APP.netlify.app
   NODE_ENV             = production
   ```
6. Deploy! Note your Render URL: `https://slidecraft-api.onrender.com`

### Frontend → Netlify

1. Create account at [netlify.com](https://netlify.com)
2. New Site → Import from Git → select your repo
3. Settings:
   - Base Directory: `frontend`
   - Build Command: `npm run build`
   - Publish Directory: `frontend/dist`
4. Set Environment Variables:
   ```
   VITE_API_URL = https://slidecraft-api.onrender.com/api
   ```
5. Deploy!

---

## Project Structure

```
slidecraft/
├── backend/
│   ├── server.js              # Express app entry point
│   ├── render.yaml            # Render deployment config
│   ├── db/
│   │   ├── connection.js      # PostgreSQL pool + init
│   │   └── schema.sql         # Database schema
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication
│   │   └── errorHandler.js    # Global error handler
│   ├── routes/
│   │   ├── auth.js            # Register, login, refresh
│   │   ├── presentations.js   # CRUD + AI generation
│   │   ├── comments.js        # Positional comments
│   │   └── shares.js          # Collaborators + invites
│   └── services/
│       └── claude.js          # Anthropic API integration
│
└── frontend/
    ├── netlify.toml           # Netlify deployment config
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── pages/
        │   ├── Landing.jsx    # Marketing landing page
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx  # Presentation list
        │   ├── Editor.jsx     # Main editor
        │   ├── SharedView.jsx # Public presentation view
        │   └── JoinInvite.jsx # Accept invite flow
        ├── components/
        │   ├── Navbar.jsx
        │   ├── GenerationWizard.jsx  # AI creation flow
        │   ├── ThemeSelector.jsx     # Upload/URL/preset themes
        │   ├── CommentPanel.jsx      # Threaded comments
        │   └── ShareModal.jsx        # Collaboration management
        ├── store/
        │   └── authStore.js          # Zustand auth state
        └── utils/
            └── api.js                # Axios API client
```

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout |
| GET  | `/api/auth/me` | Get current user |

### Presentations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/presentations` | List user's presentations |
| POST | `/api/presentations/generate` | AI-generate new presentation |
| POST | `/api/presentations` | Create blank presentation |
| GET  | `/api/presentations/:id` | Get presentation |
| PUT  | `/api/presentations/:id` | Update presentation |
| PATCH | `/api/presentations/:id/slide/:idx` | AI-edit single slide |
| DELETE | `/api/presentations/:id` | Delete presentation |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/presentations/:id/comments` | List comments |
| POST | `/api/presentations/:id/comments` | Add comment |
| PUT  | `/api/presentations/:id/comments/:cid` | Update comment |
| DELETE | `/api/presentations/:id/comments/:cid` | Delete comment |

### Collaborators
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/presentations/:id/collaborators` | List collaborators |
| POST | `/api/presentations/:id/collaborators` | Invite collaborator |
| PUT  | `/api/presentations/:id/collaborators/:cid` | Update permission |
| DELETE | `/api/presentations/:id/collaborators/:cid` | Remove collaborator |

---

## Environment Variables Reference

### Backend
| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | ✅ | JWT access token secret (min 32 chars) |
| `JWT_REFRESH_SECRET` | ✅ | JWT refresh token secret |
| `ANTHROPIC_API_KEY` | ✅ | Anthropic Claude API key |
| `FRONTEND_URL` | ✅ | Frontend URL for CORS (comma-separated for multiple) |
| `NODE_ENV` | | `production` or `development` |
| `DATABASE_SSL` | | Set to `false` for local dev without SSL |

### Frontend
| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | ✅ | Backend API URL |

---

## License

MIT
