# Starlight Digits

A real-time, two-player number guessing game built for long-distance couples and friends. Create a room, choose 3–6 digits (default 4), lock in your secret numbers, watch every digit your partner types and erases live over WebSockets, and race turn-by-turn (60 seconds per round) to crack each other's code.

## Features

- **Room-Based Matchmaking**: Enter any Room ID and username to create a room (first player becomes Admin) or join an existing room (up to 2 players).
- **Admin Controls**: The room Admin selects the digit length (3–6 digits, default 4) and starts each round.
- **Live Keystroke Mirroring**: Watch your partner type and erase digits in real time on your screen.
- **Smart Guess Clues**: After every guess, automatically shows how many digits are **Included** in the secret number and how many are in the **Exact** right place (e.g., secret `2345`, guess `2354` → `4 Included`, `2 Exact`).
- **60-Second Turn Timer**: Synchronized server-authoritative countdown per turn.
- **Disconnect Pause & Instant Rejoin**: If either player disconnects mid-game, the timer and game pause safely. Rejoining with the exact same Room ID and username restores their session, secret number, and resumes the timer.
- **Emoji Reactions & Web Audio SFX**: Send live floating emoji vibes (`❤️ 🤔 🔥 😱 😂 ✨`) and enjoy subtle synthesized sounds with a mute toggle.

## Local Development

```bash
# 1. Install dependencies for both server and client
npm run install:all

# 2. Start the backend WebSocket server (runs on http://localhost:3001)
npm run dev:server

# 3. In a second terminal, start the frontend Vite dev server (runs on http://localhost:5173)
npm run dev:client
```

Open `http://localhost:5173` in two browser windows (or regular + incognito) to play locally.

## Free Deployment (Render + Vercel)

### 1. Deploy the Backend on Render (Free Web Service)
1. Push this repository to GitHub.
2. In [Render](https://render.com/), click **New +** → **Web Service** and connect your GitHub repository.
3. Configure the service:
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
4. Add Environment Variables on Render (you can add `CLIENT_URL` after deploying Vercel, then redeploy):
   - `CLIENT_URL`: `https://your-app-name.vercel.app` (supports comma-separated URLs if needed)
5. Deploy and copy your Render URL (e.g. `https://starlight-digits-server.onrender.com`).

### 2. Deploy the Frontend on Vercel (Free Hobby Plan)
1. In [Vercel](https://vercel.com/), click **Add New...** → **Project** and import the same GitHub repository.
2. Configure the project:
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variable:
   - `VITE_SERVER_URL`: `https://starlight-digits-server.onrender.com` (your Render backend URL, with no trailing slash)
4. Click **Deploy**.
5. Copy your live Vercel URL (`https://your-app-name.vercel.app`), set it as `CLIENT_URL` in Render's Environment settings, and save so Render allows CORS from your Vercel domain.
