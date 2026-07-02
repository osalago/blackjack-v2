# Blackjack

A Blackjack game built with React + Vite.

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Project structure

```
src/
  components/
    Card.jsx          # Single playing card (face or hidden)
    Card.module.css
    Hand.jsx          # Row of cards + score display
    Hand.module.css
    ChipTray.jsx      # Betting chips + current bet display
    ChipTray.module.css
    ActionBar.jsx     # Deal / Hit / Stand / Double buttons
    ActionBar.module.css
  hooks/
    useBlackjack.js   # All game logic — deck, hands, phase, scoring
  App.jsx             # Root — wires components + dealer animation loop
  App.module.css
  index.css           # Global reset + body background
  main.jsx            # React entry point
```

## Rules implemented

- Standard 52-card deck (2 decks shuffled, replenished when low)
- Ace counts as 11, reduces to 1 to avoid bust
- Dealer hits on soft 16 and below, stands on 17+
- Blackjack pays 3:2
- Double down on first two cards (if balance allows)
- Dealer hole card hidden until player stands
- Push returns bet; busted bet is lost
- Balance resets to $500 if you go broke

## Scripts

| Command         | Description              |
|-----------------|--------------------------|
| `npm run dev`   | Start dev server         |
| `npm run build` | Production build         |
| `npm run preview` | Preview production build |
