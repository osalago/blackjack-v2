import { useState, useCallback } from 'react'

const SUITS = ['♠', '♥', '♦', '♣']
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

function buildDeck() {
  return SUITS.flatMap(suit => RANKS.map(rank => ({ rank, suit })))
}

function shuffle(deck) {
  const d = [...deck]
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[d[i], d[j]] = [d[j], d[i]]
  }
  return d
}

export function handScore(hand) {
  let score = 0
  let aces = 0
  for (const card of hand) {
    if (['J', 'Q', 'K'].includes(card.rank)) score += 10
    else if (card.rank === 'A') { score += 11; aces++ }
    else score += parseInt(card.rank)
  }
  while (score > 21 && aces > 0) { score -= 10; aces-- }
  return score
}

export function isSoftHand(hand) {
  let score = 0, aces = 0
  for (const card of hand) {
    if (['J', 'Q', 'K'].includes(card.rank)) score += 10
    else if (card.rank === 'A') { score += 11; aces++ }
    else score += parseInt(card.rank)
  }
  return aces > 0 && score <= 21
}

const INITIAL_STATE = {
  deck: shuffle([...buildDeck(), ...buildDeck()]),
  playerHand: [],
  dealerHand: [],
  balance: 500,
  bet: 0,
  phase: 'bet',       // 'bet' | 'play' | 'dealer' | 'done'
  result: null,       // 'win' | 'lose' | 'push' | 'blackjack' | 'bust' | 'dealer-bust'
  hideHole: false,
}

export function useBlackjack() {
  const [state, setState] = useState(INITIAL_STATE)

  const replenishDeck = (deck) =>
    deck.length < 20 ? shuffle([...buildDeck(), ...buildDeck()]) : deck

  const addBet = useCallback((amount) => {
    setState(s => {
      if (s.phase !== 'bet') return s
      if (s.bet + amount > s.balance) return s
      return { ...s, bet: s.bet + amount }
    })
  }, [])

  const clearBet = useCallback(() => {
    setState(s => s.phase === 'bet' ? { ...s, bet: 0 } : s)
  }, [])

  const deal = useCallback(() => {
    setState(s => {
      if (s.phase !== 'bet' || s.bet === 0) return s
      const deck = replenishDeck(s.deck)
      const playerHand = [deck[deck.length - 1], deck[deck.length - 3]]
      const dealerHand = [deck[deck.length - 2], deck[deck.length - 4]]
      const remainingDeck = deck.slice(0, deck.length - 4)

      const ps = handScore(playerHand)
      const ds = handScore(dealerHand)

      // Check immediate blackjacks
      if (ps === 21 && ds === 21) {
        return {
          ...s, deck: remainingDeck, playerHand, dealerHand,
          balance: s.balance - s.bet + s.bet, // push — return bet
          phase: 'done', result: 'push', hideHole: false,
        }
      }
      if (ps === 21) {
        const winAmount = Math.floor(s.bet * 1.5)
        return {
          ...s, deck: remainingDeck, playerHand, dealerHand,
          balance: s.balance - s.bet + s.bet + winAmount,
          phase: 'done', result: 'blackjack', hideHole: false,
        }
      }

      return {
        ...s, deck: remainingDeck, playerHand, dealerHand,
        balance: s.balance - s.bet,
        phase: 'play', result: null, hideHole: true,
      }
    })
  }, [])

  const hit = useCallback(() => {
    setState(s => {
      if (s.phase !== 'play') return s
      const deck = [...s.deck]
      const card = deck.pop()
      const playerHand = [...s.playerHand, card]
      const score = handScore(playerHand)

      if (score > 21) {
        return { ...s, deck, playerHand, phase: 'done', result: 'bust', hideHole: false }
      }
      if (score === 21) {
        // Auto-stand at 21 — trigger dealer play in next render via phase
        return { ...s, deck, playerHand, phase: 'dealer', hideHole: false }
      }
      return { ...s, deck, playerHand }
    })
  }, [])

  const stand = useCallback(() => {
    setState(s => {
      if (s.phase !== 'play') return s
      return { ...s, phase: 'dealer', hideHole: false }
    })
  }, [])

  const doubleDown = useCallback(() => {
    setState(s => {
      if (s.phase !== 'play' || s.playerHand.length !== 2 || s.balance < s.bet) return s
      const deck = [...s.deck]
      const card = deck.pop()
      const playerHand = [...s.playerHand, card]
      const newBet = s.bet * 2
      const score = handScore(playerHand)

      if (score > 21) {
        return { ...s, deck, playerHand, bet: newBet, balance: s.balance - s.bet, phase: 'done', result: 'bust', hideHole: false }
      }
      return { ...s, deck, playerHand, bet: newBet, balance: s.balance - s.bet, phase: 'dealer', hideHole: false }
    })
  }, [])

  // Called by dealer animation loop in App
  const dealerDraw = useCallback(() => {
    setState(s => {
      if (s.phase !== 'dealer') return s
      const ds = handScore(s.dealerHand)
      if (ds < 17) {
        const deck = [...s.deck]
        const card = deck.pop()
        return { ...s, deck, dealerHand: [...s.dealerHand, card] }
      }
      // Dealer stands — resolve
      const ps = handScore(s.playerHand)
      const dScore = handScore(s.dealerHand)
      let result, balance

      if (dScore > 21) {
        result = 'dealer-bust'; balance = s.balance + s.bet * 2
      } else if (ps > dScore) {
        result = 'win'; balance = s.balance + s.bet * 2
      } else if (ps < dScore) {
        result = 'lose'; balance = s.balance
      } else {
        result = 'push'; balance = s.balance + s.bet
      }

      return { ...s, phase: 'done', result, balance }
    })
  }, [])

  const newRound = useCallback(() => {
    setState(s => ({
      ...s,
      playerHand: [],
      dealerHand: [],
      bet: 0,
      phase: s.balance <= 0 ? 'bet' : 'bet',
      balance: s.balance <= 0 ? 500 : s.balance,
      result: null,
      hideHole: false,
    }))
  }, [])

  return { ...state, addBet, clearBet, deal, hit, stand, doubleDown, dealerDraw, newRound }
}
