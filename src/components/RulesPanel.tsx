import { useState, useEffect } from "react";
import {
  RulesConfig,
  DEFAULT_RULES,
  GameMode,
  GAME_MODE_PRESETS,
  BASE_CARD_COUNTS,
  HEALING_CARDS,
  DEFENSE_CARDS,
} from "../types/game";

interface CustomCard {
  id: string;
  name: string;
  description: string | null;
  cardType: string;
  actionCost: number;
  effectDsl: any;
}

interface RulesPanelProps {
  rules: RulesConfig;
  onChange: (rules: RulesConfig) => void;
  onClose: () => void;
}

export const RulesPanel = ({ rules, onChange, onClose }: RulesPanelProps) => {
  const [customCards, setCustomCards] = useState<CustomCard[]>([]);
  const [loadingCustomCards, setLoadingCustomCards] = useState(true);

  useEffect(() => {
    fetch('/api/custom-cards/deck-building', { credentials: 'include' })
      .then(res => res.ok ? res.json() : { cards: [] })
      .then(data => setCustomCards(data.cards || []))
      .catch(() => setCustomCards([]))
      .finally(() => setLoadingCustomCards(false));
  }, []);

  const toggleCustomCard = (cardId: string) => {
    const current = rules.customCardIds || [];
    const updated = current.includes(cardId)
      ? current.filter(id => id !== cardId)
      : [...current, cardId];
    onChange({ ...rules, customCardIds: updated });
  };
  const updateRule = <K extends keyof RulesConfig>(
    key: K,
    value: RulesConfig[K],
  ) => {
    onChange({ ...rules, [key]: value });
  };

  const updateCardCount = (cardName: string, count: number) => {
    onChange({
      ...rules,
      cardCounts: {
        ...rules.cardCounts,
        [cardName]: Math.max(0, Math.min(10, count)),
      },
    });
  };

  const selectMode = (mode: GameMode) => {
    const preset = GAME_MODE_PRESETS[mode];

    if (mode === "custom") {
      onChange({
        ...rules,
        gameMode: "custom",
      });
    } else {
      onChange({
        ...DEFAULT_RULES,
        ...preset.rules,
        gameMode: mode,
        startingBeans: rules.startingBeans,
        startingHandSize: rules.startingHandSize,
        actionsPerTurn: rules.actionsPerTurn,
        canStartingBeans: rules.canStartingBeans,
        potStartingBeans: rules.potStartingBeans,
      });
    }
  };

  const resetToDefaults = () => {
    onChange({ ...DEFAULT_RULES });
  };

  const currentPreset = GAME_MODE_PRESETS[rules.gameMode];
  const isCustomMode = rules.gameMode === "custom";

  const modeIcons: Record<GameMode, string> = {
    normal: "🎮",
    hardcore: "💀",
    shields_out: "⚔️",
    custom: "🔧",
  };

  const modeColors: Record<GameMode, string> = {
    normal: "#27ae60",
    hardcore: "#e74c3c",
    shields_out: "#e67e22",
    custom: "#9b59b6",
  };

  const cardGroups = {
    Attack: ["Flick!", "Roast", "Musical Fruit", "Bean Bomb"],
    Steal: ["Bean Burrito", "Pickpocket", "Bean Heist", "Pot Raid"],
    Healing: ["Fresh Can", "Magic Stalk", "Coffee Bean", "Lucky Bean"],
    Defense: ["Tin Can"],
    Special: ["Kick The Can", "Market Crash", "The Big Spoon", "Bean Swap", "Equally Balanced", "Time Out", "Mind Scramble", "Blind Bean"],
    Wildcard: ["Wild Bean", "Soul Reaper", "Can Crusher", "Effect Card"],
  };

  const cardEmojis: Record<string, string> = {
    "Flick!": "👆",
    Roast: "🔥",
    "Musical Fruit": "🎵",
    "Bean Bomb": "💣",
    "Bean Burrito": "🌯",
    "Pickpocket": "🕵️",
    "Bean Heist": "🦹",
    "Pot Raid": "🏴‍☠️",
    "Fresh Can": "🥫",
    "Magic Stalk": "🌱",
    "Coffee Bean": "☕",
    "Lucky Bean": "🍀",
    "Tin Can": "🛡️",
    "Time Out": "⏭️",
    "Kick The Can": "🦵",
    "Market Crash": "📉",
    "The Big Spoon": "🥄",
    "Bean Swap": "🔄",
    "Equally Balanced": "⚖️",
    "Mind Scramble": "🌀",
    "Blind Bean": "🙈",
    "Wild Bean": "🌈",
    "Soul Reaper": "💀",
    "Can Crusher": "💪",
    "Effect Card": "🎭",
  };

  const isCardDisabled = (cardName: string): boolean => {
    if (isCustomMode) return false;
    if (rules.gameMode === "hardcore" && HEALING_CARDS.includes(cardName))
      return true;
    if (rules.gameMode === "shields_out" && DEFENSE_CARDS.includes(cardName))
      return true;
    return false;
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0, 0, 0, 0.9)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "20px",
      }}
    >
      <div
        style={{
          background: "linear-gradient(180deg, #3d2817, #2c1810)",
          borderRadius: "20px",
          padding: "24px",
          border: "4px solid #8b5a2b",
          maxWidth: "700px",
          width: "100%",
          maxHeight: "85vh",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h2 style={{ color: "#f5deb3", margin: 0, fontSize: "24px" }}>
            Game Setup
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "#f5deb3",
              fontSize: "24px",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <div
          style={{
            background: "rgba(0, 0, 0, 0.3)",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "16px",
          }}
        >
          <h3
            style={{ color: "#f1c40f", margin: "0 0 12px 0", fontSize: "16px" }}
          >
            Select Game Mode
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "10px",
            }}
          >
            {(Object.keys(GAME_MODE_PRESETS) as GameMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => selectMode(mode)}
                style={{
                  background:
                    rules.gameMode === mode
                      ? `linear-gradient(145deg, ${modeColors[mode]}, ${modeColors[mode]}aa)`
                      : "rgba(255, 255, 255, 0.1)",
                  border:
                    rules.gameMode === mode
                      ? `3px solid ${modeColors[mode]}`
                      : "2px solid rgba(255, 255, 255, 0.2)",
                  borderRadius: "12px",
                  padding: "12px 8px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ fontSize: "24px", marginBottom: "4px" }}>
                  {modeIcons[mode]}
                </div>
                <div
                  style={{
                    color: rules.gameMode === mode ? "white" : "#f5deb3",
                    fontSize: "11px",
                    fontWeight: rules.gameMode === mode ? "bold" : "normal",
                  }}
                >
                  {GAME_MODE_PRESETS[mode].name.replace(" Mode", "")}
                </div>
              </button>
            ))}
          </div>

          <div
            style={{
              marginTop: "12px",
              padding: "10px",
              background: `rgba(${rules.gameMode === "normal" ? "39, 174, 96" : rules.gameMode === "hardcore" ? "231, 76, 60" : rules.gameMode === "shields_out" ? "230, 126, 34" : "155, 89, 182"}, 0.2)`,
              borderRadius: "8px",
              border: `1px solid ${modeColors[rules.gameMode]}`,
            }}
          >
            <div
              style={{
                color: modeColors[rules.gameMode],
                fontSize: "14px",
                fontWeight: "bold",
              }}
            >
              {currentPreset.name}
            </div>
            <div
              style={{ color: "#d4a574", fontSize: "12px", marginTop: "4px" }}
            >
              {currentPreset.description}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              background: "rgba(0, 0, 0, 0.3)",
              borderRadius: "12px",
              padding: "16px",
            }}
          >
            <h3
              style={{
                color: "#f1c40f",
                margin: "0 0 12px 0",
                fontSize: "16px",
              }}
            >
              Basic Settings
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <div>
                <label
                  style={{
                    color: "#f5deb3",
                    fontSize: "13px",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Starting Beans
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={rules.startingBeans}
                  onChange={(e) =>
                    updateRule(
                      "startingBeans",
                      Math.max(1, Math.min(50, parseInt(e.target.value) || 1)),
                    )
                  }
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  style={{
                    color: "#f5deb3",
                    fontSize: "13px",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Starting Hand Size
                </label>
                <input
                  type="number"
                  min="1"
                  max="25"
                  value={rules.startingHandSize}
                  onChange={(e) =>
                    updateRule(
                      "startingHandSize",
                      Math.max(1, Math.min(25, parseInt(e.target.value) || 1)),
                    )
                  }
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  style={{
                    color: "#f5deb3",
                    fontSize: "13px",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Actions Per Turn
                </label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={rules.actionsPerTurn}
                  onChange={(e) =>
                    updateRule(
                      "actionsPerTurn",
                      Math.max(1, Math.min(5, parseInt(e.target.value) || 1)),
                    )
                  }
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  style={{
                    color: "#f5deb3",
                    fontSize: "13px",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  The Can (Bank) Beans
                </label>
                <input
                  type="number"
                  min="0"
                  max="200"
                  value={rules.canStartingBeans}
                  onChange={(e) =>
                    updateRule(
                      "canStartingBeans",
                      Math.max(0, Math.min(200, parseInt(e.target.value) || 0)),
                    )
                  }
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  style={{
                    color: "#f5deb3",
                    fontSize: "13px",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Starting Pot (Jackpot)
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={rules.potStartingBeans}
                  onChange={(e) =>
                    updateRule(
                      "potStartingBeans",
                      Math.max(0, Math.min(50, parseInt(e.target.value) || 0)),
                    )
                  }
                  style={inputStyle}
                />
              </div>

              <div
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input
                  type="checkbox"
                  id="ghostMode"
                  checked={rules.enableGhostMode}
                  onChange={(e) =>
                    updateRule("enableGhostMode", e.target.checked)
                  }
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                />
                <label
                  htmlFor="ghostMode"
                  style={{
                    color: "#f5deb3",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  Enable Ghost Mode
                </label>
              </div>

              <div
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input
                  type="checkbox"
                  id="disableUpgradedCards"
                  checked={rules.disableUpgradedCards || false}
                  onChange={(e) =>
                    updateRule("disableUpgradedCards", e.target.checked)
                  }
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                />
                <label
                  htmlFor="disableUpgradedCards"
                  style={{
                    color: "#f5deb3",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  Disable Upgraded Cards (use base cards only)
                </label>
              </div>

              <div>
                <label
                  style={{
                    color: "#f5deb3",
                    fontSize: "13px",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  ⚔️ Sudden Death Turn (0 = disabled)
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  value={rules.suddenDeathTurn ?? 100}
                  onChange={(e) =>
                    updateRule(
                      "suddenDeathTurn",
                      Math.max(0, Math.min(500, parseInt(e.target.value) || 0)),
                    )
                  }
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  style={{
                    color: "#f5deb3",
                    fontSize: "13px",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  🌀 Effect Card Duration (turns)
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={rules.effectDuration ?? 3}
                  onChange={(e) =>
                    updateRule(
                      "effectDuration",
                      Math.max(1, Math.min(10, parseInt(e.target.value) || 3)),
                    )
                  }
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          <div
            style={{
              background: "rgba(0, 0, 0, 0.3)",
              borderRadius: "12px",
              padding: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <h3 style={{ color: "#f1c40f", margin: 0, fontSize: "16px" }}>
                Deck Customization
              </h3>
              {!isCustomMode && (
                <div
                  style={{
                    color: "#9b59b6",
                    fontSize: "11px",
                    background: "rgba(155, 89, 182, 0.2)",
                    padding: "4px 8px",
                    borderRadius: "4px",
                  }}
                >
                  Switch to Custom mode to edit all cards
                </div>
              )}
            </div>

            {Object.entries(cardGroups).map(([groupName, cards]) => (
              <div key={groupName} style={{ marginBottom: "12px" }}>
                <div
                  style={{
                    color: "#d4a574",
                    fontSize: "12px",
                    marginBottom: "6px",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  {groupName}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {cards.map((cardName) => {
                    const disabled = isCardDisabled(cardName);
                    return (
                      <div
                        key={cardName}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          background: disabled
                            ? "rgba(231, 76, 60, 0.2)"
                            : "rgba(255, 255, 255, 0.1)",
                          borderRadius: "8px",
                          padding: "6px 10px",
                          opacity: disabled ? 0.6 : 1,
                          border: disabled
                            ? "1px solid rgba(231, 76, 60, 0.5)"
                            : "none",
                        }}
                      >
                        <span style={{ fontSize: "16px" }}>
                          {cardEmojis[cardName]}
                        </span>
                        <span
                          style={{
                            color: disabled ? "#e74c3c" : "#f5deb3",
                            fontSize: "12px",
                            textDecoration: disabled ? "line-through" : "none",
                          }}
                        >
                          {cardName}
                        </span>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={
                            rules.cardCounts[cardName] ??
                            BASE_CARD_COUNTS[cardName]
                          }
                          onChange={(e) =>
                            updateCardCount(
                              cardName,
                              parseInt(e.target.value) || 0,
                            )
                          }
                          disabled={disabled}
                          style={{
                            ...inputStyle,
                            width: "50px",
                            padding: "4px 6px",
                            opacity: disabled ? 0.5 : 1,
                            cursor: disabled ? "not-allowed" : "text",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              background: "rgba(155, 89, 182, 0.1)",
              borderRadius: "12px",
              padding: "12px 16px",
              border: "1px solid rgba(155, 89, 182, 0.3)",
            }}
          >
            <h3
              style={{
                color: "#9b59b6",
                margin: "0 0 12px 0",
                fontSize: "14px",
              }}
            >
              🎨 Custom Cards
            </h3>
            {loadingCustomCards ? (
              <p style={{ color: "#95a5a6", fontSize: "12px", margin: 0 }}>
                Loading your custom cards...
              </p>
            ) : customCards.length === 0 ? (
              <p style={{ color: "#95a5a6", fontSize: "12px", margin: 0 }}>
                No custom cards available. Create cards in the Card Creator or buy them from the Marketplace!
              </p>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {customCards.map((card) => {
                  const isEnabled = (rules.customCardIds || []).includes(card.id);
                  return (
                    <div
                      key={card.id}
                      onClick={() => toggleCustomCard(card.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        background: isEnabled
                          ? "rgba(155, 89, 182, 0.3)"
                          : "rgba(255, 255, 255, 0.1)",
                        borderRadius: "8px",
                        padding: "8px 12px",
                        cursor: "pointer",
                        border: isEnabled
                          ? "2px solid #9b59b6"
                          : "2px solid transparent",
                        transition: "all 0.2s ease",
                      }}
                    >
                      <span style={{ fontSize: "16px" }}>
                        {card.cardType === 'attack' ? '⚔️' :
                         card.cardType === 'healing' ? '💚' :
                         card.cardType === 'defense' ? '🛡️' :
                         card.cardType === 'steal' ? '🌯' :
                         card.cardType === 'special' ? '✨' : '🌈'}
                      </span>
                      <div>
                        <div style={{ color: "#f5deb3", fontSize: "12px", fontWeight: "bold" }}>
                          {card.name}
                        </div>
                        <div style={{ color: "#95a5a6", fontSize: "10px" }}>
                          Cost: {card.actionCost} | {card.cardType}
                        </div>
                      </div>
                      <div
                        style={{
                          width: "20px",
                          height: "20px",
                          borderRadius: "4px",
                          background: isEnabled ? "#9b59b6" : "rgba(255,255,255,0.2)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          marginLeft: "auto",
                        }}
                      >
                        {isEnabled && <span style={{ color: "white", fontSize: "12px" }}>✓</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {(rules.customCardIds || []).length > 0 && (
              <div style={{ marginTop: "8px", color: "#9b59b6", fontSize: "11px" }}>
                {(rules.customCardIds || []).length} custom card(s) will be added to the deck
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "20px",
            gap: "12px",
          }}
        >
          <button
            onClick={resetToDefaults}
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "2px solid rgba(255, 255, 255, 0.3)",
              borderRadius: "8px",
              padding: "10px 20px",
              color: "#f5deb3",
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            Reset to Defaults
          </button>
          <button
            onClick={onClose}
            style={{
              background: "linear-gradient(145deg, #27ae60, #1e8449)",
              border: "3px solid #2ecc71",
              borderRadius: "8px",
              padding: "10px 24px",
              color: "white",
              fontSize: "14px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Save & Close
          </button>
        </div>

        <div
          style={{
            marginTop: "16px",
            padding: "12px",
            background: `rgba(${rules.gameMode === "normal" ? "39, 174, 96" : rules.gameMode === "hardcore" ? "231, 76, 60" : rules.gameMode === "shields_out" ? "230, 126, 34" : "155, 89, 182"}, 0.15)`,
            borderRadius: "8px",
            border: `1px solid ${modeColors[rules.gameMode]}`,
          }}
        >
          <div
            style={{
              color: modeColors[rules.gameMode],
              fontSize: "12px",
              textAlign: "center",
              fontWeight: "bold",
            }}
          >
            {modeIcons[rules.gameMode]} {currentPreset.name}
          </div>
          <div
            style={{
              color: "#f1c40f",
              fontSize: "11px",
              textAlign: "center",
              marginTop: "4px",
            }}
          >
            {rules.startingBeans} beans | {rules.startingHandSize} cards |{" "}
            {rules.actionsPerTurn} actions |
            {rules.enableGhostMode ? " Ghosts ON" : " Ghosts OFF"} |{" "}
            {Object.values(rules.cardCounts).reduce((a, b) => a + b, 0)} cards
            in deck
          </div>
        </div>
      </div>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  background: "rgba(0, 0, 0, 0.4)",
  border: "2px solid rgba(255, 255, 255, 0.2)",
  borderRadius: "6px",
  padding: "8px 12px",
  color: "#f5deb3",
  fontSize: "14px",
  width: "100%",
  outline: "none",
};
