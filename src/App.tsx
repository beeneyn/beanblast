import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LandingPage } from "./components/LandingPage";
import { AuthForm } from "./components/AuthForm";
import { MainMenu } from "./components/MainMenu";
import { GameLobby } from "./components/GameLobby";
import { MatchmakingLobby } from "./components/MatchmakingLobby";
import { Game } from "./components/Game";
import { HowToPlay } from "./components/HowToPlay";
import "./App.css";

type AppState =
  | { screen: "landing" }
  | { screen: "auth" }
  | { screen: "menu" }
  | { screen: "lobby"; gameId: string }
  | { screen: "matchmaking" }
  | { screen: "game"; gameState?: any; isOnline: boolean }
  | { screen: "offline" }
  | { screen: "howtoplay" };

function AppContent() {
  const { user, loading } = useAuth();
  const [state, setState] = useState<AppState>({ screen: "landing" });
  const [error, setError] = useState("");

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #0a0a15 0%, #1a1a2e 50%, #16213e 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{
          position: "absolute",
          top: "30%",
          left: "20%",
          width: "200px",
          height: "200px",
          background: "radial-gradient(circle, rgba(255, 107, 53, 0.15) 0%, transparent 70%)",
          borderRadius: "50%",
          filter: "blur(40px)",
          animation: "pulse 3s ease-in-out infinite",
        }} />
        <div style={{
          position: "absolute",
          bottom: "30%",
          right: "20%",
          width: "250px",
          height: "250px",
          background: "radial-gradient(circle, rgba(155, 89, 182, 0.1) 0%, transparent 70%)",
          borderRadius: "50%",
          filter: "blur(50px)",
          animation: "pulse 3s ease-in-out infinite 1s",
        }} />
        
        <div style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}>
          <div style={{
            width: "100px",
            height: "100px",
            marginBottom: "32px",
            animation: "bounce 1.5s ease-in-out infinite",
          }}>
            <img 
              src="/favicon.svg" 
              alt="Bean Blast" 
              style={{ 
                width: "100%", 
                height: "100%",
                filter: "drop-shadow(0 0 30px rgba(255, 107, 53, 0.5))",
              }} 
            />
          </div>
          
          <h1 style={{
            fontSize: "36px",
            fontWeight: "bold",
            background: "linear-gradient(135deg, #ff6b35, #f7931e)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            margin: "0 0 24px 0",
            letterSpacing: "-1px",
          }}>
            Bean Blast
          </h1>
          
          <div style={{
            display: "flex",
            gap: "8px",
            marginBottom: "16px",
          }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #ff6b35, #f7931e)",
                  animation: "loadingDot 1.4s ease-in-out infinite",
                  animationDelay: `${i * 0.2}s`,
                }}
              />
            ))}
          </div>
          
          <p style={{
            color: "rgba(255, 255, 255, 0.5)",
            fontSize: "16px",
            margin: 0,
          }}>
            Preparing your beans...
          </p>
        </div>
        
        <style>{`
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-15px); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 0.5; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.1); }
          }
          @keyframes loadingDot {
            0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
            40% { transform: scale(1); opacity: 1; }
          }
        `}</style>
      </div>
    );
  }

  if (state.screen === "landing" && !user) {
    return (
      <LandingPage
        onGetStarted={() => setState({ screen: "auth" })}
        onPlayOffline={() => setState({ screen: "offline" })}
        onHowToPlay={() => setState({ screen: "howtoplay" })}
      />
    );
  }

  if (state.screen === "landing" && user) {
    setState({ screen: "menu" });
    return null;
  }

  if (state.screen === "auth" && !user) {
    return (
      <AuthForm
        onPlayOffline={() => setState({ screen: "offline" })}
        onHowToPlay={() => setState({ screen: "howtoplay" })}
      />
    );
  }

  if (state.screen === "auth" && user) {
    setState({ screen: "menu" });
    return null;
  }

  if (state.screen === "menu") {
    return (
      <MainMenu
        onPlayOffline={() => setState({ screen: "offline" })}
        onHowToPlay={() => setState({ screen: "howtoplay" })}
        onCreateGame={async () => {
          try {
            const response = await fetch("/api/games", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ maxPlayers: 4 }),
              credentials: "include",
            });
            if (response.ok) {
              const data = await response.json();
              setState({ screen: "lobby", gameId: data.game.id });
            } else {
              const data = await response.json();
              setError(data.message || "Failed to create game");
            }
          } catch (e) {
            setError("Failed to create game");
          }
        }}
        onJoinGame={async (code) => {
          try {
            const response = await fetch("/api/games/join", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ joinCode: code }),
              credentials: "include",
            });
            if (response.ok) {
              const data = await response.json();
              setState({ screen: "lobby", gameId: data.game.id });
              return { success: true };
            } else {
              const data = await response.json();
              return {
                success: false,
                error: data.message || "Failed to join game",
              };
            }
          } catch (e) {
            return { success: false, error: "Failed to join game" };
          }
        }}
        onFindMatch={() => setState({ screen: "matchmaking" })}
      />
    );
  }

  if (state.screen === "howtoplay") {
    return (
      <HowToPlay
        onBack={() => setState(user ? { screen: "menu" } : { screen: "landing" })}
      />
    );
  }

  if (state.screen === "lobby") {
    return (
      <GameLobby
        gameId={state.gameId}
        onStart={(gameState) =>
          setState({ screen: "game", gameState, isOnline: true })
        }
        onLeave={() => setState({ screen: "menu" })}
      />
    );
  }

  if (state.screen === "matchmaking") {
    return (
      <MatchmakingLobby
        onGameReady={(gameId) => setState({ screen: "lobby", gameId })}
        onCancel={() => setState({ screen: "menu" })}
      />
    );
  }

  if (state.screen === "game" && state.isOnline) {
    return (
      <Game
        initialGameState={state.gameState}
        isOnline={true}
        currentUserId={user?.id}
        onExit={() => setState({ screen: "menu" })}
      />
    );
  }

  if (state.screen === "offline") {
    return (
      <Game
        isOnline={false}
        onExit={() => setState(user ? { screen: "menu" } : { screen: "landing" })}
      />
    );
  }

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
