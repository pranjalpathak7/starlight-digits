# Starlight Digits

A real-time, two-player secret number guessing game built for long-distance couples and friends. Create a private room, pick your secret number, watch every digit your partner types and erases live over WebSockets, and race turn-by-turn to crack each other's code.

---

## Features

- **Room-Based Matchmaking & Admin Controls**
  - Enter any Room ID and username to create a room (first player becomes the room **Admin**) or join an open room (maximum 2 players per room).
  - The Admin chooses the secret number length (**3 to 6 digits**, with **4** pre-selected) and starts each round.
- **Live Keystroke Mirroring**
  - Every digit typed or erased by the active player appears and disappears instantaneously on the opponent's screen in real time.
- **10-Second Guess Result Reveal & Closeness Encouragement**
  - After every guess, both players see a 10-second bottom result card displaying the guessed digits, **Correct Digits**, **Correct Place**, and a dynamic encouragement message tailored to how close the guess was before the next turn begins.
- **Simultaneous Side-by-Side Guess History**
  - Both players' past guesses are displayed side by side at the bottom of the screen (yours on the left, your partner's on the right, newest on top), showing each guessed number alongside its `Correct` and `Exact` counts.
- **Synchronized 60-Second Turns**
  - Each player gets 60 seconds per turn with a server-authoritative countdown ring.
- **Resilient Pause & Exact-Username Rejoin**
  - If either player disconnects or leaves mid-game, the active timer freezes and all scores, round progress, secrets, and guess history remain intact while the offline player's name is faded.
  - Only the disconnected player can rejoin that room using their exact same Room ID and username, resuming right from the frozen moment.
  - Rooms are automatically deleted as soon as both players leave.
- **Mobile-First Virtual Keypad UI**
  - Single-line mobile header, compact responsive layout, custom on-screen numeric keypad (no disruptive native mobile keyboard popups), physical desktop keyboard support, floating emoji reactions (`❤️ 🤔 🔥 😱 😂 ✨`), and synthesized Web Audio sound effects with a mute toggle.

---

## How to Play

1. **Create or Join a Room:** Player 1 enters a Room ID and username to create the room as Admin; Player 2 joins with the same Room ID and their own username.
2. **Choose Digit Length:** The Admin selects **3, 4, 5, or 6 digits** and clicks **Start Game**.
3. **Lock Secret Numbers:** Both players secretly enter (or randomize) an *n*-digit number. Once both lock in, Round 1 begins.
4. **Take Turns Guessing:**
   - On your turn, enter an *n*-digit guess within 60 seconds.
   - After submitting, a 10-second clue card reveals:
     - **Correct Digits:** How many digits from your guess exist in the opponent's secret number.
     - **Correct Place:** How many of those digits are in the exact right position.
   - *Example:* If the secret number is `2345` and you guess `2354`, you get **4 Correct** and **2 Exact**.
5. **Win the Round:** Turns alternate until one player matches every digit in the exact place!

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Socket.IO Client, Lucide React, Canvas Confetti, Web Audio API
- **Backend:** Node.js, Express, Socket.IO

---

## Project Structure

```text
starlight-digits/
├── client/                  # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/      # AmbientBackground, CountdownRing, DigitSlots, GuessHistory,
│   │   │                    # GuessResultPopup, HeaderBar, NumericKeypad, ReactionBar
│   │   ├── screens/         # LandingScreen, LobbyScreen, SecretSetupScreen,
│   │   │                    # GameScreen, VictoryScreen
│   │   ├── utils/sound.js   # Web Audio synthesizer
│   │   └── socket.js        # Socket.IO client configuration
├── server/                  # Node.js + Express + Socket.IO backend
│   ├── gameLogic.js         # Digit validation, guess evaluation, encouragement tiers
│   ├── roomManager.js       # Room lifecycle, timers, pause/rejoin state machine
│   └── index.js             # Express + Socket.IO server entry point
└── package.json             # Workspace helper scripts
```

---

## Running Locally

```bash
# Install dependencies for both server and client
npm run install:all

# Start the WebSocket backend (http://localhost:3001)
npm run dev:server

# In a second terminal, start the frontend dev server (http://localhost:5173)
npm run dev:client
```

Open `http://localhost:5173` in two separate browser tabs (or regular + incognito windows) to play locally.
