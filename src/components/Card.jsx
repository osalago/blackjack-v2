import styles from './Card.module.css'

const RED_SUITS = new Set(['♥', '♦'])

export function Card({ card, hidden = false }) {
  if (hidden) {
    return <div className={styles.back}>🂠</div>
  }

  const isRed = RED_SUITS.has(card.suit)

  return (
    <div className={`${styles.card} ${isRed ? styles.red : styles.black}`}>
      <div className={styles.corner}>
        {card.rank}<br />{card.suit}
      </div>
      <div className={styles.center}>{card.suit}</div>
      <div className={`${styles.corner} ${styles.flip}`}>
        {card.rank}<br />{card.suit}
      </div>
    </div>
  )
}
