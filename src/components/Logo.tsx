import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { usePreview, useSlot } from '@/slot/SlotProvider'
import { useSlotPath } from '@/slot/useSlotPath'
import { cssUrl, useImageAsset } from '@/lib/image'
import { useDeviceView } from '@/lib/device'
import { resolveLogo } from '@/data/logo'

/**
 * 이벤트 로고 — 테마에 로고 이미지가 있으면 이미지, 없으면 이벤트명 텍스트.
 * 생일카페마다 교체되는 자리다 (PLANNING.md §5 테마).
 *
 * **모양을 화면이 고른다** — 가로형·세로형·심볼형 중 이 기기·방향에 정해 둔 것
 * (`src/data/logo.ts`). 편집기 미리보기에선 편집기가 고른 기기를 따른다.
 *
 * 이미지는 background-image 로만 그린다 (lib/image.ts) — 폭은 높이 × 원본 비율로 잡는다.
 *
 * **누르면 늘 메인(`/{slug}`)으로 간다.** 감싸는 쪽이 이미 링크면(상단 네비 브랜드) `home={false}`
 * — 링크 안에 링크를 넣지 않는다. 메인이 운세 탭으로 넘어가는 슬롯(기간 운세를 다 끈)은
 * `Home` 의 `Navigate` 가 받아 준다.
 */
export function Logo({ className, maxHeight, home = true }: {
  className?: string
  /** 들어갈 자리가 좁을 때(상단 네비) — 세로형 96px 이 바를 밀어내지 않게 상한을 건다 */
  maxHeight?: number
  /** 메인으로 가는 링크로 감쌀지 — 감싸는 쪽이 이미 링크면 false */
  home?: boolean
}) {
  const mark = <LogoMark className={home ? undefined : className} maxHeight={maxHeight} />
  return home ? <HomeLink className={className}>{mark}</HomeLink> : mark
}

function HomeLink({ className, children }: { className?: string; children: ReactNode }) {
  const { path } = useSlotPath()
  return (
    <Link to={path('')} className={className} style={{ color: 'inherit', textDecoration: 'none' }} data-logo-home>
      {children}
    </Link>
  )
}

function LogoMark({ className, maxHeight }: { className?: string; maxHeight?: number }) {
  const { theme } = useSlot()
  const preview = usePreview()
  const view = useDeviceView(preview?.device)
  const { logoAlt } = theme.assets
  const chosen = resolveLogo(theme.assets, view)
  const { status, ratio } = useImageAsset(chosen?.src ?? null)
  const height = chosen ? Math.min(chosen.height, maxHeight ?? Infinity) : 0

  if (!chosen || status === 'failed') {
    return (
      // 주최자가 지은 행사 이름 — 사전이 옮길 말이 아니다
      <span
        className={`t-text-l ${className ?? ''}`}
        style={{ lineHeight: 1 }}
        data-user-text
      >
        {logoAlt}
      </span>
    )
  }

  return (
    <span
      role="img"
      aria-label={logoAlt}
      className={className}
      data-logo-kind={chosen.kind}
      style={{
        display: 'block',
        height,
        // 비율을 알기 전엔 0 — <img> 도 로드 전엔 폭이 0 이었다
        width: status === 'ok' ? Math.round(height * ratio) : 0,
        backgroundImage: cssUrl(chosen.src),
        backgroundSize: 'contain',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
      }}
    />
  )
}
