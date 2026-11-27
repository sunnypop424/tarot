import { useEffect, useRef, useState } from 'react'

import { repo } from '@/lib/repo'
import { drawQr, passUrl } from '@/lib/qr'
import { useT } from '@/i18n'
import styles from './Luckydraw.module.css'

/**
 * 전체 결과 화면의 **구매자 전용 QR** — 추첨 1건에 한 장 (`0048_luckydraw_pass.sql`).
 *
 * 부스 태블릿에 뜨고, 구매자가 **자기 폰으로** 찍는다. 찍은 폰에서 비밀 페이지가 열리고
 * 그 폰에 묶인다 — 다른 기기로 넘긴 주소는 안 열린다.
 *
 * 최고관리자가 편집기에서 `secretPass` 를 켠 슬롯에서만 그려진다(부르는 쪽이 가른다).
 * 발급이 null(내용을 아직 안 적음)이거나 실패하면 **아무것도 안 그린다** — 추첨 결과는
 * 이미 나왔고, 옵션 하나 때문에 핸드오프 화면이 에러로 덮이면 안 된다.
 *
 * `preview`(편집기 미리보기)에선 서버를 안 부르고 견본 주소로 그린다.
 */
export function PassQr({
  slug,
  batchId,
  preview = false,
}: {
  slug: string
  batchId: string
  preview?: boolean
}) {
  const t = useT()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [token, setToken] = useState<string | null>(preview ? 'preview' : null)

  useEffect(() => {
    if (preview) return
    let alive = true
    repo.luckydraw
      .issuePass(slug, batchId)
      .then((tok) => alive && setToken(tok))
      .catch(() => alive && setToken(null))
    return () => {
      alive = false
    }
  }, [slug, batchId, preview])

  useEffect(() => {
    if (!token || !canvasRef.current) return
    drawQr(canvasRef.current, passUrl(slug, token), 6)
  }, [slug, token])

  if (!token) return null

  return (
    <div className={styles.passCard} data-pass-qr={token}>
      <canvas ref={canvasRef} className={styles.passCanvas} aria-label={t('구매자 전용 QR')} />
      <div className={styles.passText}>
        <p className={styles.passTitle}>{t('구매자 전용 선물이 있어요')}</p>
        <p className={styles.passDesc}>
          {t('본인 휴대폰 카메라로 QR을 찍어 주세요. 처음 찍은 휴대폰에서만 열려요.')}
        </p>
      </div>
    </div>
  )
}
