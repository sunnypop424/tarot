import { useCallback, useEffect, useRef, useState } from 'react'

import { repo } from '@/lib/repo'
import type { PassConfig } from '@/lib/repo'
import { drawQr } from '@/lib/qr'
import { luckydrawDisplay } from '@/data/luckydraw'
import { useSlot } from '@/slot/SlotProvider'
import { toast } from '../AdminFeedback'
import { useT } from '@/i18n'

/**
 * 구매자 전용 페이지 — **내용만** 고친다 (`0048_luckydraw_pass.sql`).
 *
 * 켜고 끄는 스위치는 여기 없다. 유료 추가 옵션이라 최고관리자가 슬롯 편집기에서 켜고,
 * 켜진 슬롯에서만 이 메뉴가 생긴다(꺼진 슬롯에서 주소로 들어오면 안내만 한다).
 *
 * 저장하기를 눌러야 반영된다 — 행사 중에 반쯤 고친 주소가 구매자에게 나가면 안 된다.
 */
const EMPTY: PassConfig = { title: '', message: '', linkUrl: '', linkLabel: '', qrText: '', qrCaption: '' }

function validUrl(raw: string): boolean {
  if (!raw.trim()) return true
  try {
    const u = new URL(raw.trim())
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

export function Pass() {
  const t = useT()
  const slot = useSlot()
  const slug = slot.slug
  const enabled = luckydrawDisplay(slot).secretPass

  const [saved, setSaved] = useState<PassConfig | null>(null)
  const [draft, setDraft] = useState<PassConfig>(EMPTY)
  const [stats, setStats] = useState<{ issued: number; opened: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const load = useCallback(async () => {
    const [c, s] = await Promise.all([repo.luckydraw.getPassConfig(slug), repo.luckydraw.passStats(slug)])
    setSaved(c)
    setDraft(c)
    setStats(s)
  }, [slug])

  useEffect(() => {
    if (enabled) void load()
  }, [enabled, load])

  useEffect(() => {
    if (canvasRef.current && draft.linkUrl.trim() && validUrl(draft.linkUrl)) drawQr(canvasRef.current, draft.linkUrl.trim(), 4)
  }, [draft.linkUrl])

  if (!enabled) {
    return (
      <>
        <header className="ad-head">
          <div className="ad-head__row">
            <h1 className="ad-head__title">{t('구매자 전용 페이지')}</h1>
          </div>
        </header>
        <div className="ad-banner ad-banner--mute ad-banner--pad">
          <div className="ad-banner__body">{t('이 슬롯에서는 쓰지 않는 기능이에요.')}</div>
        </div>
      </>
    )
  }

  if (!saved) return null

  const dirty = (Object.keys(EMPTY) as (keyof PassConfig)[]).some((k) => draft[k] !== saved[k])
  const urlOk = validUrl(draft.linkUrl)
  const empty = !saved.linkUrl.trim()
  const set = (k: keyof PassConfig) => (e: { target: { value: string } }) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }))

  async function save() {
    if (!urlOk) return
    setBusy(true)
    try {
      await repo.luckydraw.savePassConfig(slug, draft)
      await load()
      toast(t('저장했어요'))
    } catch (e) {
      toast(e instanceof Error ? e.message : t('저장하지 못했어요'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <header className="ad-head">
        <div className="ad-head__row">
          <h1 className="ad-head__title">{t('구매자 전용 페이지')}</h1>
          {stats && (
            <span className="ad-head__count tnum" data-pass-stats>
              {t('발급 {a} · 열림 {b}', { a: stats.issued, b: stats.opened })}
            </span>
          )}
        </div>
        <p className="ad-head__desc">
          {t(
            '추첨이 끝나면 전체 결과 화면에 일회용 QR이 떠요. 구매자가 자기 휴대폰으로 찍으면 아래 주소로 가는 페이지가 열려요. 처음 찍은 휴대폰에서만 열려요.'
          )}
        </p>
      </header>

      <div className="ad-stack">
        {empty && (
          <div className="ad-banner ad-banner--warn ad-banner--pad">
            <div className="ad-banner__title">{t('아직 QR이 뜨지 않아요')}</div>
            <div className="ad-banner__body">{t('주소를 적고 저장하면 결과 화면에 QR이 떠요.')}</div>
          </div>
        )}

        {/*
          * **주최자는 주소만 적는다.** 페이지 문구·QR 은 우리가 만든다 — QR 은 이 주소로 화면이
          * 그린다(이미지를 받지 않는다). 나머지 칸(제목·안내 문구)은 최고관리자가 DB 에 넣는다.
          */}
        <div className="ad-card ad-card--form">
          <div className="ad-card__title">{t('연결할 주소')}</div>
          <label style={{ display: 'block' }}>
            <span className="ad-field__label">{t('링크 주소')}</span>
            <input
              className="ad-input"
              value={draft.linkUrl}
              onChange={set('linkUrl')}
              placeholder="https://"
              inputMode="url"
              data-pass-field="linkUrl"
            />
            {!urlOk ? (
              <p className="ad-field__hint ad-field__hint--bad">{t('https:// 로 시작하는 주소를 적어 주세요.')}</p>
            ) : (
              <p className="ad-field__hint">
                {t('구매자 페이지에 이 주소로 가는 버튼과 QR이 함께 떠요. QR은 자동으로 만들어져요.')}
              </p>
            )}
          </label>
          {draft.linkUrl.trim() && urlOk && (
            <canvas
              ref={canvasRef}
              data-pass-preview
              style={{ marginTop: 14, width: 140, height: 140, imageRendering: 'pixelated', border: '1px solid var(--ad-line)', borderRadius: 6 }}
            />
          )}
        </div>
      </div>

      <div className="ad-savebar" data-dirty={dirty || undefined}>
        <span className="ad-savebar__note">
          {busy ? t('저장하는 중이에요') : dirty ? t('아직 저장하지 않은 변경이 있어요') : t('바꾼 내용이 없어요')}
        </span>
        <div className="ad-btnrow">
          <button
            type="button"
            className="ad-btn ad-btn--line ad-btn--xl"
            disabled={!dirty || busy}
            onClick={() => setDraft(saved)}
          >
            {t('되돌리기')}
          </button>
          <button
            type="button"
            className="ad-btn ad-btn--primary ad-btn--xl"
            disabled={!dirty || busy || !urlOk}
            onClick={() => void save()}
            data-pass-save
          >
            {t('저장하기')}
          </button>
        </div>
      </div>
    </>
  )
}
