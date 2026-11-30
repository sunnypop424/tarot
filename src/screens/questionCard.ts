import { loadForCanvas, mint, type ResultImage } from '@/lib/compose'
import { CARD_RATIO } from '@/lib/card'

/**
 * 질문 타로 결과 **저장 이미지** — 머리글 · 질문 · 카드 · 답 · 꼬리글 (`useQuestionImage`).
 *
 * 주제별 운세 저장(`resultCard.ts`)과 따로 둔다. 그쪽은 "행사명 + 카테고리 + 카드 여러 장 + 날짜" 라
 * 카드가 주인공인데, 질문 타로는 **질문과 답이 주인공**이고 방문자가 SNS 에 올리는 한 장이라
 * 행사 쪽이 머리·꼬리에 문구(해시태그·주최 표기)를 넣고 싶어 한다 (dino-tarot 시안, 11/30):
 *
 *     디노팬이라면...운수대통?      ← 머리글 (슬롯 설정, 여러 줄, 없으면 로고 → 행사명)
 *     #오늘의딘세
 *     질문 (굵게, 두 줄까지)
 *     [카드]
 *     답 (판 안에)
 *     #찬란한_디노의_여정           ← 꼬리글 (슬롯 설정, 여러 줄)
 *     present by.love for dino
 *
 * **겉모습은 화면을 따른다** — 바탕색 + 배경 무늬, 동화책 테두리(`look`)면 잉크 선 + 띠 판,
 * 꾸미기 스티커를 네 귀퉁이에. 저장한 그림만 딴 앱처럼 보이면 안 된다.
 *
 * `resultCard` 와 같은 규칙: 1080 고정(DPR 안 따름), 원격 그림은 전부 `loadForCanvas`,
 * 결과는 `mint()` 로만 나온다(`ResultImage` — `SavableImage` 예외 규칙, CLAUDE.md).
 */

const W = 1080
const PAD = 84

export interface QuestionCardInput {
  /** 머리글 — 줄바꿈(\n) 그대로. 비면 로고, 로고도 없으면 행사명 */
  header: string
  footer: string
  eventTitle: string
  logo?: string
  question: string
  card: { image?: string; name: string; reversed: boolean }
  reversedLabel: string
  body: string
  look: 'plain' | 'storybook'
  pattern?: string
  stickers: string[]
  colors: {
    bg: string
    surface: string
    head: string
    sub: string
    /** 판 띠 · 테두리 */
    line: string
    accent: string
    /** 머리글 그림자 — 동화책 머리글이 로고 글씨처럼 분홍 그림자를 단다 */
    pop: string
  }
  fontFamily: string
}

/** 글자 단위로 줄을 나눈다 (resultCard 와 같은 이유 — 한국어는 띄어쓰기가 드물다) */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const ch of para) {
      const next = line + ch
      if (ctx.measureText(next).width > maxWidth && line !== '') {
        lines.push(line)
        line = ch
      } else line = next
    }
    lines.push(line)
  }
  if (lines.length <= maxLines) return lines
  const cut = lines.slice(0, maxLines)
  cut[maxLines - 1] = cut[maxLines - 1].slice(0, -1) + '…'
  return cut
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** 동화책 판 — 화면 `look.css` 와 같은 세 겹: 떨어진 그림자 · 잉크 선 · 안쪽 띠 */
function storybookPanel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, c: QuestionCardInput['colors'], fill: string) {
  const ink = c.head
  ctx.save()
  ctx.fillStyle = ink
  ctx.globalAlpha = 0.82
  roundRect(ctx, x, y + 7, w, h, r)
  ctx.fill()
  ctx.restore()
  ctx.fillStyle = fill
  roundRect(ctx, x, y, w, h, r)
  ctx.fill()
  ctx.save()
  roundRect(ctx, x, y, w, h, r)
  ctx.clip()
  ctx.strokeStyle = c.line
  ctx.lineWidth = 14
  roundRect(ctx, x + 2, y + 2, w - 4, h - 4, r)
  ctx.stroke()
  ctx.restore()
  ctx.strokeStyle = ink
  ctx.globalAlpha = 0.82
  ctx.lineWidth = 4
  roundRect(ctx, x, y, w, h, r)
  ctx.stroke()
  ctx.globalAlpha = 1
}

