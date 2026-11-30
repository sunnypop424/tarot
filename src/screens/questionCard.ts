import { loadForCanvas, mint, type ResultImage } from '@/lib/compose'
import { CARD_RATIO } from '@/lib/card'

/**
 * 질문 타로 결과 **저장 이미지** — 머리글 · 질문 · 카드 · 답 · 꼬리글 (`useQuestionImage`).
 *
 * 주제별 운세 저장(`resultCard.ts`)과 따로 둔다. 그쪽은 "행사명 + 카테고리 + 카드 여러 장 + 날짜" 라
 * 카드가 주인공인데, 질문 타로는 **질문과 답이 주인공**이고 방문자가 SNS 에 올리는 한 장이라
 * 행사 쪽이 머리·꼬리에 문구(해시태그·주최 표기)를 넣고 싶어 한다 (dino-tarot 시안, 11/30):
 *
 *     [로고]                        ← 있으면 맨 위
 *     디노팬이라면...운수대통!      ← 머리글 (슬롯 설정, 여러 줄 · `#` 줄은 해시태그 꼬리표)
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
    /** 질문 「Q」 배지 — 바탕은 accent, 글자는 그 위에서 읽히는 색 */
    onAccent: string
    /** 탁자(식탁보) — 화면 `[data-deck-table]` 과 같은 색 (primary) */
    table: string
    /** 휘장 — 화면 `StageValance` 와 같은 색 (wash) */
    pop2: string
  }
  fontFamily: string
  /** 머리글 글꼴 stack — 비면 본문 글꼴 (`saveImage.font`) */
  headFont?: string
}

