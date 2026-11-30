import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { getCardById } from '@/data/cards'
import { tarotDisplay } from '@/data/tarot'
import { toSpecialCard, type SpecialCardText, type SpecialTexts } from '@/data/specialCards'
import { repo } from '@/lib/repo'
import type { Card } from '@/types/card'
import type { Slot } from '@/types/slot'

/**
 * 이 슬롯의 **특별 카드** — 정의(슬롯 행)와 주최자 문구(`special_card_texts`)를 합친 `Card[]`.
 *
 * 문구는 슬롯과 다른 테이블이라 한 번 더 왕복한다. **특별 카드가 없는 슬롯은 안 부른다** —
 * 대부분의 슬롯이 그렇고, 그 슬롯들의 첫 화면이 이 기능 때문에 느려지면 안 된다.
 *
 * 있는 슬롯은 **문구가 올 때까지 화면을 안 그린다.** 오늘의 카드 복원·뽑기 결과가 첫 렌더에서
 * 카드를 잡아두는데, 그때 기본 문구로 잡히면 주최자 문구가 와도 안 바뀐다. 실패하면 기다리지
 * 않고 기본 문구로 연다 — 카페 와이파이가 흔들려도 행사는 열려야 한다.
 */
interface Value {
  cards: Card[]
  texts: SpecialTexts
  /** 주최자 화면 — 저장하고 이 컨텍스트도 같이 고친다 (질문 편집의 폴백 문구가 바로 따라오게) */
  saveText: (cardId: string, text: SpecialCardText) => Promise<void>
}

const Ctx = createContext<Value>({ cards: [], texts: {}, saveText: async () => {} })

export function SpecialCardsProvider({ slot, children }: { slot: Slot; children: ReactNode }) {
  const defs = tarotDisplay(slot).specials
  const has = defs.length > 0
  const [texts, setTexts] = useState<SpecialTexts | null>(has ? null : {})

  useEffect(() => {
    if (!has) {
      setTexts({})
      return
    }
    let alive = true
    repo.specials
      .list(slot.slug)
      .then((t) => alive && setTexts(t))
      .catch(() => alive && setTexts({}))
    return () => {
      alive = false
    }
  }, [slot.slug, has])

  const cards = useMemo(
    () => defs.map((d) => toSpecialCard(d, texts?.[d.id])),
    [defs, texts]
  )

  const saveText = useCallback(
    async (cardId: string, text: SpecialCardText) => {
      setTexts((prev) => ({ ...(prev ?? {}), [cardId]: text }))
      await repo.specials.save(slot.slug, cardId, text)
    },
    [slot.slug]
  )

  const value = useMemo(() => ({ cards, texts: texts ?? {}, saveText }), [cards, texts, saveText])

  if (texts === null) return null
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** 이 슬롯의 특별 카드 — 없으면 빈 배열 */
// eslint-disable-next-line react-refresh/only-export-components
export function useSpecialCards(): Card[] {
  return useContext(Ctx).cards
}

/** 주최자 문구 편집용 */
// eslint-disable-next-line react-refresh/only-export-components
export function useSpecialTexts(): Pick<Value, 'texts' | 'saveText'> {
  const { texts, saveText } = useContext(Ctx)
  return { texts, saveText }
}

/**
 * id → 카드. 78장에서 먼저 찾고, 없으면 이 슬롯의 특별 카드.
 * 전역 `getCardById` 를 화면이 직접 부르면 특별 카드를 못 찾는다(저장된 오늘의 카드가 사라진다).
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useCardLookup(): (id: string) => Card | undefined {
  const specials = useSpecialCards()
  return useCallback(
    (id: string) => getCardById(id) ?? specials.find((c) => c.id === id),
    [specials]
  )
}
