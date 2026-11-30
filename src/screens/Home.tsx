import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Heart, Coins, Briefcase } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { CardBack } from '@/components/CardBack'
import { StarField } from '@/components/StarField'
import { Logo } from '@/components/Logo'
import { ReadingCard } from '@/components/ReadingCard'
import { PERIOD_CATEGORIES, getCategory, positionsFor, type Category } from '@/data/categories'
import { useCardLookup } from '@/slot/SpecialCards'
import { useSlot } from '@/slot/SlotProvider'
import { shownCategories } from '@/data/tarot'
import { readingOf } from '@/lib/deck'
import { firstSentence } from '@/lib/date'
import { loadPeriodDraw } from '@/lib/storage'
import { useSlotPath } from '@/slot/useSlotPath'
import type { Aspect, Card, DrawnCard } from '@/types/card'
import styles from './Home.module.css'
import { useLang, useT } from '@/i18n'
import { useCardText } from '@/i18n/cardText'

/**
 * 홈 — 기간 운세(오늘·주간·월간).
 * 매일 오늘의 카드를 뽑는 게 이 앱의 핵심 루프라 첫 화면에 둔다.
 * 셋은 뽑는 주기만 다른 같은 것이라 세그먼트로 묶었다.
 * 주제별 운세(애정·금전 등)는 성격이 달라 운세 탭에 있다.
 */
export function Home() {
  const t = useT()
  // 최고관리자가 끈 기간 운세는 빠진다 (`src/data/tarot.ts`)
  const periods = shownCategories(useSlot(), PERIOD_CATEGORIES)
  const [picked, setPeriodId] = useState<string | null>(null)
  const periodId = picked && periods.some((p) => p.id === picked) ? picked : periods[0]?.id

  // 셋 다 껐으면 홈에 보여줄 게 없다 — 운세 탭(주제별·질문 타로)이 첫 화면이 된다
  if (!periodId) return <Navigate to="fortune" replace />
  const period = getCategory(periodId)!

  return (
    <div className={`screen ${styles.home}`}>
      <StarField className={styles.stars} />

      <Logo className={styles.logo} />

      {/* 하나만 남으면 고를 게 없다 — 세그먼트를 안 그린다 */}
      {periods.length > 1 && (
      <div className={`segment ${styles.segment}`} role="tablist" aria-label={t('기간')}>
        {periods.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            className="segment__item"
            aria-selected={periodId === id}
            onClick={() => setPeriodId(id)}
          >
            {t(label)}
          </button>
        ))}
      </div>
      )}

      {/* 기간이 바뀌면 카드도 새로 그려야 플립이 다시 걸린다 */}
      <PeriodPanel key={periodId} category={period} />

      <p className="t-text-xxs disclaimer">{t('타로는 재미와 성찰을 위한 것이에요.')}</p>
    </div>
  )
}

/** 이번 기간에 뽑아둔 카드를 되살린다 */
function restore(category: Category, getCardById: (id: string) => Card | undefined): DrawnCard[] | null {
  if (!category.period) return null
  const saved = loadPeriodDraw(category.id, category.period)
  if (!saved) return null

  const drawn = saved
    .map(({ cardId, orientation }) => {
      const card = getCardById(cardId)
      return card ? { card, orientation } : null
    })
    .filter((d): d is DrawnCard => d !== null)

  // 카드 데이터가 바뀌어 못 찾는 게 섞이면 저장분을 버리고 다시 뽑게 한다
  return drawn.length === saved.length ? drawn : null
}

/** 뽑았으면 결과를, 아직이면 뽑으러 보낸다 */
function PeriodPanel({ category }: { category: Category }) {
  const t = useT()
  const lookup = useCardLookup()
  const drawn = restore(category, lookup)

  return (
    <>
      <p className={`t-text-xs t-muted ${styles.renews}`}>{category.renews && t(category.renews)}</p>
      {drawn ? (
        <PeriodResult category={category} drawn={drawn} />
      ) : (
        <PeriodEmpty category={category} />
      )}
    </>
  )
}

function PeriodEmpty({ category }: { category: Category }) {
  const { lang, t } = useLang()
  const { go: goTo } = useSlotPath()
  const go = () => goTo(`draw/${category.id}`)

  return (
    <div className={styles.empty}>
      <button
        type="button"
        className={`play-card play-card--lifted ${styles.emptyCard}`}
        aria-label={t('{category} 카드 뽑기', { category: t(category.label) })}
        onClick={go}
      >
        <CardBack />
      </button>
      {/* 넓은 화면에선 카드 오른쪽에 세로로 붙는 히어로 텍스트 (모바일은 카드 아래 가운데) */}
      <div className={styles.emptyBody}>
        <p className="t-text-l">{t('{category} 카드가 당신을 기다리고 있어요', { category: t(category.label) })}</p>
        {/* 기간 라벨은 세 세그먼트 모두 같은 자리에 — 없으면 버튼이 위아래로 움직인다 */}
        <p className="t-text-xs t-muted">{category.periodLabel?.(lang)}</p>
        <button
          type="button"
          className={`btn btn--sm btn--primary btn--glow ${styles.emptyCta}`}
          onClick={go}
        >
          {t('카드 뽑기')}
        </button>
      </div>
    </div>
  )
}

function PeriodResult({ category, drawn }: { category: Category; drawn: DrawnCard[] }) {
  const positions = positionsFor(category, drawn.length)

  return (
    <>
      <div className={styles.readings}>
        {drawn.map((item, i) => (
          <ReadingCard
            key={item.card.id}
            drawn={item}
            position={positions[i]}
            aspect={category.aspect}
          />
        ))}
      </div>

      {/* 한 장짜리 기간 운세는 관점별 한 줄 요약을 덧붙인다 */}
      {drawn.length === 1 && <AspectSummaries drawn={drawn[0]} />}
    </>
  )
}

const SUMMARY_ASPECTS: { aspect: Aspect; label: string; icon: LucideIcon }[] = [
  { aspect: 'love', label: '애정', icon: Heart },
  { aspect: 'money', label: '금전', icon: Coins },
  { aspect: 'career', label: '직업', icon: Briefcase },
]

function AspectSummaries({ drawn }: { drawn: DrawnCard }) {
  const t = useT()
  const lc = useCardText()
  const reading = readingOf({ ...drawn, card: lc(drawn.card) })
  // 특별 카드는 빈 관점이 문구로 채워져 있다 — 같은 문장이 세 번 서지 않게 따로 적은 것만
  const written = drawn.card.special?.written
  const aspects = written ? SUMMARY_ASPECTS.filter((a) => written.includes(a.aspect)) : SUMMARY_ASPECTS
  if (aspects.length === 0) return null

  return (
    <div className={styles.summaries}>
      {aspects.map(({ aspect, label, icon: Icon }) => (
        <div key={aspect} className={`surface ${styles.summary}`}>
          <Icon
            size={20}
            strokeWidth={1.75}
            className={`icon-accent ${styles.summaryIcon}`}
            aria-hidden="true"
          />
          <span className={styles.summaryText}>
            <span className="t-text-s">{t(label)}</span>
            <span className="t-text-m t-fg-2">{firstSentence(reading[aspect])}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
