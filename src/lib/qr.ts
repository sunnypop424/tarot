import qrcode from 'qrcode-generator'

/** 조용한 여백 — QR 규격이 4모듈을 요구한다. 줄이면 인식률이 떨어진다 */
const QUIET = 4

/**
 * 캔버스에 QR 을 그린다 — 럭드 구매자 패스가 쓴다 (태블릿 결과 화면 · 구매자 폰).
 *
 * **`<img>` 를 안 거친다.** 캔버스에 직접 그려 띄우거나(태블릿), `compose.mint` 로 결과물을
 * 만들어 `SavableImage` 에 태운다(구매자 폰 — 저장되는 게 목적이다).
 *
 * 색이 흑백 고정인 이유: 슬롯 테마색으로 그리면 대비가 모자란 슬롯에서 카메라가 못 읽는다.
 * 흰 바탕을 직접 칠하는 것도 같다 — 투명이면 어두운 박스 위에서 아무것도 안 보인다.
 * (admin/Qr.tsx 와 같은 판단)
 */
export function drawQr(canvas: HTMLCanvasElement, text: string, px: number): void {
  // 타입 0 = 내용 길이에 맞는 최소 버전 · M = 15% 훼손까지 복구
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  const count = qr.getModuleCount()
  const size = (count + QUIET * 2) * px
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = '#000000'
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) ctx.fillRect((c + QUIET) * px, (r + QUIET) * px, px, px)
    }
  }
}

/** 패스 주소 — 태블릿이 그리고, 구매자 폰이 연다 */
export function passUrl(slug: string, token: string): string {
  return `${window.location.origin}/${slug}/pass/${token}`
}