export async function drawQuestionCard(input: QuestionCardInput): Promise<ResultImage> {
  const { colors: c, fontFamily: ff } = input
  const storybook = input.look === 'storybook'
  const load = (src?: string) => (src ? loadForCanvas(src).catch(() => null) : Promise.resolve(null))
  const [cardImg, logo, pattern, ...stickers] = await Promise.all([
    load(input.card.image),
    input.header.trim() ? Promise.resolve(null) : load(input.logo),
    load(input.pattern),
    ...input.stickers.slice(0, 4).map((s) => load(s)),
  ])

  // ── 자리 재기 ────────────────────────────────────
  const probe = document.createElement('canvas').getContext('2d')!
  const inner = W - PAD * 2

  const headSize = 62
  probe.font = `800 ${headSize}px ${ff}`
  const headLines = input.header.trim() ? wrap(probe, input.header.trim(), inner - 120, 3) : []
  // 동화책 머리글은 테두리·그림자가 붙어 위아래로 커진다 — 줄 사이를 더 둔다
  const headLineH = Math.round(headSize * (storybook ? 1.42 : 1.22))
  const logoH = logo ? 190 : 0
  const titleH = headLines.length ? headLines.length * headLineH : logo ? logoH : 64

  const qSize = 46
  probe.font = `700 ${qSize}px ${ff}`
  const qLines = wrap(probe, input.question, inner, 2)
  const qLineH = Math.round(qSize * 1.34)

  const cardW = 440
  const cardH = Math.round(cardW / CARD_RATIO)

  const panelPad = storybook ? 56 : 0
  const bodySize = 34
  probe.font = `400 ${bodySize}px ${ff}`
  const bodyLines = input.body ? wrap(probe, input.body, inner - panelPad * 2, 24) : []
  const bodyLineH = Math.round(bodySize * 1.7)
  const panelH = bodyLines.length * bodyLineH + panelPad * 2 - (storybook ? 8 : 0)

  const footSize = 28
  const footLines = input.footer.trim() ? input.footer.trim().split('\n').slice(0, 3) : []
  const footLineH = Math.round(footSize * 1.5)

  const T = 120 // 위 여백 — 스티커 자리
  const yTitle = T
  const yQ = yTitle + titleH + 76
  const yCard = yQ + qLines.length * qLineH + 52
  const yName = yCard + cardH + (input.card.reversed ? 64 : 0)
  const yPanel = yName + 64
  const yFoot = yPanel + panelH + 96
  const H = yFoot + footLines.length * footLineH + 120

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('캔버스를 쓸 수 없어요')

  // ── 바탕 + 무늬 ──────────────────────────────────
  ctx.fillStyle = c.bg
  ctx.fillRect(0, 0, W, H)
  if (pattern) {
    // 화면과 같은 밀도 — 화면 320px 타일이 폰 폭(≈390) 기준이라 1080 폭에선 2.2배쯤
    const tile = 700
    for (let ty = 0; ty < H; ty += tile) for (let tx = 0; tx < W; tx += tile) ctx.drawImage(pattern, tx, ty, tile, tile)
  }

  // ── 스티커 — 포스터처럼 네 귀퉁이 ───────────────
  const S = 150
  const spots: [number, number, number][] = [
    [40, 40, -0.17],
    [W - 40 - S, 40, 0.17],
    [40, H - 40 - S, 0.14],
    [W - 40 - S, H - 40 - S, -0.14],
  ]
  stickers.forEach((img, i) => {
    if (!img) return
    const [x, y, rot] = spots[i]
    const h = Math.round((img.naturalHeight / img.naturalWidth) * S)
    ctx.save()
    ctx.translate(x + S / 2, y + S / 2)
    ctx.rotate(rot)
    ctx.drawImage(img, -S / 2, -h / 2, S, h)
    ctx.restore()
  })

  // ── 머리글 ───────────────────────────────────────
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  if (headLines.length) {
    ctx.font = `800 ${headSize}px ${ff}`
    if (storybook) {
      /**
       * 로고 글씨처럼 — 잉크 테두리 + 아래로 떨어진 분홍 그림자 + 줄마다 크림/노랑 번갈아 채움.
       * 「Chani's TAROT」 가 크림 한 줄 · 노랑 한 줄이라 머리글도 같은 박자로 맞췄다.
       * 색은 테마에서 온다 — 크림 = 판(surface), 노랑 = 띠(border), 그림자 = pop.
       * 그림자는 잉크로 두르지 않는다 — 두르면 글자가 입체로 무거워진다(시안 비교, 11/30).
       */
      ctx.lineJoin = 'round'
      ctx.miterLimit = 2
      headLines.forEach((line, i) => {
        const y = yTitle + i * headLineH
        ctx.strokeStyle = c.pop
        ctx.lineWidth = 9
        ctx.strokeText(line, W / 2 + 3, y + 8)
        ctx.strokeStyle = c.head
        ctx.lineWidth = 7
        ctx.strokeText(line, W / 2, y)
        ctx.fillStyle = i % 2 === 0 ? c.surface : c.line
        ctx.fillText(line, W / 2, y)
      })
    } else {
      ctx.fillStyle = c.head
      headLines.forEach((line, i) => ctx.fillText(line, W / 2, yTitle + i * headLineH))
    }
  } else if (logo) {
    const w = Math.min(inner - 200, Math.round((logo.naturalWidth / logo.naturalHeight) * logoH))
    const h = Math.round((logo.naturalHeight / logo.naturalWidth) * w)
    ctx.drawImage(logo, (W - w) / 2, yTitle + (logoH - h) / 2, w, h)
  } else {
    ctx.fillStyle = c.head
    ctx.font = `800 52px ${ff}`
    ctx.fillText(input.eventTitle, W / 2, yTitle)
  }

  // ── 질문 ─────────────────────────────────────────
  ctx.fillStyle = c.head
  ctx.font = `700 ${qSize}px ${ff}`
  qLines.forEach((line, i) => ctx.fillText(line, W / 2, yQ + i * qLineH))

  // ── 카드 ─────────────────────────────────────────
  const cx = (W - cardW) / 2
  const r = Math.round(cardW * 0.055)
  if (storybook) {
    ctx.save()
    ctx.fillStyle = c.head
    ctx.globalAlpha = 0.82
    roundRect(ctx, cx, yCard + 8, cardW, cardH, r)
    ctx.fill()
    ctx.restore()
  }
  ctx.save()
  roundRect(ctx, cx, yCard, cardW, cardH, r)
  ctx.clip()
  if (cardImg) {
    // 역방향은 화면(`CardFace`)처럼 180° 돌린다
    if (input.card.reversed) {
      ctx.translate(cx + cardW / 2, yCard + cardH / 2)
      ctx.rotate(Math.PI)
      ctx.drawImage(cardImg, -cardW / 2, -cardH / 2, cardW, cardH)
    } else ctx.drawImage(cardImg, cx, yCard, cardW, cardH)
  } else {
    ctx.fillStyle = c.surface
    ctx.fillRect(cx, yCard, cardW, cardH)
    ctx.fillStyle = c.accent
    ctx.font = `700 52px ${ff}`
    ctx.textBaseline = 'middle'
    ctx.fillText(input.card.name, W / 2, yCard + cardH / 2)
    ctx.textBaseline = 'top'
  }
  ctx.restore()
  ctx.strokeStyle = storybook ? c.head : c.line
  ctx.lineWidth = storybook ? 4 : 2
  roundRect(ctx, cx, yCard, cardW, cardH, r)
  ctx.stroke()
  if (input.card.reversed) {
    ctx.fillStyle = c.sub
    ctx.font = `400 30px ${ff}`
    ctx.fillText(input.reversedLabel, W / 2, yCard + cardH + 20)
  }

  // ── 답 ───────────────────────────────────────────
  if (bodyLines.length) {
    if (storybook) storybookPanel(ctx, PAD, yPanel, inner, panelH, 36, c, c.surface)
    // 가운데 정렬 — 머리글·질문·꼬리글과 한 축에 선다 (고객 시안, 11/30)
    ctx.fillStyle = c.head
    ctx.font = `400 ${bodySize}px ${ff}`
    bodyLines.forEach((line, i) => ctx.fillText(line, W / 2, yPanel + panelPad - 4 + i * bodyLineH))
  }

  // ── 꼬리글 ───────────────────────────────────────
  ctx.fillStyle = c.sub
  ctx.font = `500 ${footSize}px ${ff}`
  footLines.forEach((line, i) => ctx.fillText(line, W / 2, yFoot + i * footLineH))

  return mint(canvas)
}
