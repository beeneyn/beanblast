# **Lotta Beans: Game Design & Rules Overview**

## **1\. Game Overview**

Title: Lotta Beans  
Genre: Battle Royale / Party Card Game  
Player Count: 2-5 Players  
Objective: Be the last player with beans remaining in your stash.

## **2\. Core Mechanics**

### **The Three Bean Locations**

1. **The Plate (Stash):** Your life total. If this hits 0, you become a Ghost.  
2. **The Pot (Jackpot):** The center pile. When players take damage, their beans go here. It grows over time until someone claims it.  
3. **The Can (Supply):** The bank. Healing comes from here; excess beans go back here.

### **The "Ghost Mode" (Anti-Elimination)**

To keep players engaged even after losing their life, we implemented **Ghost Mode**:

* **Trigger:** When a player drops to 0 Beans.  
* **Restriction:** Ghosts cannot play normal Attack or Utility cards.  
* **Goal:** Ghosts must play a **Steal** card (Bean Burrito) or a **Jackpot** card (Big Spoon) to gain beans and revive.  
* **Elimination:** If a Ghost takes damage again while at 0 beans, they are **Double Dead** and fully eliminated from the game.

## **3\. Rules of Play**

### **Setup**

* Each player starts with **10 Beans**.  
* Each player draws **5 Cards**.  
* The Pot starts empty.

### **Turn Structure**

1. **Draw Phase:** Draw 1 card from the deck.  
2. **Action Phase:** You have **2 Action Points** (Plays) per turn.  
   * You may play cards from your hand (most cost 1 Action).  
   * **Combo Potential:** You can play multiple cards to chain effects (e.g., *Market Crash* \-\> *Big Spoon*).  
3. **End Phase:** Pass the turn to the left.

### **Defense System**

* **Reaction Speed:** Defense cards (*Tin Can*) are played **out of turn** immediately when attacked.  
* **Effect:** They negate the damage completely.

## **4\. Card Database (v0.4)**

### **🔴 Attack Cards (Aggression)**

* **Flick\! (x6):** Deal 1 damage to an opponent. (Beans go to Pot).  
* **Roast (x5):** Deal 2 damage to an opponent. (Beans go to Pot).  
* **Musical Fruit (x3):** Force an opponent to discard 1 random card.

### **🟡 Steal Cards (The Comeback)**

* **Bean Burrito (x4):** Steal 1 Bean directly from an opponent's stash.  
  * *Special:* This is one of the few cards a **Ghost** can play.

### **🟢 Healing & Utility (Support)**

* **Fresh Can (x5):** Take 2 Beans from The Can (Heal).  
* **Magic Stalk (x3):** Draw 3 cards instantly.  
* **Coffee Bean (x3):** Gain \+2 Actions this turn (Energy).

### **🔵 Defense (Protection)**

* **Tin Can (x6):** Negate an incoming attack.

### **✨ Special Cards (Chaos)**

* **Kick The Can (x3):** Add 3 Beans from The Can to The Pot (Inflates the Jackpot).  
* **Market Crash (x2):** Every player loses half their beans (rounded down) to The Pot.  
* **The Big Spoon (x2):** **JACKPOT.** Take all beans from The Pot.  
  * *Special:* This is the ultimate revival card for Ghosts.

## **5\. Visual & UX Design Choices**

### **Tabletop Aesthetic**

* **Wooden Texture:** The UI mimics a physical table to ground the digital experience.  
* **The "Can" & "Pot":** Instead of abstract numbers, we visualize these as physical containers to reinforce the theme.

### **Feedback Systems**

* **Floating Text:** Damage numbers (-2) and effects (Blocked\!) float upwards from avatars. This mimics RPG combat and provides instant clarity without reading the log.  
* **Particle Effects:** A confetti explosion triggers on "Jackpot" to make the moment feel rewarding.  
* **Card Fanning:** The player's hand fans out rotationally, making it feel like holding real cards.

### **CPU Information**

* **Card Backs:** Showing the back of the CPU's cards (and animating them when played) gives the user a sense of the opponent's resources without revealing hidden info.