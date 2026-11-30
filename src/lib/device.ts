import { useEffect, useState } from 'react'

/**
 * 지금 화면이 **어떤 기기의 어느 방향**인가 — 로고 고르기(`theme.assets.logoUse`)가 쓴다.
 *
 * ── 크기만으로는 못 가른다 ─────────────────────────
 *
 * 아이패드 에어 가로(1180×820)와 노트북 창(1440×900)은 크기가 겹친다. 그래서 **입력 방식**을
 * 같이 본다: 손가락(`pointer: coarse`)이면 패드, 마우스면 PC. 짧은 변이 600 미만이면
 * 어느 쪽이든 모바일이다(폰, 또는 PC 창을 폰만큼 좁힌 것 — 그땐 폰 배치가 맞다).
 *
 * **편집기 미리보기는 예외다.** iframe 안은 편집기의 마우스를 물려받아 늘 PC 로 읽힌다 —
 * 그래서 미리보기는 편집기가 고른 기기를 직접 건네준다(`slot/preview.ts` 의 `device`).
 */
export type DeviceKind = 'mobile' | 'pad' | 'pc'
export type ScreenOrientation = 'portrait' | 'landscape'
export interface DeviceView {
  kind: DeviceKind
  orientation: ScreenOrientation
}

export const DEVICE_KINDS: { id: DeviceKind; label: string }[] = [
  { id: 'mobile', label: '모바일' },
  { id: 'pad', label: '패드' },
  { id: 'pc', label: 'PC' },
]

export function detectDevice(w: number, h: number, coarse: boolean): DeviceKind {
  if (Math.min(w, h) < 600) return 'mobile'
  return coarse ? 'pad' : 'pc'
}

function read(override?: DeviceKind | null): DeviceView {
  const w = window.innerWidth
  const h = window.innerHeight
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
  return {
    kind: override ?? detectDevice(w, h, coarse),
    orientation: w > h ? 'landscape' : 'portrait',
  }
}

/** 창 크기·회전이 바뀌면 다시 읽는다. `override` 는 편집기 미리보기가 고른 기기 */
export function useDeviceView(override?: DeviceKind | null): DeviceView {
  const [view, setView] = useState(() => read(override))
  useEffect(() => {
    const update = () => setView(read(override))
    update()
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
    }
  }, [override])
  return view
}
