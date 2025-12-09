# Bean Blast - Battle Royale Card Game

## Overview
Bean Blast is a digital card game where 2-5 players compete to be the last one with beans remaining. The game features a wooden tabletop aesthetic, engaging mechanics including optional Ghost Mode, and a fully customizable rules system. Supports both offline play against CPU opponents and online multiplayer with friends.

## Current State
- Full-stack application with custom email/password authentication
- Offline mode: Play against CPU opponents
- Online mode: Create/join games with friends via 6-digit codes
- Real-time chat system for both online multiplayer and offline vs CPU games
- CPU players use Gemini AI to generate contextual chat messages with fallback responses
- All card types implemented (Attack, Steal, Healing, Defense, Special, Wildcard)
- Wildcard cards with animated rainbow effects
- Ghost Mode mechanics (optional toggle)
- Visual feedback with floating text and confetti effects
- Game Mode Presets: Normal, Hardcore (no healing), Shields Out (no defense), Custom
- Full deck customization with card count controls
- Rules customization dashboard with localStorage persistence
- Expansion pack system ready for future content
- CPU AI targets random opponents
- Custom Card Creator with Blockly visual programming and Monaco code editor
- Admin review workflow for approving player-created cards
- Marketplace for buying/selling approved custom cards

## Project Architecture

### Tech Stack
- Frontend: React 18 with TypeScript, Vite bundler
- Backend: Express.js with TypeScript
- Database: PostgreSQL with Drizzle ORM
- Real-time: WebSocket for multiplayer sync
- Authentication: Custom email/password with bcrypt + sessions
- CSS: Inline styles (CSS-in-JS)

