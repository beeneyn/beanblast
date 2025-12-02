# Lotta Beans - Battle Royale Card Game

## Overview
Lotta Beans is a digital card game where 2-5 players compete to be the last one with beans remaining. The game features a wooden tabletop aesthetic, engaging mechanics including optional Ghost Mode, and a fully customizable rules system.

## Current State
- Fully playable single-player vs CPU opponents
- All card types implemented (Attack, Steal, Healing, Defense, Special)
- Ghost Mode mechanics (optional toggle)
- Visual feedback with floating text and confetti effects
- Game Mode Presets: Normal, Hardcore (no healing), Shields Out (no defense), Custom
- Full deck customization with card count controls
- Rules customization dashboard with localStorage persistence
- Expansion pack system ready for future content
- CPU AI targets random opponents

## Project Architecture

### Tech Stack
- React 18 with TypeScript
- Vite for bundling
- CSS-in-JS styling (inline styles)

### Directory Structure
```
src/
├── components/       # React UI components
│   ├── Game.tsx          # Main game component with rules integration
│   ├── RulesPanel.tsx    # Settings/rules customization overlay
│   ├── Card.tsx          # Card display component
│   ├── BeanContainer.tsx # Plate/Pot/Can containers
│   ├── PlayerArea.tsx    # Player avatar and stats
│   ├── DefensePrompt.tsx # Defense card selection
│   ├── TargetSelector.tsx # Target player selection
│   ├── Confetti.tsx      # Victory particle effects
│   └── GameLog.tsx       # Game event log
├── hooks/
│   └── useGameState.ts   # Game logic and state management
├── types/
│   └── game.ts           # TypeScript type definitions (includes RulesConfig)
├── data/
│   └── cards.ts          # Card database and deck creation
├── App.tsx               # Root component
├── App.css               # Global styles and animations
└── index.tsx             # Entry point
```

### Key Game Mechanics
1. **Three Bean Locations:**
   - Plate (Stash): Player's life total
   - Pot (Jackpot): Center pile that grows from damage
   - Can (Supply): Bank for healing

2. **Turn Structure:**
   - Draw Phase: Draw 1 card
   - Action Phase: 2 action points to play cards
   - End Phase: Pass turn

3. **Ghost Mode:**
   - Triggered at 0 beans
   - Can only play Steal (Bean Burrito) or Jackpot (Big Spoon) cards
   - Double Dead if damaged again at 0 beans

4. **Defense System:**
   - Tin Can cards can block incoming attacks
   - Players are prompted to defend when attacked

5. **Game Modes:**
   - Normal Mode: Classic experience with all cards
   - Hardcore Mode: No healing cards - fight to survive
   - Shields Out Mode: No defense cards - pure aggression
   - Custom Rules: Full control over all settings and deck

6. **Expansion Pack System:**
   - Structure ready for adding new card packs
   - Cards can be added via AVAILABLE_EXPANSIONS array

## Recent Changes
- December 2, 2025: Initial implementation of complete game
- Implemented all card effects from README specification
- Added defense prompt system for blocking attacks
- Added CPU AI with basic decision making
- Added visual feedback (floating text, confetti)

## Running the Project
```bash
npm run dev
```
The game runs on port 5000.
