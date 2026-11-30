import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { hasSplash, tarotDisplay } from '@/data/tarot'
import { cssUrl, useImageAsset } from '@/lib/image'
import { usePreview, useSlot } from '@/slot/SlotProvider'
import { useT } from '@/i18n'

/**
 * 스플래시 — 방문자가 들어오는 순간 잠깐 덮는 포스터 화면 (`slot.tarot.splash`).
 *
 * 고객이 원한 건 "들어가면 포스터가 나오고 내리면 질문" 이었다. 메인 화면을 포스터형으로
 * 뜯어고치는 대신 **들어오는 순간에만** 보여 준다 — 디자인은 그대로 두고 첫인상만 바꾼다.
 *
 *  - **한 세션에 한 번.** 탭을 오가거나 결과에서 돌아올 때마다 뜨면 방해다(`sessionStorage`).
 *  - **이미지가 다 뜬 뒤부터 센다.** 반쯤 그려진 포스터가 1.5초 보이다 사라지면 안 본 것과 같다.
 *    이미지를 기다리는 동안은 배경색으로 덮어 둔다 — 그 사이 앱이 뒤에서 뜬다(로딩을 가린다).
 *    너무 오래 걸리면(`MAX_WAIT`) 기다리지 않고 걷는다. 못 받으면 바로 걷는다.
 *  - **누르면 바로 걷힌다.** 두 번째 온 사람에게 기다림을 강요하지 않는다.
 *  - 이미지는 `background-image` 로 그린다 (CLAUDE.md — 길게 눌러 저장되면 안 된다).
 *  - **세 겹이다:** 바탕색(비면 슬롯 캔버스색) → 바탕 이미지(늘 cover) → 가운데 이미지
 *    (contain·크기 % 또는 cover). 포스터만 올려도, 바탕 그림 + 로고 조합으로도 쓴다.
 *  - **늘 화면 전체 · 늘 맨 위.** `document.body` 로 포털을 띄운다 — 앱 셸 안에 두면 조상이
 *    `transform`·`filter`·`isolation` 을 얻는 순간 `fixed` 가 그 상자에 갇히고 z-index 도 그 안에서만
 *    겨룬다(소원나무 등불이 실제로 그렇게 고르개를 덮었다 — `Wish.module.css`).
 *  - **편집기 미리보기에선 안 뜬다** — 색 하나 바꿀 때마다 덮이면 못 쓴다. 미리보기 화면
 *    「스플래시」 를 고르면 그때만 고정으로 뜬다.
 */
const MAX_WAIT = 2500
const FADE_MS = 400
const seenKey = (slug: string) => `tarot-pocket:splash-seen:${slug}`

export function Splash() {
  const slot = useSlot()
  const preview = usePreview()
  const t = useT()
  const cfg = tarotDisplay(slot).splash
  const pinned = preview?.state === 'splash'

  const [phase, setPhase] = useState<'show' | 'fade' | 'gone'>(() => {
    if (!hasSplash(cfg)) return 'gone'
    if (preview) return pinned ? 'show' : 'gone'
    try {
      return sessionStorage.getItem(seenKey(slot.slug)) ? 'gone' : 'show'
    } catch {
      return 'show'
    }
  })
  const on = hasSplash(cfg)
  const fg = useImageAsset(phase === 'gone' ? null : cfg.image).status
  const bg = useImageAsset(phase === 'gone' ? null : cfg.bgImage).status
  // 올린 것 중 하나라도 아직 오는 중이면 기다린다 · 전부 못 받았으면 실패 · 아니면 뜬 것
  const wanted = [cfg.image && fg, cfg.bgImage && bg].filter(Boolean)
  const status = wanted.includes('loading') ? 'loading' : wanted.every((s) => s === 'failed') ? 'failed' : 'ok'

  // 미리보기에서 화면을 바꾸면 따라간다
  useEffect(() => {
    if (preview) setPhase(pinned && on ? 'show' : 'gone')
  }, [preview, pinned, on])

  // 한 번 띄웠다고 적어 둔다 — 같은 세션에선 다시 안 뜬다
  useEffect(() => {
    if (preview || phase === 'gone') return
    try {
      sessionStorage.setItem(seenKey(slot.slug), '1')
    } catch {
      /* 못 적으면 다음에 또 뜰 뿐이다 */
    }
  }, [preview, phase, slot.slug])

  // 시간 — 이미지가 뜬 뒤 duration, 못 받으면 즉시, 너무 늦으면 MAX_WAIT
  useEffect(() => {
    if (pinned || phase !== 'show') return
    if (status === 'failed') return setPhase('fade')
    const ms = status === 'ok' ? cfg.duration * 1000 : MAX_WAIT
    const id = window.setTimeout(() => setPhase('fade'), ms)
    return () => window.clearTimeout(id)
  }, [pinned, phase, status, cfg.duration])

  useEffect(() => {
    if (phase !== 'fade') return
    const id = window.setTimeout(() => setPhase('gone'), FADE_MS)
    return () => window.clearTimeout(id)
  }, [phase])

  if (phase === 'gone' || !on) return null

  const cover = cfg.fit === 'cover'
  const layer = { position: 'absolute', inset: 0, backgroundRepeat: 'no-repeat', backgroundPosition: 'center', transition: 'opacity 250ms ease' } as const
  return createPortal(
    <div
      data-splash
      role="presentation"
      onClick={() => !pinned && setPhase('fade')}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        zIndex: 2147483000,
        background: cfg.bgColor || 'var(--color-canvas)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        overscrollBehavior: 'contain',
        touchAction: 'none',
        opacity: phase === 'fade' ? 0 : 1,
        transition: `opacity ${FADE_MS}ms ease`,
        cursor: pinned ? 'default' : 'pointer',
      }}
    >
      {cfg.bgImage && (
        <div
          data-splash-bg
          aria-hidden="true"
          style={{
            ...layer,
            backgroundImage: bg === 'ok' ? cssUrl(cfg.bgImage) : undefined,
            backgroundSize: 'cover',
            opacity: bg === 'ok' ? 1 : 0,
          }}
        />
      )}
      {cfg.image && (
        <div
          data-splash-image
          role="img"
          aria-label={t('{name} 포스터', { name: slot.name })}
          style={{
            position: 'relative',
            width: cover ? '100%' : `${cfg.size}%`,
            height: cover ? '100%' : `${cfg.size}%`,
            backgroundImage: fg === 'ok' ? cssUrl(cfg.image) : undefined,
            backgroundSize: cover ? 'cover' : 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            opacity: fg === 'ok' ? 1 : 0,
            transition: 'opacity 250ms ease',
          }}
        />
      )}
    </div>,
    document.body
  )
}
