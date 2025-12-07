import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LandingPage } from "./components/LandingPage";
import { AuthForm } from "./components/AuthForm";
import { MainMenu } from "./components/MainMenu";
import { GameLobby } from "./components/GameLobby";
import { Game } from "./components/Game";
import { HowToPlay } from "./components/HowToPlay";
import "./App.css";

type AppState =
  | { screen: "landing" }
  | { screen: "auth" }
  | { screen: "menu" }
  | { screen: "lobby"; gameId: string }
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
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
          color: "#f4e4bc",
          fontSize: "24px",
        }}
      >
        Loading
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
