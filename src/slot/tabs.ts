import { PERIOD_CATEGORIES } from '@/data/categories'
import { shownCategories, tarotDisplay } from '@/data/tarot'
import { useSlotOrNull } from './SlotProvider'

/**
 * 타로 셸의 탭(하단 탭바·상단 네비) 중 **이 슬롯에서 켜진 것만** (`src/data/tarot.ts`).
 *
 *  - 홈(`''`) — 기간 운세(오늘·주간·월간)를 다 끄면 빠진다. 홈 주소는 운세 탭으로 넘긴다.
 *  - 도감(`cards`) — 최고관리자가 끄면 빠진다.
 *  - 운세(`fortune`) — 늘 있다. 질문 타로가 사는 곳이다.
 */
export function useTabs<T extends { to: string }>(list: T[]): T[] {
  const slot = useSlotOrNull()
  if (!slot) return list
  const hasHome = shownCategories(slot, PERIOD_CATEGORIES).length > 0
  const codex = tarotDisplay(slot).codex
  return list.filter((tab) => (tab.to === '' ? hasHome : tab.to === 'cards' ? codex : true))
}

const ALL_TABS = [{ to: '' }, { to: 'fortune' }, { to: 'cards' }]

/**
 * **탭이 하나뿐인 슬롯** — 고를 게 없으니 하단 탭바·상단 네비 링크를 안 그린다.
 * 운세 탭은 늘 있으므로 홈(기간 운세)도 도감도 끈 경우다. 셸은 `.app--solo` 로 갈린다
 * (탭바 자리 여백을 빼고, 넓은 화면에서도 상단 네비 대신 화면 안 로고·언어 고르개를 쓴다).
 */
export function useSoloShell(): boolean {
  return useTabs(ALL_TABS).length <= 1
}
