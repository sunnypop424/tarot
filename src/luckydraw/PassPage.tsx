import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Download, ExternalLink, Gift, Lock, Send } from 'lucide-react'

import { repo } from '@/lib/repo'
import type { PassOpenResult } from '@/lib/repo'
import { drawQr } from '@/lib/qr'
import { mint, releaseResult, saveResult, type ResultImage } from '@/lib/compose'
import { SavableImage } from '@/components/SavableImage'
import { LangBar } from '@/components/LangBar'
import { getSlotService } from '@/data/services'
import { fontStack, loadWebfont, luckydrawDisplay } from '@/data/luckydraw'
import { useSlot, useSlotState } from '@/slot/SlotProvider'
import { NotFound } from '@/screens/NotFound'
import { useT } from '@/i18n'
import styles from './Pass.module.css'

/**
 * 구매자 전용 비밀 페이지 — `/{slug}/pass/{token}` (`0048_luckydraw_pass.sql`).
 *
 * 부스 태블릿의 전체 결과 화면에 뜬 일회용 QR 을 **구매자가 자기 폰으로** 찍으면 여기로 온다.
 * 처음 연 폰에 묶인다 — 같은 폰은 새로고침해도 다시 열리고, 남의 폰은 막힌다.
 *
 * **`SlotLayout` 밖이다** (App.tsx) — 행사 종료 판정을 안 받는다. 행사가 끝난 뒤에도 받은
 * 선물은 열려야 한다. 슬롯이 지워지면(+15일) 패스도 같이 지워진다.
 */
export default function PassPage() {
  /**
   * `SlotLayout` 밖이라 로딩·없는 슬롯을 **여기서** 가른다 — `useSlot()` 은 준비된 뒤에만 쓴다.
   * 기다리는 동안 NotFound 를 띄우면 QR 을 찍은 사람이 "없는 주소" 를 먼저 보게 된다.
   */
  const state = useSlotState()
  if (state.status === 'loading') return <div className="app" aria-busy="true" />
  if (state.status === 'missing') return <NotFound />
  const slot = state.slot
  if (getSlotService(slot) !== 'luckydraw' || !luckydrawDisplay(slot).secretPass) return <NotFound />
  return <PassView />
}

/** 링크는 http(s) 만 — `javascript:` 같은 주소가 버튼에 실리면 그건 링크가 아니라 스크립트다 */
function safeUrl(raw: string): string | null {
  try {
    const u = new URL(raw)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
  } catch {
    return null
  }
}

function PassView() {
  const t = useT()
  const slot = useSlot()
  const { token = '' } = useParams()
  const display = luckydrawDisplay(slot)
  const [res, setRes] = useState<PassOpenResult | null>(null)
  const [failed, setFailed] = useState(false)
  const [qrImage, setQrImage] = useState<ResultImage | null>(null)
  const [note, setNote] = useState<string | null>(null)

  useEffect(() => {
    loadWebfont(display.fontFamily)
  }, [display.fontFamily])

  useEffect(() => {
    let alive = true
    repo.luckydraw
      .openPass(slot.slug, token)
      .then((r) => alive && setRes(r))
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [slot.slug, token])

  /** QR 은 결과물로 발행한다 — 저장되는 게 목적이라 `SavableImage` 로 그린다 */
  // QR 은 우리가 만든다 — **언제나 링크 주소로** 그린다. 주최자는 주소만 적고, 주소를 바꾸면 QR 도 따라 바뀐다.
  // (DB 의 qr_text 칸은 쓰지 않는다 — 따로 두면 주소만 바꾸고 QR 은 옛 주소로 남는 일이 생긴다)
  const qrText = res?.ok ? safeUrl(res.linkUrl) ?? '' : ''
  useEffect(() => {
    if (!qrText) return
    let made: ResultImage | null = null
    let alive = true
    const canvas = document.createElement('canvas')
    drawQr(canvas, qrText, 10)
    void mint(canvas).then((img) => {
      if (alive) {
        made = img
        setQrImage(img)
      } else releaseResult(img)
    })
    return () => {
      alive = false
      if (made) releaseResult(made)
    }
  }, [qrText])

  const style = { '--pass-font': fontStack(display.fontFamily) } as React.CSSProperties

  if (!res && !failed) return <div className="app" aria-busy="true" />

  if (failed || !res || !res.ok) {
    const used = res && !res.ok && res.reason === 'used'
    return (
      <div className={`app ${styles.app}`} style={style}>
        <LangBar />
        <main className={styles.stage}>
          <section className={`surface ${styles.card}`} data-pass-state={used ? 'used' : 'missing'}>
            <span className={styles.icon}>
              <Lock size={24} aria-hidden="true" />
            </span>
            <h1 className={styles.title}>
              {used ? t('이미 다른 휴대폰에서 열린 QR이에요') : t('열 수 없는 주소예요')}
            </h1>
            <p className={styles.message}>
              {used
                ? t('구매자 전용 페이지는 처음 QR을 찍은 휴대폰에서만 열려요. 그 휴대폰으로 다시 열어 주세요.')
                : t('주소가 정확한지 확인해 주세요. 문제가 계속되면 현장 스태프에게 말씀해 주세요.')}
            </p>
          </section>
        </main>
      </div>
    )
  }

  const link = safeUrl(res.linkUrl)

  async function share() {
    if (!res?.ok) return
    const target = link ?? window.location.href
    const title = res.title || slot.name
    try {
      if (navigator.share) {
        await navigator.share({ title, text: title, url: target })
        return
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(target)
      setNote(t('링크를 복사했어요. 카톡 나와의 채팅에 붙여 넣어 두세요.'))
    } catch {
      setNote(target)
    }
  }

  return (
    <div className={`app ${styles.app}`} style={style}>
      <LangBar />
      <main className={styles.stage}>
        <section className={`surface ${styles.card}`} data-pass-state="open">
          <span className={styles.icon}>
            <Gift size={24} aria-hidden="true" />
          </span>
          <p className={styles.eyebrow}>{t('구매자 전용')}</p>
          <h1 className={styles.title} data-pass-title>
            {res.title || t('구매자 전용 페이지')}
          </h1>
          {res.message && <p className={styles.message}>{res.message}</p>}

          {link && (
            <a
              className={`btn btn--primary btn--block ${styles.linkBtn}`}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              data-pass-link
            >
              {res.linkLabel || t('바로 가기')}
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          )}

          {qrImage && (
            <figure className={styles.qr} data-pass-qr>
              <SavableImage image={qrImage} alt={res.qrCaption || t('QR 코드')} className={styles.qrImg} />
              {res.qrCaption && <figcaption className={styles.caption}>{res.qrCaption}</figcaption>}
              <button
                type="button"
                className="btn btn--slight"
                onClick={() => void saveResult(qrImage, `${slot.slug}-qr.png`)}
              >
                <Download size={16} aria-hidden="true" /> {t('QR 저장')}
              </button>
            </figure>
          )}

          <button type="button" className={`btn btn--slight btn--block ${styles.share}`} onClick={share}>
            <Send size={16} aria-hidden="true" /> {t('카톡으로 링크 보내두기')}
          </button>
          {note && (
            <p className={styles.note} role="status">
              {note}
            </p>
          )}

          <p className={styles.fine}>
            {t('이 페이지는 처음 연 이 휴대폰에서만 다시 열 수 있어요.')}
          </p>
        </section>
      </main>
    </div>
  )
}
