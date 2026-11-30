import type { SpecialCardText, SpecialTexts } from '@/data/specialCards'
import { db } from './client'
import type { SpecialTextRepo } from './types'

/**
 * 특별 카드 **문구** — 주최자가 고친다 (`0049_special_cards.sql`).
 * 카드 정의(이름·그림·기본 문구)는 슬롯 행(`slot.specials`)에 있고 최고관리자만 쓴다.
 */

interface Row {
  card_id: string
  data: SpecialCardText
}

export const supabaseSpecials: SpecialTextRepo = {
  async list(slug) {
    const { data, error } = await (await db())
      .from('special_card_texts')
      .select('card_id, data')
      .eq('slug', slug)
    if (error) throw new Error(error.message)
    const out: SpecialTexts = {}
    for (const row of (data ?? []) as Row[]) out[row.card_id] = row.data ?? {}
    return out
  },

  async save(slug, cardId, text) {
    const { error } = await (await db())
      .from('special_card_texts')
      .upsert({ slug, card_id: cardId, data: text })
    if (error) throw new Error(error.message)
  },
}

/** localStorage 짝 — 다른 local 어댑터처럼 **이 브라우저에만** 남는다 */
const key = (slug: string) => `tarot-pocket:special-texts:${slug}`

export const localSpecials: SpecialTextRepo = {
  async list(slug) {
    try {
      const raw = localStorage.getItem(key(slug))
      return raw ? (JSON.parse(raw) as SpecialTexts) : {}
    } catch {
      return {}
    }
  },

  async save(slug, cardId, text) {
    const all = await localSpecials.list(slug)
    all[cardId] = text
    try {
      localStorage.setItem(key(slug), JSON.stringify(all))
    } catch {
      /* 저장 실패는 조용히 — 읽기는 계속 돈다 */
    }
  },
}
