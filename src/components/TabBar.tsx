import { NavLink } from 'react-router-dom'
import { House, Sparkles, BookOpen } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { useT } from '@/i18n'
import { useSlotPath } from '@/slot/useSlotPath'
import { useTabs } from '@/slot/tabs'

interface Tab {
  /** 슬롯 기준 상대 경로 — '' 은 슬롯 홈 */
  to: string
  label: string
  icon: LucideIcon
}

/**
 * 홈 = 기간 운세(오늘·주간·월간) — 매일 여는 리추얼.
 * 운세 = 주제별 뽑기 + 질문 타로 — 궁금할 때 골라 뽑는 것.
 * 도감 = 카드 도감 (예전엔 우상단 아이콘이었으나 탭바로 옮김).
 */
const TABS: Tab[] = [
  { to: '', label: '홈', icon: House },
  { to: 'fortune', label: '운세', icon: Sparkles },
  { to: 'cards', label: '도감', icon: BookOpen },
]

export function TabBar() {
  const { path } = useSlotPath()
  const tabs = useTabs(TABS)
  const t = useT()

  // 하나뿐이면 고를 게 없다 — 탭바째 안 그린다 (`useSoloShell`, 셸이 여백도 같이 뺀다)
  if (tabs.length <= 1) return null

  return (
    <nav className="tabbar" aria-label={t('주요 메뉴')}>
      {tabs.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={path(to)} end={to === ''} className="tabbar__item">
          <Icon size={24} strokeWidth={2} aria-hidden="true" />
          <span>{t(label)}</span>
        </NavLink>
      ))}
    </nav>
  )
}
