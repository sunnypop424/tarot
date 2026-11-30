import type { DeviceView } from '@/lib/device'
import type { ThemeAssets } from '@/types/theme'

/**
 * 로고 **세 가지 모양**과 "어느 화면에서 어느 걸 쓰나".
 *
 * 생카 로고는 보통 세 벌로 온다 — 가로형(글자가 옆으로), 세로형(심볼 아래 글자), 심볼만.
 * 폰 세로 화면 위쪽엔 가로형이 넘치고, 패드 가로 화면엔 세로형이 어울리는 식으로 **화면마다
 * 맞는 모양이 다르다.** 그래서 기기 × 방향 여섯 칸마다 최고관리자가 고른다.
 *
 * 가로형은 원래 있던 `logo` 칸이다 — 옛 슬롯은 아무것도 안 바꿔도 지금 그대로 가로형이 나온다.
 *
 * ── 고른 게 없으면 ─────────────────────────────────
 *
 * 세로형을 골라 놓고 세로형을 안 올렸으면 **비우지 않고 다른 모양으로 대신한다**
 * (가로 → 세로 → 심볼 순). 셋 다 없으면 이벤트명 글자다(지금과 같다).
 */
export type LogoKind = 'horizontal' | 'vertical' | 'symbol'
export type LogoSlot = `${DeviceView['kind']}-${DeviceView['orientation']}`

export const LOGO_KINDS: { id: LogoKind; label: string }[] = [
  { id: 'horizontal', label: '가로형' },
  { id: 'vertical', label: '세로형' },
  { id: 'symbol', label: '심볼형' },
]

const FALLBACK: LogoKind[] = ['horizontal', 'vertical', 'symbol']

export interface ResolvedLogo {
  kind: LogoKind
  src: string
  height: number
}

function srcOf(a: ThemeAssets, kind: LogoKind): string | null {
  if (kind === 'horizontal') return a.logo
  if (kind === 'vertical') return a.logoVertical ?? null
  return a.logoSymbol ?? null
}

function heightOf(a: ThemeAssets, kind: LogoKind): number {
  if (kind === 'vertical') return a.logoVerticalHeight ?? 96
  if (kind === 'symbol') return a.logoSymbolHeight ?? 56
  return a.logoHeight
}

/** 이 화면에서 쓸 로고 — 아무것도 없으면 null (이벤트명 글자) */
export function resolveLogo(a: ThemeAssets, view: DeviceView): ResolvedLogo | null {
  const wanted = a.logoUse?.[`${view.kind}-${view.orientation}`] ?? 'horizontal'
  for (const kind of [wanted, ...FALLBACK.filter((k) => k !== wanted)]) {
    const src = srcOf(a, kind)
    if (src) return { kind, src, height: heightOf(a, kind) }
  }
  return null
}
