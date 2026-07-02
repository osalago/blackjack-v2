import { useEffect, useRef } from 'react'
import { useBlackjack, handScore } from './hooks/useBlackjack'
import { Hand }       from './components/Hand'
import { ChipTray }   from './components/ChipTray'
import { ActionBar }  from './components/ActionBar'
import styles from './App.module.css'

export default function App() {
  const {
    deck, playerHand, dealerHand,
    balance, bet, phase, result, hideHole,
    addBet, clearBet, deal, hit, stand, doubleDown, dealerDraw, newRound,
  } = useBlackjack()

  // Dealer animation loop
  const dealerTimer = useRef(null)
  useEffect(() => {
    if (phase === 'dealer') {
      dealerTimer.current = setTimeout(() => {
        dealerDraw()
      }, 500)
    }
    return () => clearTimeout(dealerTimer.current)
  }, [phase, dealerHand, dealerDraw])

  // Auto-new-round after result
  useEffect(() => {
    if (phase === 'done') {
      const t = setTimeout(newRound, 2400)
      return () => clearTimeout(t)
    }
  }, [phase, newRound])

  const messages = {
    bet:    bet === 0 ? 'Place your bet and click Deal to start.' : `Bet placed: $${bet} — ready to deal!`,
    play:   `Score: ${handScore(playerHand)} — Hit, Stand, or Double?`,
    dealer: 'Dealer is playing…',
    done: {
      blackjack:    `🎉 Blackjack! You win $${Math.floor(bet * 1.5)}!`,
      win:          `You win $${bet}!`,
      'dealer-bust': `Dealer busted — you win $${bet}!`,
      lose:         `Dealer wins. You lost $${bet}.`,
      bust:         `Bust! You lost $${bet}.`,
      push:         `Push — $${bet} returned.`,
    }[result] ?? '',
  }

  const message = phase === 'done' ? messages.done : messages[phase]

  return (
    <div className={styles.table}>
      <div className={styles.felt} aria-hidden="true" />

      <header className={styles.header}>
        <h1 className={styles.title}>♠ Blackjack</h1>
        <div className={styles.balance}>Balance: ${balance}</div>
      </header>

      <Hand
        hand={dealerHand}
        hideHole={hideHole}
        label="Dealer"
        result={phase === 'done' && result !== 'blackjack' && result !== 'bust' ? result : null}
      />

      <Hand
        hand={playerHand}
        label="Your Hand"
        result={phase === 'done' ? result : null}
      />

      <ChipTray
        bet={bet}
        balance={balance}
        onAddBet={addBet}
        onClearBet={clearBet}
        disabled={phase !== 'bet'}
      />

      <ActionBar
        phase={phase}
        playerHandLength={playerHand.length}
        balance={balance}
        bet={bet}
        onDeal={deal}
        onHit={hit}
        onStand={stand}
        onDouble={doubleDown}
      />

      <p className={styles.message}>{message}</p>
    </div>
  )
}
