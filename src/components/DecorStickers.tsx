import { tarotDisplay } from '@/data/tarot'
import { cssUrl } from '@/lib/image'
import { useSlot } from '@/slot/SlotProvider'
import styles from './DecorStickers.module.css'

/**
 * 꾸미기 스티커 — 슬롯이 올린 작은 그림을 로고 둘레에 붙인다 (`slot.tarot.stickers`).
 *
 * 포스터 네 귀퉁이에 캐릭터 얼굴이 앉아 있는 것처럼, **판의 귀퉁이**에 앉힌다. 화면을 가리지
 * 않게 장식 자리에만 둔다:
 *  - `title` — 로고 양옆에 앞의 두 장 (질문 목록·뽑기·결과 세 화면 같은 자리 — `BrandTitle`)
 *  - `hero` — 질문 목록 히어로 아래 귀퉁이에 셋째·넷째 (+ 다섯·여섯째는 양옆 가운데)
 *
 * 순전히 장식이라 누를 수 없고(`pointer-events: none`) 화면 읽기에서도 빠진다.
 * 그림은 `background-image` 로 그린다 — 슬롯 이미지라 길게 눌러 저장되면 안 된다 (CLAUDE.md).
 * 살랑이는 움직임은 `prefers-reduced-motion` 이면 멈춘다.
 */
export function DecorStickers({ variant }: { variant: 'hero' | 'title' }) {
  const list = tarotDisplay(useSlot()).stickers
  // 앞의 두 장(왼쪽 위·오른쪽 위)은 늘 `title` 이 로고 양옆에 단다 — 히어로는 셋째부터 (아래 귀퉁이·양옆)
  const shown = list.map((src, at) => ({ src, at })).filter(({ at }) => (variant === 'title' ? at < 2 : at >= 2))
  if (shown.length === 0) return null
  return (
    <div className={`${styles.layer} ${styles[variant]}`} aria-hidden="true" data-decor-stickers={variant}>
      {shown.map(({ src, at }) => (
        <span key={`${at}-${src}`} className={styles.sticker} data-at={at} style={{ backgroundImage: cssUrl(src) }} />
      ))}
    </div>
  )
}
