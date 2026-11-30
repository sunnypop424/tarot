import type { Slot } from '@/types/slot'
import type { DeckSize } from '@/components/DeckSpread'
import type { Category } from './categories'
import type { SpecialCardDef } from './specialCards'

/**
 * 타로 슬롯의 **구성** — 최고관리자만 정한다 (슬롯 편집기 · `slots.tarot`).
 *
 * `luckydraw`·`rolling` 필드와 같은 짝이다. 색·형태는 `theme`, 카테고리별 뽑는 수는 `event`,
 * **무엇을 보여줄지**는 여기다.
 *
 *  - `hidden` — 끈 기본 운세(오늘·주간·월간·애정·금전·직업·예/아니오). 다 끄면 방문자에겐
 *    주최자가 쓴 **질문 타로만** 남는다. 끈 운세는 메뉴에서 빠지고 주소로 와도 안 열린다.
 *  - `codex` — 카드 도감 탭. 끄면 탭이 빠지고 `/cards` 도 안 열린다.
 *  - `specials` — 특별 카드 정의 (`src/data/specialCards.ts`).
 *  - `splash` — 들어올 때 잠깐 덮는 스플래시 화면 (`src/components/Splash.tsx`).
 *  - `stickers` — 꾸미기 스티커 (`src/components/DecorStickers.tsx`). 로고 둘레에 붙는 그림.
 *  - `keywords` — 질문 타로 결과에 카드 키워드 칩(희망·치유…)을 보일지. 주최자가 답을 직접 쓰는 행사는
 *    키워드가 그 답과 따로 놀 수 있어 끄기도 한다 (dino-tarot, 11/30).
 *  - `credit` — 화면 맨 아래 면책 문구 밑 크레딧(그림 작가·주최 표기). 줄바꿈 그대로.
 *  - `saveImage` — 질문 타로 결과 저장 이미지의 머리글·꼬리글 (`src/screens/questionCard.ts`).
 *  - `deckSize` — 뽑기 화면 덱 카드 크기 (`DeckSpread`). 카드 뒷면이 행사의 얼굴이면 크게.
 *  - `look` — 테두리 느낌. `storybook` 이면 판·카드·버튼에 손그림 선 + 굵은 테두리
 *    (`src/styles/look.css`). 색은 테마 토큰을 그대로 쓴다.
 *
 * 비어 있으면(옛 슬롯) **전부 켜진 지금 그대로**다.
 */
export interface TarotDisplay {
  hidden: string[]
  codex: boolean
  specials: SpecialCardDef[]
  splash: SplashConfig
  stickers: string[]
  look: TarotLook
  saveImage: SaveImageText
  keywords: boolean
  credit: string
  deckSize: DeckSize
}

/**
 * 저장 이미지 문구 — 줄바꿈 그대로 그린다. 머리글이 비면 로고(없으면 행사명)가 그 자리에 온다.
 * 예: 머리 "디노팬이라면...운수대통! ⏎ #오늘의딘세" · 꼬리 "#찬란한_디노의_여정 ⏎ present by.love for dino"
 */
export interface SaveImageText {
  header: string
  footer: string
  /** 머리글 글꼴 — `WEBFONTS` id (`src/data/fonts.ts`). 비면 본문 글꼴 */
  font: string
}

/** `plain` = 지금 그대로 · `storybook` = 동화책처럼 굵은 테두리 + 손그림 선 */
export type TarotLook = 'plain' | 'storybook'
export const STICKER_MAX = 6

/**
 * 스플래시 — 방문자가 처음 들어올 때 잠깐 뜨는 포스터 화면.
 * 메인 화면을 포스터로 뜯어고치는 대신, 들어오는 순간에만 보여 준다.
 */
export interface SplashConfig {
  /** 가운데 이미지(포스터·로고) — 이것과 `bgImage` 가 둘 다 없으면 스플래시가 없다 */
  image: string | null
  /**
   * 바탕색 — 이미지 바깥(contain 일 때 남는 자리)을 채운다. 비면 **슬롯 캔버스색**을 따른다
   * (`serviceTheme` 과 같은 이유: 리터럴 기본값을 박으면 편집기에서 고른 테마색이 안 닿는다).
   */
  bgColor: string | null
  /** 바탕 이미지 — 화면을 늘 꽉 채운다(cover). 바탕색 위, 가운데 이미지 아래에 깔린다 */
  bgImage: string | null
  /** `contain` = 화면 안에 통째로(크기 %로 줄인다) · `cover` = 화면을 꽉 채운다(가장자리가 잘린다) */
  fit: 'contain' | 'cover'
  /** contain 일 때 화면 대비 크기(%) — 폭·높이 둘 다 이 비율 안에 들어간다 */
  size: number
  /** 보여 줄 시간(초) — 이미지가 다 뜬 때부터 센다 */
  duration: number
}

export const SPLASH_DEFAULT: SplashConfig = {
  image: null,
  bgColor: null,
  bgImage: null,
  fit: 'contain',
  size: 70,
  duration: 1.5,
}

/** 스플래시를 띄울 게 있나 — 가운데 이미지나 바탕 이미지 둘 중 하나면 된다 */
export const hasSplash = (s: SplashConfig) => !!(s.image || s.bgImage)
export const SPLASH_SIZE = { min: 20, max: 100 }
export const SPLASH_DURATION = { min: 0.5, max: 5 }

export function tarotDisplay(slot: Pick<Slot, 'tarot'>): TarotDisplay {
  const t = slot.tarot ?? {}
  return {
    hidden: t.hidden ?? [],
    codex: t.codex ?? true,
    specials: t.specials ?? [],
    splash: { ...SPLASH_DEFAULT, ...t.splash },
    stickers: t.stickers ?? [],
    look: t.look ?? 'plain',
    saveImage: { header: '', footer: '', font: '', ...t.saveImage },
    keywords: t.keywords ?? true,
    credit: t.credit ?? '',
    deckSize: t.deckSize ?? 'normal',
  }
}

/** 이 슬롯에서 켜진 카테고리만 */
export function shownCategories(slot: Pick<Slot, 'tarot'>, list: Category[]): Category[] {
  const { hidden } = tarotDisplay(slot)
  return list.filter((c) => !hidden.includes(c.id))
}

export function isCategoryShown(slot: Pick<Slot, 'tarot'>, id: string): boolean {
  return !tarotDisplay(slot).hidden.includes(id)
}
