import type { Aspect, Card, CardReading } from '@/types/card'
import type { I18nText } from './multilingual'

/**
 * **특별 카드** — 슬롯이 78장 밖에 직접 만들어 넣는 카드 (아이돌 생일 카드 같은 것).
 *
 * ── 누가 무엇을 정하나 ─────────────────────────────
 *
 *  - **최고관리자:** 카드를 만들고 지운다 — 이름·앞면 그림·기본 문구 (`slot.tarot.specials`).
 *    덱 구성과 이미지는 원래 최고관리자 몫이라 같은 자리(슬롯 편집기)에 둔다.
 *  - **주최자:** 그 카드의 **문구만** 고친다 (`special_card_texts` 테이블 · `repo.specials`).
 *
 * 둘을 한 곳(슬롯 행)에 두지 않은 이유: 편집기는 **초안을 통째로 저장**한다. 주최자 문구가
 * 슬롯 행 안에 있으면, 최고관리자가 편집기를 열어둔 사이 주최자가 고친 문구를 편집기 저장이
 * 옛 값으로 덮는다. 테이블을 나누면 서로의 저장이 서로를 못 건드린다.
 *
 * ── 어디에 나오나 ──────────────────────────────────
 *
 * **1장 뽑기 전부**(오늘·주간·월간·주제별 1장·예/아니오·질문 타로)와 도감. 같은 확률이다 —
 * 덱에 한 장 더 섞일 뿐이다.
 *
 * **AI 가 닿는 자리엔 안 나온다** (지금은): 3장 스프레드(AI 종합)와 질문 답변 일괄 생성.
 * AI 서버는 카드 의미를 `cards.json` 에서만 읽고 모르는 카드를 거절한다 — 클라이언트가 의미를
 * 보내면 프롬프트를 조작당한다(CLAUDE.md). 붙이려면 서버가 slug 로 슬롯 행과 이 문구를 직접
 * 읽어야 한다. 그때 `SPECIAL_IN_AI` 를 켠다.
 *
 * ── 정방향만 ───────────────────────────────────────
 *
 * 역방향이 없다. "생일 축하 카드가 거꾸로 나왔어요" 는 어색하고, 주최자에게 문구를 두 배로
 * 받을 이유도 없다. 질문의 역방향 설정과 무관하게 늘 바로 선다 (`src/lib/deck.ts`).
 */

/** AI 경로(3장 종합·답변 일괄 생성)에도 특별 카드를 넣을지 — 서버가 읽을 수 있게 되면 켠다 */
export const SPECIAL_IN_AI = false

/** 슬롯 하나에 넣을 수 있는 특별 카드 수 — 덱 확률이 흐트러지지 않을 만큼만 */
export const SPECIAL_MAX = 5

/** 최고관리자가 슬롯에 정하는 것 (`slots.tarot.specials`) */
export interface SpecialCardDef {
  /** `special-xxxx` — 앞면 이미지 경로(`cards/{id}.{ext}`)와 답변 키가 이걸 쓴다 */
  id: string
  name: string
  nameI18n?: I18nText
  /** 기본 문구 — 주최자가 아무것도 안 적어도 카드가 비지 않게 */
  message: string
  messageI18n?: I18nText
}

/** 주최자 몫 관점 — 종합은 `message` 가 맡는다 */
export const SPECIAL_ASPECTS = ['love', 'money', 'career', 'advice'] as const
export type SpecialAspect = (typeof SPECIAL_ASPECTS)[number]

/** 주최자가 적는 것 (`special_card_texts.data`) — 전부 비어도 된다 */
export interface SpecialCardText {
  /** 비우면 최고관리자의 기본 문구 */
  message?: string
  messageI18n?: I18nText
  /** 관점별 — 비우면 `message` */
  aspects?: Partial<Record<SpecialAspect, string>>
  aspectsI18n?: Partial<Record<SpecialAspect, I18nText>>
}

/** `{cardId}` → 주최자 문구 */
export type SpecialTexts = Record<string, SpecialCardText>

export const isSpecial = (card: Card): boolean => card.arcana === 'special'

/** 새 카드 id — 지웠다 다시 만들어도 겹치지 않게 시각으로 만든다 (옛 기록이 새 카드로 살아나면 안 된다) */
export function newSpecialId(): string {
  return `special-${Date.now().toString(36)}`
}

const LANGS = ['en', 'zh', 'ja'] as const
const s = (v: string | null | undefined) => (v && v.trim() ? v.trim() : '')

/**
 * 정의 + 주최자 문구 → 화면이 아는 `Card`.
 *
 * 일반 카드는 정/역 × 다섯 관점 + core + 상징이 다 차 있다. 특별 카드에 그걸 다 받으면 아무도
 * 못 채운다 — 그래서 문구 하나만 있으면 **나머지 칸을 그 문구로 채워** 일반 카드 모양으로 만든다.
 * 그러면 뽑기·결과·질문 폴백·결과 이미지가 코드 한 줄 안 바뀌고 그대로 돈다.
 */
export function toSpecialCard(def: SpecialCardDef, text?: SpecialCardText): Card {
  const written = s(text?.message)
  const message = written || s(def.message) || def.name
  const aspect = (a: SpecialAspect) => s(text?.aspects?.[a]) || message

  const reading = (msg: string, asp: (a: SpecialAspect) => string): CardReading => ({
    core: '',
    general: msg,
    love: asp('love'),
    money: asp('money'),
    career: asp('career'),
    advice: asp('advice'),
  })

  const ko = reading(message, aspect)

  /*
   * 언어별 폴백 — 다른 다국어 칸과 같은 결이다("없으면 한국어 원문"):
   *   문구  = 주최자가 그 언어로 적은 것 → (주최자가 한국어를 적었으면) 그 한국어
   *           → 최고관리자 기본 문구의 그 언어 → 한국어
   *   관점  = 그 언어 관점 → (한국어 관점을 적었으면) 그 한국어 → 그 언어 문구
   */
  const i18n: SpecialExtra['i18n'] = {}
  for (const lang of LANGS) {
    const msg =
      s(text?.messageI18n?.[lang]) || (written ? message : s(def.messageI18n?.[lang])) || message
    const asp = (a: SpecialAspect) =>
      s(text?.aspectsI18n?.[a]?.[lang]) || (s(text?.aspects?.[a]) ? aspect(a) : msg)
    i18n[lang] = { name: s(def.nameI18n?.[lang]) || def.name, reading: reading(msg, asp) }
  }

  return {
    id: def.id,
    name: def.name,
    nameEn: s(def.nameI18n?.en) || def.name,
    arcana: 'special',
    suit: null,
    number: 0,
    keywords: [],
    symbolism: '',
    upright: ko,
    // 역방향으로 나올 일은 없다(늘 정방향) — 혹시 읽혀도 빈칸이 아니게 같은 값을 둔다
    reversed: ko,
    special: {
      written: SPECIAL_ASPECTS.filter((a) => s(text?.aspects?.[a])) as Aspect[],
      i18n,
    },
  }
}

type SpecialExtra = NonNullable<Card['special']>
