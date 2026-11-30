import { useState } from 'react'

import { CardFace } from '@/components/CardFace'
import { useSlotPath } from '@/slot/useSlotPath'
import { useSlot } from '@/slot/SlotProvider'
import { getSlotDeck } from '@/data/slots'
import { CARDS, MAJOR_CARDS, SUIT_LABELS } from '@/data/cards'
import { useSpecialCards } from '@/slot/SpecialCards'
import { tarotDisplay } from '@/data/tarot'
import { NotReady } from './NotReady'
import type { Suit } from '@/types/card'
import styles from './Cards.module.css'
import { useT } from '@/i18n'
import { useCardText } from '@/i18n/cardText'

type Filter = 'major' | Suit | 'special'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'major', label: '메이저' },
  { id: 'wands', label: SUIT_LABELS.wands },
  { id: 'cups', label: SUIT_LABELS.cups },
  { id: 'swords', label: SUIT_LABELS.swords },
  { id: 'pentacles', label: SUIT_LABELS.pentacles },
]

/** 카드 도감 — 이 슬롯이 쓰는 카드만 훑어본다 (메이저 슬롯이면 22장) */
export function Cards() {
  const t = useT()
  const lc = useCardText()
  const { go } = useSlotPath()
  const slot = useSlot()
  const majorOnly = getSlotDeck(slot) === 'major'
  const specials = useSpecialCards()
  const [filter, setFilter] = useState<Filter>('major')
  // 특별 카드가 있으면 탭이 하나 는다 — 메이저 슬롯은 탭이 없으니 22장 뒤에 이어 붙인다
  const filters = specials.length ? [...FILTERS, { id: 'special' as const, label: '특별' }] : FILTERS

  // 메이저 슬롯은 22장만 — 수트 필터가 없으니 통째로, 전체 슬롯은 선택 수트로 거른다
  const list = majorOnly
    ? [...MAJOR_CARDS, ...specials]
    : filter === 'special'
      ? specials
      : CARDS.filter((c) => (filter === 'major' ? c.arcana === 'major' : c.suit === filter))

  // 최고관리자가 도감을 껐다 — 탭에서 빠지고 주소로 와도 안 열린다 (`src/data/tarot.ts`)
  if (!tarotDisplay(slot).codex) return <NotReady title={t('없는 페이지')} />

  return (
    <div className="screen">
      <h1 className="t-title-l screen__title">{t('카드 도감')}</h1>
      <p className="t-text-m screen__lead">
        {/* 조사까지 한 키로 — 앞 조각만 감싸면 "All 78의 의미를…" 처럼 반만 번역된다 */}
        {t('{deck}의 의미를 살펴보세요.', { deck: majorOnly ? t('메이저 22장') : t('78장') })}
      </p>

      {!majorOnly && (
        <div className={`segment ${styles.suits}`} role="tablist" aria-label={t('수트')}>
          {filters.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              className="segment__item"
              aria-selected={filter === id}
              onClick={() => setFilter(id)}
            >
              {t(label)}
            </button>
          ))}
        </div>
      )}

      <ul className={styles.grid}>
        {list.map((card) => (
          <li key={card.id}>
            <button
              type="button"
              data-card-item
              className={styles.item}
              onClick={() => go(`cards/${card.id}`)}
            >
              <span className={`play-card ${styles.itemCard}`}>
                <CardFace card={card} orientation="upright" />
              </span>
              <span className={`t-text-xs ${styles.itemName}`}>{lc(card).name}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="t-text-xxs disclaimer">{t('타로는 재미와 성찰을 위한 것이에요.')}</p>
    </div>
  )
}