### Directory Structure
```
src/
├── components/           # React UI components
│   ├── Game.tsx              # Main game component
│   ├── AuthForm.tsx          # Login/Signup form
│   ├── MainMenu.tsx          # Game mode selection
│   ├── GameLobby.tsx         # Online game lobby
│   ├── RulesPanel.tsx        # Rules customization overlay
│   ├── Card.tsx              # Card display component
│   ├── BeanContainer.tsx     # Plate/Pot/Can containers
│   ├── PlayerArea.tsx        # Player avatar and stats
│   ├── DefensePrompt.tsx     # Defense card selection
│   ├── TargetSelector.tsx    # Target player selection
│   ├── Confetti.tsx          # Victory particle effects
│   └── GameLog.tsx           # Game event log
├── context/
│   └── AuthContext.tsx       # Authentication state management
├── hooks/
│   ├── useGameState.ts       # Game logic and state management
│   └── useSound.ts           # Sound effects system with preloading
├── types/
│   └── game.ts               # TypeScript type definitions
├── data/
│   └── cards.ts              # Card database and deck creation
├── App.tsx                   # Root component with routing
├── App.css                   # Global styles and animations
└── index.tsx                 # Entry point

server/
├── index.ts                  # Express server entry point
├── routes.ts                 # API routes and WebSocket handling
├── auth.ts                   # Authentication middleware
├── storage.ts                # Database operations
├── db.ts                     # Database connection
└── gameEngine.ts             # Server-side game logic

shared/
└── schema.ts                 # Drizzle database schema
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

6. **Wildcard System:**
   - Wild Bean: Randomly performs one of many effects (damage, heal, draw, steal, or add to pot)
   - Soul Reaper: Instantly turns an opponent into a Ghost (or eliminates if already Ghost)
   - Can Crusher: Take ALL beans from The Can for yourself
   - Effect Card: Triggers random screen effects (invert, flip, shake, blur, hue rotate, grayscale)
   - Rainbow animated backgrounds with glowing effects

7. **New Cards:**
   - Bean Bomb (Attack): Deal 1 damage to ALL other players
   - Lucky Bean (Healing): Draw 2 cards
   - Bean Swap (Special): Swap your beans with an opponent
   - Equally Balanced (Special): Redistribute all beans equally among players, pot, and can

8. **Expansion Pack System:**
   - Structure ready for adding new card packs
   - Cards can be added via AVAILABLE_EXPANSIONS array

9. **Progression System:**
   - Wins and games played tracked per user in database
   - Coins earned on victory (50 base + 25 per additional opponent)
   - Stats displayed in MainMenu header (coins, wins, games played)
   - Victory screen shows "+X Coins Earned!" animation for wins

10. **ELO Rating System:**
   - 8 rank tiers: Bronze (0-999), Silver (1000-1199), Gold (1200-1399), Platinum (1400-1599), Diamond (1600-1799), Master (1800-1999), Grandmaster (2000-2399), Legend (2400+)
   - Battle royale ELO formula treats each match as multiple 1v1s against opponents
   - K-factor of 32 for rating changes
   - Peak ELO tracked for each player
   - Color-coded rank badges displayed in MainMenu
   - Victory/loss screen shows ELO change with +/- styling

11. **Sound Effects System:**
    - Preloaded audio for instant playback
    - Volume control with localStorage persistence
    - Sound toggle (enable/disable)
    - Game sounds: drawCard, playCard, attack, heal, steal, defense, discardCard
    - UI sounds: buttonClick, turnChange, chatMessage
    - Victory/loss sounds: victoryChime, loss
    - Sound files located in public/sounds/

12. **Background Music System:**
    - Main menu music plays on menu screen
    - Game music (3 random tracks) plays during gameplay
    - Music automatically switches between menu/game
    - Separate music volume control (default 30%)
    - Music files located in public/music/

13. **Shop System:**
    - Card skins to customize card back appearance
    - 5 rarity tiers: Common (250), Rare (500), Epic (900), Legendary (1500), Ultra (2200 coins)
    - Skin types: card_back (global card back style)
    - Equip/unequip system with database persistence
    - Shop accessible from Main Menu
    - 13 initial skins seeded on server startup
    - Skins apply to card backs when flipped

14. **Custom Card Creator:**
    - Blockly visual programming for creating card effects
    - Monaco code editor for advanced JavaScript/TypeScript effects
    - Effect DSL with 11 action types: damage, heal, steal, draw, addToPot, takeFromPot, addToCan, takeFromCan, discardCards, skipTurn, extraAction
    - Conditional logic: if_ghost, if_beans_below, if_beans_above, random_chance
    - Target options: self, opponent, random, all
    - Card categories: Attack, Healing, Defense, Steal, Special, Wildcard
    - Draft/submit workflow for player-created cards
    - Edit draft cards: click Edit to load card back into editor for modifications
    - Server-side effect validation and sanitization

15. **Admin Review System:**
    - Admin role for reviewing submitted custom cards
    - Approve/reject workflow with feedback
    - View effect DSL and card details before approval
    - Only admins can access /admin-review route

16. **Custom Card Marketplace:**
    - Browse and purchase approved custom cards
    - 5 rarity tiers with pricing: Common (100), Rare (250), Epic (500), Legendary (1000), Ultra (2000)
    - List approved cards on marketplace: set custom price (50-10,000 coins)
    - Creators earn coins when cards are purchased
    - Cards owned by players can be used in games
    - Full integration with deck builder

17. **Sudden Death Mode:**
    - Triggered automatically after configurable number of turns (default: 100)
    - Customizable in Rules panel (set to 0 to disable)
    - Background turns red when sudden death activates
    - All surviving players reduced to 1 bean
    - Pot and Can are emptied (removed from play)
    - All regular cards replaced with numbered cards (1-10)
    - Each number can only be picked by one player (unique selections enforced)
    - A random winning number (1-10) is drawn after all players lock in
    - If someone has the winning number, they win instantly
    - If no one has the winning number, another round begins
    - CPU players automatically select random available cards

### API Endpoints
- POST /api/auth/signup - Create new account
- POST /api/auth/login - Login with email/password
- POST /api/auth/logout - End session
- GET /api/auth/user - Get current user
- POST /api/user/record-win - Record a win and award coins
- POST /api/user/record-game - Record a game played
- POST /api/games - Create new game
- GET /api/games - List waiting games
- GET /api/games/:id - Get game details
- POST /api/games/join - Join game with code
- POST /api/games/:id/add-cpu - Add CPU player
- POST /api/games/:id/start - Start the game
- GET /api/shop/skins - Get all skins (with owned/equipped status if logged in)
- POST /api/shop/purchase - Purchase a skin
- GET /api/user/skins - Get user's owned skins
- POST /api/user/skins/equip - Equip or unequip a skin

### Database Tables
- users: Player accounts with stats
- sessions: Session storage for auth
- games: Game instances with state
- game_players: Players in each game
- card_skins: Available skins catalog
- user_skins: User's purchased and equipped skins

## Recent Changes
- December 9, 2025: Added Sudden Death mode - after 100 turns, all players get numbered cards 1-10, highest wins
- December 8, 2025: Added Time Out card (skip opponent's next turn) and Mirror Bean card (deflect attack back to attacker)
- December 8, 2025: Integrated custom cards into deck builder - players can toggle their cards on/off for gameplay
- December 8, 2025: Added effect DSL executor in game engine for processing custom card actions during games
- December 8, 2025: Enhanced cardNeedsTarget and canGhostPlay to support custom cards with effectDsl
- December 8, 2025: Added Shop system with 13 card skins (5 rarity tiers), purchase and equip functionality
- December 8, 2025: Added Effect Card wildcard with random screen effects (invert, flip, shake, blur, hue rotate, grayscale)
- December 8, 2025: Added Bean Bomb (attack all), Lucky Bean (draw 2), Bean Swap (swap beans with opponent)
- December 5, 2025: Added background music system with main menu and game tracks
- December 5, 2025: Made sound effects louder (default volume increased to 100%)
- December 5, 2025: Added sound effects system with preloaded audio for all game events
- December 5, 2025: Added discard card feature with shatter animation
- December 5, 2025: Added peek feature to view cards when not your turn
- December 5, 2025: Fixed online multiplayer with server-authoritative architecture - all game logic now processed server-side
- December 5, 2025: Improved defense prompt flow to be fully server-driven with pendingDefense state
- December 5, 2025: Added error handling for invalid game actions with client feedback
- December 5, 2025: Added ELO rating system with 8 rank tiers and color-coded badges
- December 5, 2025: Added progression system with coins, wins tracking, and victory rewards
- December 5, 2025: Added real-time chat system for online multiplayer games
- December 5, 2025: Added comprehensive "How to Play" guide with 4 tabs (Basics, Cards, Strategies, Advanced)
- December 5, 2025: Made Wild Bean and Soul Reaper more rare (1 copy each instead of 3/2)
- December 5, 2025: Improved UI layout - stash moved next to larger game log
- December 4, 2025: Added Wildcard cards (Wild Bean, Soul Reaper) with rainbow animations
- December 2, 2025: Added custom authentication system
- December 2, 2025: Added online multiplayer infrastructure
- December 2, 2025: Created game lobby system
- December 2, 2025: Initial implementation of complete game

## Running the Project
```bash
npm run dev      # Development mode
npm run build    # Build for production
npm run start    # Production server
```
Development: Frontend on port 5000, Backend on port 3000
Production: Full-stack on port 5000

## Deployment
The app is configured for autoscale deployment:
- Build: `npm run build` (compiles React frontend)
- Run: `npm run start` (serves app in production mode)

## Database Commands
```bash
npm run db:push   # Push schema changes to database
npm run db:studio # Open Drizzle Studio
```
