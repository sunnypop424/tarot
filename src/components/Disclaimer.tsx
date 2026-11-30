import { tarotDisplay } from '@/data/tarot'
import { useT } from '@/i18n'
import { useSlot } from '@/slot/SlotProvider'

/**
 * 타로 화면 맨 아래 면책 문구 + **슬롯 크레딧** (`slot.tarot.credit`).
 *
 * 크레딧은 그림 작가·주최 표기 같은 행사 문구다 — "그림 : ○○ (@계정) / present by.○○".
 * 카드 그림을 그린 분의 이름이 행사 내내 모든 화면에 남아야 해서 면책 문구 바로 밑에 둔다.
 * 줄바꿈 그대로 보이고, 사람이 쓴 글이라 번역하지 않는다(`data-user-text`).
 */
export function Disclaimer() {
  const t = useT()
  const credit = tarotDisplay(useSlot()).credit.trim()
  return (
    <div className="disclaimer">
      <p className="t-text-xxs">{t('타로는 재미와 성찰을 위한 것이에요.')}</p>
      {credit && (
        <p className="t-text-xxs disclaimer__credit" data-user-text data-credit>
          {credit}
        </p>
      )}
    </div>
  )
}
