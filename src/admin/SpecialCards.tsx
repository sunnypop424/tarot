import { useEffect, useRef, useState } from 'react'

import { I18nField } from './I18nField'
import { toast } from './AdminFeedback'
import { cardFrontSrc } from '@/lib/theme'
import { cssUrl } from '@/lib/image'
import { useSlot } from '@/slot/SlotProvider'
import { tarotDisplay } from '@/data/tarot'
import { useSpecialTexts } from '@/slot/SpecialCards'
import {
  SPECIAL_ASPECTS,
  type SpecialAspect,
  type SpecialCardDef,
  type SpecialCardText,
} from '@/data/specialCards'
import type { I18nText } from '@/data/multilingual'
import { useT } from '@/i18n'

const ASPECT_LABEL: Record<SpecialAspect, string> = {
  love: '애정',
  money: '금전',
  career: '직업',
  advice: '조언',
}

/** 입력이 멎고 이만큼 지나면 저장한다 — 글자마다 저장하면 요청이 쌓인다 */
const SAVE_DELAY = 600

/**
 * 특별 카드 문구 — 주최자는 **문구만** 고친다 (`src/data/specialCards.ts`).
 *
 * 카드를 만들고 지우는 것, 이름과 그림은 최고관리자 몫이다(슬롯 편집기). 그래서 여기엔
 * 추가·삭제 버튼이 없고, 카드가 없는 슬롯엔 이 메뉴도 없다.
 *
 * 질문 편집처럼 **즉시 저장**이다 — 저장을 잊어 날리는 편이 더 나쁘다.
 */
export function SpecialCards() {
  const t = useT()
  const slot = useSlot()
  const defs = tarotDisplay(slot).specials

  return (
    <>
      <header className="ad-head">
        <div className="ad-head__row">
          <h1 className="ad-head__title">{t('특별 카드')}</h1>
        </div>
        <p className="ad-head__desc">
          이 행사만의 카드예요. 오늘·주간·월간·주제별 1장·예/아니오·질문 타로에 다른 카드와 같은
          확률로 섞여 나와요. 늘 정방향으로 나와요. 고치는 즉시 저장돼요.
        </p>
      </header>

      <div className="ad-stack">
        {defs.length === 0 ? (
          <div className="ad-banner ad-banner--mute ad-banner--pad">
            <div className="ad-banner__body">{t('이 슬롯에는 특별 카드가 없어요.')}</div>
          </div>
        ) : (
          defs.map((def) => <SpecialCardForm key={def.id} def={def} />)
        )}
      </div>
    </>
  )
}

function SpecialCardForm({ def }: { def: SpecialCardDef }) {
  const t = useT()
  const slot = useSlot()
  const { texts, saveText } = useSpecialTexts()
  const [draft, setDraft] = useState<SpecialCardText>(() => texts[def.id] ?? {})
  const [saving, setSaving] = useState(false)
  const timer = useRef<number | null>(null)
  const latest = useRef(draft)

  // 떠날 때 걸려 있던 저장은 바로 보낸다 — 입력하고 곧장 메뉴를 옮겨도 안 날아가게
  useEffect(
    () => () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current)
        void saveText(def.id, latest.current)
      }
    },
    [def.id, saveText]
  )

  const patch = (change: Partial<SpecialCardText>) => {
    const next = { ...latest.current, ...change }
    latest.current = next
    setDraft(next)
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      timer.current = null
      setSaving(true)
      saveText(def.id, next)
        .catch((e) => toast(e instanceof Error ? e.message : t('저장하지 못했어요')))
        .finally(() => setSaving(false))
    }, SAVE_DELAY)
  }

  const setAspect = (a: SpecialAspect, v: string) =>
    patch({ aspects: { ...draft.aspects, [a]: v } })
  const setAspectAlt = (a: SpecialAspect, v: I18nText) =>
    patch({ aspectsI18n: { ...draft.aspectsI18n, [a]: v ?? undefined } })

  const src = cardFrontSrc(slot.theme, def.id)
  const message = draft.message ?? ''

  return (
    <div className="ad-card ad-card--form" data-special-form={def.id}>
      <div className="ad-card__head" style={{ alignItems: 'center', gap: 14 }}>
        {/* 슬롯 이미지라 background-image 로만 (CLAUDE.md) */}
        <span
          aria-hidden="true"
          style={{
            width: 44,
            height: 62,
            borderRadius: 4,
            flexShrink: 0,
            background: src ? `${cssUrl(src)} center / cover` : 'var(--ad-line, #eee)',
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="ad-card__title">{def.name}</div>
          <span className="ad-note">{saving ? t('저장 중…') : t('자동 저장')}</span>
        </div>
      </div>

      <label className="ad-field__label" htmlFor={`sp-msg-${def.id}`} style={{ marginTop: 14 }}>
        {t('카드 문구')}
      </label>
      <textarea
        id={`sp-msg-${def.id}`}
        className="ad-textarea"
        value={message}
        placeholder={def.message}
        onChange={(e) => patch({ message: e.target.value })}
        data-special-message
      />
      <div className="ad-fine" style={{ marginTop: 5 }}>
        비우면: {def.message}
      </div>
      <I18nField
        base={message || def.message}
        value={draft.messageI18n}
        rows={3}
        onChange={(next) => patch({ messageI18n: next ?? undefined })}
      />

      <div className="ad-field__label" style={{ marginTop: 18 }}>
        {t('주제별 문구 (선택)')}
      </div>
      <p className="ad-fine" style={{ margin: '0 0 10px' }}>
        애정운·금전운처럼 주제를 정해 뽑을 때 따로 보여줄 문장이에요. 비우면 위 문구가 나가요.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {SPECIAL_ASPECTS.map((a) => (
          <div key={a}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ad-ink-2)', marginBottom: 6 }}>
              {t(ASPECT_LABEL[a])}
            </div>
            <textarea
              className="ad-textarea"
              value={draft.aspects?.[a] ?? ''}
              placeholder={message || def.message}
              onChange={(e) => setAspect(a, e.target.value)}
            />
            <I18nField
              base={draft.aspects?.[a] ?? ''}
              value={draft.aspectsI18n?.[a]}
              rows={3}
              onChange={(next) => setAspectAlt(a, next)}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
