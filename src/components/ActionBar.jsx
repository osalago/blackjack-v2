import styles from './ActionBar.module.css'

export function ActionBar({ phase, playerHandLength, balance, bet, onDeal, onHit, onStand, onDouble }) {
  const canDeal   = phase === 'bet' && bet > 0
  const inPlay    = phase === 'play'
  const canDouble = inPlay && playerHandLength === 2 && balance >= bet

  return (
    <div className={styles.bar}>
      <button className={`${styles.btn} ${styles.deal}`}  onClick={onDeal}   disabled={!canDeal}>Deal</button>
      <button className={`${styles.btn} ${styles.hit}`}   onClick={onHit}    disabled={!inPlay}>Hit</button>
      <button className={`${styles.btn} ${styles.stand}`} onClick={onStand}  disabled={!inPlay}>Stand</button>
      <button className={`${styles.btn} ${styles.dbl}`}   onClick={onDouble} disabled={!canDouble}>Double</button>
    </div>
  )
}
