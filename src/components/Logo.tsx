import { usePreview, useSlot } from '@/slot/SlotProvider'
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
 */
export function Logo({ className, maxHeight }: {
  className?: string
  /** 들어갈 자리가 좁을 때(상단 네비) — 세로형 96px 이 바를 밀어내지 않게 상한을 건다 */
  maxHeight?: number
}) {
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
