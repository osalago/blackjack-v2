import { Card } from './Card'
import { handScore, isSoftHand } from '../hooks/useBlackjack'
import styles from './Hand.module.css'

export function Hand({ hand, hideHole = false, label, result }) {
  const score = handScore(hand)
  const soft = isSoftHand(hand)

  const resultConfig = {
    blackjack:   { cls: styles.blackjack, text: '🃏 Blackjack!' },
    win:         { cls: styles.win,       text: 'Win!' },
    'dealer-bust': { cls: styles.win,     text: 'Dealer bust!' },
    lose:        { cls: styles.lose,      text: 'Lose' },
    bust:        { cls: styles.lose,      text: 'Bust!' },
    push:        { cls: styles.push,      text: 'Push' },
  }

  const res = result ? resultConfig[result] : null

  return (
    <div className={styles.zone}>
      <div className={styles.label}>{label}</div>
      <div className={styles.cards}>
        {hand.map((card, i) => (
          <Card key={i} card={card} hidden={hideHole && i === 1} />
        ))}
      </div>
      {hand.length > 0 && (
        <div className={styles.score}>
          Score: <span>{hideHole ? '?' : score}</span>
          {!hideHole && soft && hand.length > 0 && <em> soft</em>}
        </div>
      )}
      {res && (
        <div className={`${styles.badge} ${res.cls}`}>{res.text}</div>
      )}
    </div>
  )
}