/**
 * 줄을 나눈다 — **어절(띄어쓰기) 단위로.** 글자 단위로 자르면 「있 / 는」 처럼 낱말이 쪼개지는데,
 * 가운데 정렬에선 줄 끝이 들쭉날쭉해 그게 특히 난잡해 보였다(11/30). 한 어절이 한 줄보다 길 때만
 * 글자 단위로 쪼갠다 (resultCard 가 글자 단위인 이유 — 띄어쓰기 없는 긴 문장 — 도 이걸로 막힌다).
 */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = []
  const fits = (t: string) => ctx.measureText(t).width <= maxWidth
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word
      if (fits(next)) {
        line = next
        continue
      }
      if (line) lines.push(line)
      line = ''
      // 한 어절이 한 줄을 넘으면 글자 단위로
      for (const ch of word) {
        if (line && !fits(line + ch)) {
          lines.push(line)
          line = ''
        }
        line += ch
      }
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
    load(input.logo),
    load(input.pattern),
    ...input.stickers.slice(0, 4).map((s) => load(s)),
  ])

  // ── 자리 재기 ────────────────────────────────────
  const probe = document.createElement('canvas').getContext('2d')!
  const inner = W - PAD * 2

  /**
   * 머리글 글꼴 — 슬롯이 고른 제목용 웹폰트(`saveImage.font`). 부르는 쪽이 `document.fonts.load` 로
   * 미리 받아 둔다(캔버스는 글꼴을 기다려 주지 않는다 — 안 받았으면 본문 글꼴로 조용히 그린다).
   * 제목용 글꼴은 굵기가 하나뿐이라 400 으로 쓴다 — 800 을 주면 브라우저가 가짜 볼드로 뭉갠다.
   */
  const hf = input.headFont || ff
  const headWeight = input.headFont ? 400 : 800
  /**
   * 크기 위계 — 로고 > 머리글 > 해시태그. 셋이 비슷하게 크면 눈 둘 곳이 없어 난잡하다는 피드백(11/30).
   * 해시태그는 꼬리표라 작게 붙는다.
   */
  const headSize = 58
  const tagSize = 34
  probe.font = `${headWeight} ${headSize}px ${hf}`
  const headLines = input.header.trim() ? wrap(probe, input.header.trim(), inner - 120, 3) : []
  /** `#` 으로 시작하는 줄은 해시태그 — 동화책이면 꼬리표(알약) 모양으로 그린다 */
  const isTag = (line: string) => storybook && line.trim().startsWith('#')
  // 동화책 머리글은 테두리·그림자가 붙어 위아래로 커진다 — 줄 사이를 더 둔다
  const lineH = (line: string) => (isTag(line) ? 80 : Math.round(headSize * (storybook ? 1.4 : 1.22)))
  const headH = headLines.reduce((sum, l) => sum + lineH(l), 0)

  /** 로고 — 머리글이 있어도 맨 위에 선다. 머리글이 없으면 로고가 머리를 혼자 맡는다 */
  const logoH = logo ? (headLines.length ? 150 : 190) : 0
  const logoGap = logo && headLines.length ? 34 : 0
  const titleH = logoH + logoGap + headH || 64

  /**
   * 질문 — 동화책이면 「Q」 배지 달린 **말풍선**. 맨글자로 두면 머리글의 셋째 줄처럼 읽혀
   * 질문인지 모르겠다는 피드백(11/30). 꼬리가 아래 카드를 가리킨다 — 묻고, 카드가 답한다.
   */
  const qSize = storybook ? 40 : 46
  const bubblePad = storybook ? 40 : 0
  // 질문은 화면 말풍선과 같은 제목 글꼴 (look.css `[data-brand-title] .screen__lead`)
  const qFont = storybook && input.headFont ? `${headWeight} ${qSize}px ${hf}` : `700 ${qSize}px ${ff}`
  probe.font = qFont
  const qLines = wrap(probe, input.question, inner - 64 - bubblePad * 2, 2)
  const qLineH = Math.round(qSize * 1.4)
  const bubbleH = storybook ? qLines.length * qLineH + bubblePad * 2 : qLines.length * qLineH

  const cardW = 440
  const cardH = Math.round(cardW / CARD_RATIO)

  /**
   * 답 판 — 위아래 여백을 **같게** 둔다. 줄마다 `lineH` 칸을 주고 그 칸 **가운데**에 글자를 앉히면
   * (textBaseline middle) 첫 줄 위와 끝 줄 아래에 같은 반 칸이 남는다. 예전엔 칸 위에 붙여 그려서
   * 끝 줄 아래에만 행간이 한 번 더 붙어 아래가 넓었다.
   */
  const panelPad = storybook ? 44 : 0
  const bodySize = 34
  probe.font = `400 ${bodySize}px ${ff}`
  const bodyLines = input.body ? wrap(probe, input.body, inner - 112, 24) : []
  const bodyLineH = Math.round(bodySize * 1.7)
  const panelH = bodyLines.length * bodyLineH + panelPad * 2

  const footSize = 28
  const footLines = input.footer.trim() ? input.footer.trim().split('\n').slice(0, 3) : []
  const footLineH = Math.round(footSize * 1.5)
  // 꼬리글도 `#` 줄은 해시태그 꼬리표 — 머리글 꼬리표보다 작게 (고객 요청, 11/30)
  const footTagSize = 26
  const footTagH = 46
  const footH = (line: string) => (isTag(line) ? footTagH + 18 : footLineH)
  const footTotal = footLines.reduce((sum, l) => sum + footH(l), 0)

  const T = storybook ? 130 : 100 // 위 여백 — 스티커 자리 (+ 동화책이면 휘장)
  const yTitle = T
  const yQ = yTitle + titleH + (storybook ? 84 : 70) // 말풍선 위 Q 배지 자리까지
  const yCard = yQ + bubbleH + (storybook ? 72 : 52) // 말풍선 꼬리 자리까지
  // 동화책이면 카드가 탁자 위에 놓인다 — 탁자 아랫단만큼 내려 간다
  const tableBottom = storybook ? 24 : 0
  const yName = yCard + cardH + tableBottom + (input.card.reversed ? 64 : 0)
  const yPanel = yName + 64
  const yFoot = yPanel + panelH + 96
  const H = yFoot + footTotal + 120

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
    // 저장 이미지는 화면보다 글이 빽빽하다 — 무늬를 옅게 깔아 글 뒤가 시끄럽지 않게
    const tile = 700
    ctx.globalAlpha = 0.5
    for (let ty = 0; ty < H; ty += tile) for (let tx = 0; tx < W; tx += tile) ctx.drawImage(pattern, tx, ty, tile, tile)
    ctx.globalAlpha = 1
  }

  // ── 휘장 — 화면 맨 위 `StageValance` 와 같은 분홍 물결 + 술 ───────────
  if (storybook) {
    const sw = 80
    const band = 18
    ctx.lineWidth = 3
    ctx.strokeStyle = c.head
    ctx.lineJoin = 'round'
    for (let x = 0; x < W; x += sw) {
      ctx.beginPath()
      ctx.moveTo(x, band)
      ctx.quadraticCurveTo(x + sw / 2, band + 64, x + sw, band)
      ctx.closePath()
      ctx.fillStyle = c.pop2
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x + sw / 2, band + 34, 6, 0, Math.PI * 2)
      ctx.fillStyle = c.line
      ctx.fill()
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.lineWidth = 3
    }
    ctx.fillStyle = c.pop2
    ctx.fillRect(0, 0, W, band)
    ctx.beginPath()
    ctx.moveTo(0, band)
    ctx.lineTo(W, band)
    ctx.stroke()
  }

  const S = 130 // 스티커 한 변 — 로고 폭 상한에도 쓴다

  // ── 로고 ─────────────────────────────────────────
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (logo) {
    // 스티커(양옆 150)와 안 겹치게 폭 상한
    const w = Math.min(W - 2 * (40 + S + 20), Math.round((logo.naturalWidth / logo.naturalHeight) * logoH))
    const h = Math.round((logo.naturalHeight / logo.naturalWidth) * w)
    ctx.drawImage(logo, (W - w) / 2, yTitle + (logoH - h) / 2, w, h)
  }

  // ── 머리글 ───────────────────────────────────────
  let hy = yTitle + logoH + logoGap
  if (headLines.length) {
    ctx.lineJoin = 'round'
    ctx.miterLimit = 2
    let plain = 0 // 해시태그가 아닌 줄 번호 — 크림/노랑 번갈아
    for (const line of headLines) {
      const mid = hy + lineH(line) / 2
      if (isTag(line)) {
        /**
         * 해시태그 — 노란 꼬리표. 판(`look.css`)과 같은 세 겹: 떨어진 그림자 · 잉크 선 · 노랑.
         * 글자는 잉크색이라 판 위에서 또렷하다.
         */
        ctx.font = `${headWeight} ${tagSize}px ${hf}`
        const tw = Math.ceil(ctx.measureText(line).width) + 52
        const th = 58
        const x = (W - tw) / 2
        const y = mid - th / 2
        ctx.save()
        ctx.globalAlpha = 0.82
        ctx.fillStyle = c.head
        roundRect(ctx, x, y + 5, tw, th, th / 2)
        ctx.fill()
        ctx.restore()
        ctx.fillStyle = c.line
        roundRect(ctx, x, y, tw, th, th / 2)
        ctx.fill()
        ctx.strokeStyle = c.head
        ctx.lineWidth = 4
        roundRect(ctx, x, y, tw, th, th / 2)
        ctx.stroke()
        ctx.fillStyle = c.head
        ctx.fillText(line, W / 2, mid + 2)
      } else if (storybook) {
        /**
         * 로고 글씨처럼 — 잉크 테두리 + 아래로 떨어진 포인트색 그림자 + 줄마다 크림/노랑.
         * 그림자는 잉크로 두르지 않는다 — 두르면 글자가 입체로 무거워진다(시안 비교, 11/30).
         */
        // 획이 굵은 제목 글꼴은 테두리가 글자 속을 메운다 — 선은 가늘게, 자간은 조금 띄운다
        ctx.font = `${headWeight} ${headSize}px ${hf}`
        ctx.letterSpacing = '3px'
        ctx.strokeStyle = c.pop
        ctx.lineWidth = 7
        ctx.strokeText(line, W / 2 + 3, mid + 6)
        ctx.strokeStyle = c.head
        ctx.lineWidth = 5
        ctx.strokeText(line, W / 2, mid)
        ctx.fillStyle = plain % 2 === 0 ? c.surface : c.line
        ctx.fillText(line, W / 2, mid)
        ctx.letterSpacing = '0px'
        plain++
      } else {
        ctx.font = `${headWeight} ${headSize}px ${hf}`
        ctx.fillStyle = c.head
        ctx.fillText(line, W / 2, mid)
      }
      hy += lineH(line)
    }
  } else if (!logo) {
    ctx.fillStyle = c.head
    ctx.font = `800 52px ${ff}`
    ctx.fillText(input.eventTitle, W / 2, yTitle + 32)
  }
  ctx.textBaseline = 'top'

  // ── 질문 ─────────────────────────────────────────
  if (storybook) {
    const bx = PAD + 32
    const bw = inner - 64
    const tail = 26
    // 말풍선 — 판과 같은 세 겹(그림자 · 잉크 선) + 아래 가운데 꼬리
    const bubble = (dy: number) => {
      roundRect(ctx, bx, yQ + dy, bw, bubbleH, 40)
      ctx.moveTo(W / 2 - tail, yQ + dy + bubbleH)
      ctx.lineTo(W / 2, yQ + dy + bubbleH + tail)
      ctx.lineTo(W / 2 + tail, yQ + dy + bubbleH)
    }
    ctx.save()
    ctx.globalAlpha = 0.82
    ctx.fillStyle = c.head
    bubble(6)
    ctx.fill()
    ctx.restore()
    ctx.fillStyle = c.surface
    bubble(0)
    ctx.fill()
    ctx.strokeStyle = c.head
    ctx.lineWidth = 4
    ctx.lineJoin = 'round'
    roundRect(ctx, bx, yQ, bw, bubbleH, 40)
    ctx.stroke()
    // 꼬리 — 판 테두리와 이어지게 밑변은 판 색으로 덮고 두 빗변만 긋는다
    ctx.fillStyle = c.surface
    ctx.fillRect(W / 2 - tail + 3, yQ + bubbleH - 3, tail * 2 - 6, 6)
    ctx.beginPath()
    ctx.moveTo(W / 2 - tail, yQ + bubbleH)
    ctx.lineTo(W / 2, yQ + bubbleH + tail)
    ctx.lineTo(W / 2 + tail, yQ + bubbleH)
    ctx.stroke()

    // 「Q」 배지 — 말풍선 왼쪽 위 모서리에 걸친다
    const qr = 34
    const qx = bx + 46
    const qy = yQ
    ctx.fillStyle = c.accent
    ctx.beginPath()
    ctx.arc(qx, qy, qr, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.fillStyle = c.onAccent
    ctx.font = `${headWeight} 38px ${hf}`
    ctx.textBaseline = 'middle'
    ctx.fillText('Q', qx, qy + 2)

    ctx.fillStyle = c.head
    ctx.font = qFont
    qLines.forEach((line, i) => ctx.fillText(line, W / 2, yQ + bubblePad + qLineH * (i + 0.5)))
    ctx.textBaseline = 'top'
  } else {
    ctx.fillStyle = c.head
    ctx.font = `700 ${qSize}px ${ff}`
    qLines.forEach((line, i) => ctx.fillText(line, W / 2, yQ + i * qLineH))
  }

  // ── 보라 바닥 — 화면과 같다(look.css): 카드 허리께부터 맨 아래까지, 완만한 호 + 노란 띠 ──
  if (storybook) {
    const top = yCard + Math.round(cardH * 0.5)
    const lift = 44 // 호가 부푼 높이 — 가운데가 높고 양끝이 낮다
    const curve = (dy: number) => {
      ctx.moveTo(-10, top + lift + dy)
      ctx.quadraticCurveTo(W / 2, top - lift + dy, W + 10, top + lift + dy)
    }
    ctx.save()
    ctx.beginPath()
    curve(0)
    ctx.lineTo(W + 10, H + 10)
    ctx.lineTo(-10, H + 10)
    ctx.closePath()
    ctx.fillStyle = c.table
    ctx.fill()
    ctx.clip()
    ctx.strokeStyle = c.line
    ctx.lineWidth = 16
    ctx.beginPath()
    curve(12)
    ctx.stroke()
    ctx.strokeStyle = c.head
    ctx.lineWidth = 3
    ctx.beginPath()
    curve(21)
    ctx.stroke()
    ctx.restore()
    ctx.strokeStyle = c.head
    ctx.lineWidth = 4
    ctx.beginPath()
    curve(0)
    ctx.stroke()
  }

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
    // 가운데 정렬 — 머리글·질문·꼬리글과 한 축에 선다 (고객 시안, 11/30). 줄 칸 가운데에 앉힌다(위 「답 판」)
    ctx.fillStyle = c.head
    ctx.font = `400 ${bodySize}px ${ff}`
    ctx.textBaseline = 'middle'
    bodyLines.forEach((line, i) => ctx.fillText(line, W / 2, yPanel + panelPad + bodyLineH * (i + 0.5)))
    ctx.textBaseline = 'top'
  }

  // ── 꼬리글 ───────────────────────────────────────
  // 동화책이면 꼬리글이 보라 바닥 위다 — 글자는 밝게, `#` 줄은 노란 꼬리표
  let fy = yFoot
  for (const line of footLines) {
    if (isTag(line)) {
      ctx.font = `${headWeight} ${footTagSize}px ${hf}`
      const tw = Math.ceil(ctx.measureText(line).width) + 40
      const x = (W - tw) / 2
      ctx.save()
      ctx.globalAlpha = 0.82
      ctx.fillStyle = c.head
      roundRect(ctx, x, fy + 4, tw, footTagH, footTagH / 2)
      ctx.fill()
      ctx.restore()
      ctx.fillStyle = c.line
      roundRect(ctx, x, fy, tw, footTagH, footTagH / 2)
      ctx.fill()
      ctx.strokeStyle = c.head
      ctx.lineWidth = 3
      roundRect(ctx, x, fy, tw, footTagH, footTagH / 2)
      ctx.stroke()
      ctx.fillStyle = c.head
      ctx.textBaseline = 'middle'
      ctx.fillText(line, W / 2, fy + footTagH / 2 + 2)
      ctx.textBaseline = 'top'
    } else {
      ctx.fillStyle = storybook ? c.onAccent : c.sub
      ctx.font = `500 ${footSize}px ${ff}`
      ctx.fillText(line, W / 2, fy)
    }
    fy += footH(line)
  }

  // ── 스티커 — 포스터처럼 네 귀퉁이. **맨 마지막에** 그린다 — 보라 바닥이 아래 두 장을 덮었다 ──
  const spots: [number, number, number][] = [
    [40, storybook ? 74 : 40, -0.17],
    [W - 40 - S, storybook ? 74 : 40, 0.17],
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

  return mint(canvas)
}
