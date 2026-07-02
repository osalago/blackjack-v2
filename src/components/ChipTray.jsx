import styles from './ChipTray.module.css'

const CHIPS = [
  { value: 1,   label: '$1',   cls: styles.chip1   },
  { value: 5,   label: '$5',   cls: styles.chip5   },
  { value: 10,  label: '$10',  cls: styles.chip10  },
  { value: 25,  label: '$25',  cls: styles.chip25  },
  { value: 100, label: '$100', cls: styles.chip100 },
]

export function ChipTray({ bet, balance, onAddBet, onClearBet, disabled }) {
  return (
    <div className={`${styles.tray} ${disabled ? styles.disabled : ''}`}>
      <div className={styles.label}>Place Your Bet</div>
      <div className={styles.chips}>
        {CHIPS.map(chip => (
          <button
            key={chip.value}
            className={`${styles.chip} ${chip.cls}`}
            onClick={() => onAddBet(chip.value)}
            disabled={disabled || bet + chip.value > balance}
            aria-label={`Bet ${chip.label}`}
          >
            {chip.label}
          </button>
        ))}
      </div>
      <div className={styles.betRow}>
        <span className={styles.betLabel}>Bet: <strong>${bet}</strong></span>
        <button
          className={styles.clearBtn}
          onClick={onClearBet}
          disabled={disabled || bet === 0}
        >
          Clear
        </button>
      </div>
    </div>
  )
}
