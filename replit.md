# Bean Blast - Battle Royale Card Game

## Overview
Bean Blast is a digital battle royale card game for 2-5 players, aiming to be the last one with beans remaining. It features a customizable rules system, a wooden tabletop aesthetic, and supports both offline CPU play and online multiplayer. The project's ambition is to offer a rich, engaging card game experience with deep customization and community-driven content, including player-created cards and a marketplace.

## User Preferences
I prefer iterative development with clear communication on proposed changes. Please ask before making major architectural decisions or significant code overhauls. Provide concise explanations and focus on the most impactful aspects of any proposed solution. I value maintainable and readable code.

## System Architecture

### UI/UX Decisions
The game features a wooden tabletop aesthetic. Visual feedback includes floating text, confetti effects for victories, and animated rainbow effects for Wildcard cards. There is a "How to Play" guide with multiple tabs.

### Technical Implementations
*   **Frontend:** React 18 with TypeScript, Vite.
*   **Backend:** Express.js with TypeScript.
*   **Database:** PostgreSQL with Drizzle ORM.
*   **Real-time:** WebSockets for multiplayer synchronization.
*   **Authentication:** Custom email/password with bcrypt and sessions.
*   **Styling:** Inline CSS (CSS-in-JS).
*   **Game Engine:** Server-authoritative game logic.
*   **AI:** CPU players use Gemini AI for contextual chat, with fallback responses.

### Feature Specifications
*   **Core Gameplay:** Players manage beans across three locations (Plate, Pot, Can) with a turn-based action point system. Includes an optional "Ghost Mode" for eliminated players.
*   **Card System:** 23 total cards including Attack, Steal, Healing, Defense, Special, and Wildcard types. Wildcards include Effect Card, Wild Bean (random effect), Soul Reaper (instant ghost), and Can Crusher (take all can beans).
*   **Customization:**
    *   **Game Mode Presets:** Normal, Hardcore (no healing), Shields Out (no defense), Custom.
    *   **Rules Customization:** Persistent rules dashboard.
    *   **Deck Customization:** Full control over card counts.
    *   **Custom Card Creator:** Blockly visual programming and Monaco editor for creating card effects (with server-side validation).
    *   **The Forge:** System for permanent card upgrades (e.g., Flick → Flick+).
*   **Multiplayer & Social:**
    *   Offline play against CPU.
    *   Online multiplayer with 6-digit game codes.
    *   **Online Matchmaking:** Queue-based system with 5-minute timeout; fills remaining seats with CPU players up to 4 total. Uses playerToGameReady tracking for reliable game transitions.
    *   Real-time chat.
    *   ELO Rating System: 8 tiers (Bronze to Legend) with K-factor 32.
*   **Economy & Progression:**
    *   Coins earned per victory, tracked user stats (wins, games played).
    *   Shop for purchasing card skins (5 rarity tiers).
    *   Marketplace for buying/selling player-created cards.
*   **Admin Tools:** Admin review workflow for player-submitted custom cards.
*   **Sound & Music:** Preloaded sound effects for game events and UI, background music for menu and gameplay with separate volume controls.
*   **Sudden Death Mode:** Configurable mode that triggers after a set number of turns, altering gameplay to a numbered card selection mechanic.
*   **Persistent Visual Effects:** The Effect Card wildcard randomly triggers one of many visual effects including screen distortions (invert, flip, shake, blur, hue-rotate, grayscale, sepia, contrast, saturate) OR targeted effects that scramble/hide opponent's cards for configurable turns. When targeted effects are chosen, a random opponent is selected and their cards become jumbled (Mind Scramble), hidden (Blind Bean), or both (TOTAL CHAOS). EffectStatusBar displays active effects on the local player.

### System Design Choices
The application is full-stack, with a clear separation between frontend and backend. The server handles all game logic for authoritative gameplay. Authentication is custom for flexibility. Data persistence is managed via PostgreSQL and Drizzle ORM. The custom card system includes a robust DSL for defining card effects, validated and executed server-side.

## Mobile App (React Native + Expo)
The project now includes a mobile app skeleton in `apps/mobile/` using React Native with Expo and Expo Router for navigation.

### Mobile Structure
*   `apps/mobile/` - Expo mobile app
*   `packages/shared/` - Shared game logic, types, and card definitions
*   Root - Existing web app (server + Vite frontend)

### Mobile Screens (MVP)
*   **Home** - Main menu with Play, Sign In, Create Account
*   **Login/Register** - Authentication screens
*   **Lobby** - Game mode selection, play vs CPU, create/join games
*   **Game** - Core gameplay board with cards, opponents, pot/can

### Running Mobile
*   `npm run mobile` - Start Expo dev server
*   `npm run mobile:web` - Start Expo for web preview

### Mobile MVP Priorities
1. Authentication flow connected to existing server
2. Lobby and matchmaking
3. Core gameplay loop with WebSocket sync
4. Card viewing (read-only initially)

## External Dependencies
*   **Gemini AI:** Used by CPU players for generating chat messages.
*   **Blockly:** Visual programming editor for the Custom Card Creator.
*   **Monaco Editor:** Code editor for advanced custom card effects.
*   **Expo:** Mobile app framework for React Native
*   **Expo Router:** File-based navigation for mobile app