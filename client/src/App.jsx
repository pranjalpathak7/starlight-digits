import { useCallback, useEffect, useRef, useState } from 'react';
import AmbientBackground from './components/AmbientBackground';
import HeaderBar from './components/HeaderBar';
import GameScreen from './screens/GameScreen';
import LandingScreen from './screens/LandingScreen';
import LobbyScreen from './screens/LobbyScreen';
import SecretSetupScreen from './screens/SecretSetupScreen';
import VictoryScreen from './screens/VictoryScreen';
import { socket } from './socket';
import { sound } from './utils/sound';

const SESSION_KEY = 'starlight_digits_session';

function readSavedSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.roomId && parsed?.username) return parsed;
  } catch {
    // Ignore storage error
  }
  return null;
}

function saveSession(roomId, username) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ roomId, username }));
  } catch {
    // Ignore storage error
  }
}

function clearSavedSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage error
  }
}

export default function App() {
  const saved = readSavedSession();

  const [connected, setConnected] = useState(socket.connected);
  const [room, setRoom] = useState(null);
  const [partnerDraft, setPartnerDraft] = useState('');
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [loadingJoin, setLoadingJoin] = useState(false);
  const [error, setError] = useState('');
  const [muted, setMuted] = useState(() => sound.isMuted());
  const [floatingReactions, setFloatingReactions] = useState([]);

  const activeCredsRef = useRef(saved);

  const applyRoomState = useCallback((state) => {
    if (!state) return;
    if (typeof state.serverNow === 'number') {
      setServerOffsetMs(state.serverNow - Date.now());
    }
    setRoom(state);
    setPartnerDraft(state.liveDraft || '');
    setError('');
  }, []);

  const joinRoomWithCreds = useCallback(
    (roomId, username, { silentError = false } = {}) => {
      const cleanRoom = roomId.trim().toUpperCase();
      const cleanName = username.trim();
      if (!cleanRoom || !cleanName) return;

      setLoadingJoin(true);
      if (!silentError) setError('');

      socket.emit('room:join', { roomId: cleanRoom, username: cleanName }, (res) => {
        setLoadingJoin(false);
        if (res?.ok && res.state) {
          activeCredsRef.current = { roomId: res.state.roomId, username: cleanName };
          saveSession(res.state.roomId, cleanName);
          applyRoomState(res.state);
        } else {
          if (!silentError) {
            setError(res?.error || 'Could not join room.');
          } else {
            // Saved session is stale or invalid; return cleanly to landing
            activeCredsRef.current = null;
            clearSavedSession();
          }
        }
      });
    },
    [applyRoomState]
  );

  useEffect(() => {
    const onConnect = () => {
      setConnected(true);
      if (activeCredsRef.current) {
        joinRoomWithCreds(
          activeCredsRef.current.roomId,
          activeCredsRef.current.username,
          { silentError: true }
        );
      }
    };

    const onDisconnect = () => {
      setConnected(false);
    };

    const onRoomState = (state) => {
      applyRoomState(state);
    };

    const onLiveTyping = ({ value }) => {
      setPartnerDraft(value || '');
      sound.playPartnerTick();
    };

    const onReaction = ({ id, emoji, fromName }) => {
      sound.playReaction();
      const x = 15 + Math.floor(Math.random() * 70);
      setFloatingReactions((prev) => [...prev.slice(-14), { id, emoji, fromName, x }]);
      setTimeout(() => {
        setFloatingReactions((prev) => prev.filter((item) => item.id !== id));
      }, 2700);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('room:state', onRoomState);
    socket.on('typing:live', onLiveTyping);
    socket.on('reaction:received', onReaction);

    if (socket.connected && activeCredsRef.current && !room) {
      onConnect();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('room:state', onRoomState);
      socket.off('typing:live', onLiveTyping);
      socket.off('reaction:received', onReaction);
    };
  }, [applyRoomState, joinRoomWithCreds, room]);

  const handleLeaveRoom = () => {
    socket.emit('room:leave', () => {
      activeCredsRef.current = null;
      clearSavedSession();
      setRoom(null);
      setPartnerDraft('');
      setError('');
    });
  };

  const handleSetDigits = (digitCount) => {
    socket.emit('room:setDigits', { digitCount }, (res) => {
      if (!res?.ok) setError(res?.error || 'Could not update digit count.');
    });
  };

  const handleStartGame = () => {
    setError('');
    socket.emit('game:start', (res) => {
      if (!res?.ok) setError(res?.error || 'Could not start game.');
    });
  };

  const handleSubmitSecret = (secret) =>
    new Promise((resolve) => {
      setError('');
      socket.emit('game:submitSecret', { secret }, (res) => {
        if (!res?.ok) {
          setError(res?.error || 'Could not lock secret.');
          resolve(false);
        } else {
          resolve(true);
        }
      });
    });

  const handleTypingUpdate = useCallback((value) => {
    socket.emit('typing:update', { value });
  }, []);

  const handleSubmitGuess = (guess) =>
    new Promise((resolve) => {
      setError('');
      socket.emit('game:submitGuess', { guess }, (res) => {
        if (!res?.ok) {
          setError(res?.error || 'Could not submit guess.');
          resolve(false);
        } else {
          resolve(true);
        }
      });
    });

  const handleSendReaction = useCallback((emoji) => {
    socket.emit('reaction:send', { emoji });
  }, []);

  const handleToggleMute = () => {
    setMuted(sound.toggleMute());
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <AmbientBackground />

      {!room ? (
        <LandingScreen
          initialRoomId={saved?.roomId || ''}
          initialUsername={saved?.username || ''}
          connected={connected}
          loading={loadingJoin}
          error={error}
          onJoin={(roomId, username) => joinRoomWithCreds(roomId, username)}
        />
      ) : (
        <>
          <HeaderBar
            room={room}
            connected={connected}
            muted={muted}
            onToggleMute={handleToggleMute}
            onLeaveRoom={handleLeaveRoom}
          />

          {room.phase === 'lobby' && (
            <LobbyScreen
              room={room}
              onSetDigits={handleSetDigits}
              onStartGame={handleStartGame}
              error={error}
            />
          )}

          {room.phase === 'setup' && (
            <SecretSetupScreen
              room={room}
              onSubmitSecret={handleSubmitSecret}
              error={error}
            />
          )}

          {room.phase === 'playing' && (
            <GameScreen
              room={room}
              partnerDraft={partnerDraft}
              serverOffsetMs={serverOffsetMs}
              floatingReactions={floatingReactions}
              onTypingUpdate={handleTypingUpdate}
              onSubmitGuess={handleSubmitGuess}
              onSendReaction={handleSendReaction}
              error={error}
            />
          )}

          {room.phase === 'finished' && (
            <VictoryScreen
              room={room}
              floatingReactions={floatingReactions}
              onSetDigits={handleSetDigits}
              onPlayAgain={handleStartGame}
              onSendReaction={handleSendReaction}
              error={error}
            />
          )}
        </>
      )}
    </div>
  );
}
