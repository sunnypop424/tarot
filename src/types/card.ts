/** `special` = 슬롯이 직접 만든 특별 카드 (`src/data/specialCards.ts`) — 78장 밖이다 */
export type Arcana = 'major' | 'minor' | 'special'
export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles'
export type Orientation = 'upright' | 'reversed'

/** 카드 관점별 해석 — 사용자에게 노출되는 운세 텍스트 + AI 참고용 core */
export interface CardReading {
  /** 카드 자체의 본질 의미 (관점 무관, 중립 서술체). 도감 + AI 프롬프트 컨텍스트용 */
  core: string
  general: string
  love: string
  money: string
  career: string
  advice: string
}

/** 운세 관점 — 카테고리별로 어떤 필드를 읽을지 고를 때 사용 */
export type Aspect = keyof Omit<CardReading, 'core'>

export interface Card {
  /** `major-0`, `wands-3` 형식 */
  id: string
  name: string
  nameEn: string
  arcana: Arcana
  suit: Suit | null
  number: number
  keywords: string[]
  /** 카드 그림·상징 묘사 (방향 무관) */
  symbolism: string
  upright: CardReading
  reversed: CardReading
  /**
   * 특별 카드에만 있다 (`arcana === 'special'`). 일반 카드는 번역 사전(`i18n/cardText`)이
   * 언어를 덧입히지만, 특별 카드는 주최자가 적은 글이라 사전에 없다 — 그래서 언어별 값을
   * **폴백까지 다 풀어서** 카드에 같이 싣는다.
   */
  special?: SpecialExtra
}

export interface SpecialExtra {
  /** 주최자가 종합 말고 따로 적은 관점 — 도감이 같은 문장을 다섯 번 늘어놓지 않게 */
  written: Aspect[]
  /** 언어 코드 → 그 언어의 이름·해석 (빈칸은 이미 한국어로 채워져 있다) */
  i18n: Partial<Record<string, { name: string; reading: CardReading }>>
}

/** 뽑힌 카드 한 장 — 카드 + 방향 */
export interface DrawnCard {
  card: Card
  orientation: Orientation
}
