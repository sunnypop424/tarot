/**
 * 특별 카드 · 메뉴 구성(기본 운세·도감 켜고 끄기) · 질문 결과 이미지 저장 · 스플래시 · 로고 세 벌 실검증.
 *
 *   VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY= VITE_AI_BASE= npx vite --port 5174
 *   node scripts/verify-special-cards.mjs [스크린샷 디렉터리]
 *
 * **local 어댑터로 돈다** (Supabase 환경변수를 비워 띄운 개발 서버). 슬롯 설정·주최자 문구를
 * localStorage 에 직접 심어 두고 화면을 연다 — DB 를 안 건드린다.
 *
 * 특별 카드가 "뽑힌다" 를 확인하려면 운이 필요하다(1/79). 그래서 `Math.random` 을 0.9999 로
 * 묶는다: Fisher-Yates 가 아무것도 안 바꾸고(풀 순서 그대로 = 특별 카드가 맨 끝) 역방향도
 * 안 나온다. 맨 뒤 카드를 집으면 특별 카드다. **확률을 검증하는 게 아니라 "풀에 들어갔나" 다.**
 */

import puppeteer from 'puppeteer-core'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const chrome = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => existsSync(p))

const outDir = process.argv[2] ?? '.'
const BASE = 'http://localhost:5174'
const SLUG = 'demo'
const SP = 'special-verify'

const seed = JSON.parse(readFileSync('src/data/slots.json', 'utf8'))
const slotWith = (tarot, event = {}) =>
  seed.map((s) => (s.slug === SLUG ? { ...s, tarot, event: { ...s.event, ...event }, period: {} } : s))

const SPECIALS = [{ id: SP, name: '생일 카드', message: '기본 문구입니다' }]
const TEXTS = { [SP]: { message: '주최자가 쓴 생일 문구', aspects: { love: '애정 전용 문구' } } }

let fails = 0
const ok = (cond, label) => {
  console.log(`${cond ? '✓' : '✗'} ${label}`)
  if (!cond) fails++
}

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
})
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true })
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
// 덱 순서를 고정한다 (머리말) — 페이지가 뜰 때마다 다시 건다
await page.evaluateOnNewDocument(() => {
  Math.random = () => 0.9999
})

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const count = (sel) => page.$$eval(sel, (els) => els.length).catch(() => 0)
const text = () => page.evaluate(() => document.body.innerText)

/** 슬롯 설정을 심고 연다 */
async function setup(tarot, event) {
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await page.evaluate(
    (slots, texts, slug) => {
      localStorage.clear()
      localStorage.setItem('tarot-pocket:slots-draft', JSON.stringify(slots))
      localStorage.setItem(`tarot-pocket:special-texts:${slug}`, JSON.stringify(texts))
    },
    slotWith(tarot, event),
    TEXTS,
    SLUG
  )
}

async function open(path) {
  await page.goto(`${BASE}/${SLUG}${path}`, { waitUntil: 'networkidle0' })
  await wait(500)
}

const deckSize = () => count('button[aria-label$="카드 고르기"]')

/** 맨 뒤 카드를 집고 결과를 연다 */
async function drawLast() {
  const cards = await page.$$('button[aria-label$="카드 고르기"]:not([disabled])')
  await cards[cards.length - 1].click()
  await wait(700)
  const clicked = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('결과 보기'))
    if (b) b.click()
    return Boolean(b)
  })
  await wait(1500)
  return clicked
}

// ── 1. 특별 카드가 1장 뽑기에 섞인다 ─────────────────
await setup({ specials: SPECIALS }, { love: { cardCount: 3 } })
await open('/draw/today')
ok((await deckSize()) === 23, `오늘의 카드 덱 23장 (카테고리 기본 메이저 22 + 특별 1) — 실제 ${await deckSize()}`)
await drawLast()
let body = await text()
ok(body.includes('생일 카드'), '맨 뒤 카드 = 특별 카드가 결과에 뜬다')
ok(body.includes('주최자가 쓴 생일 문구'), '결과 문구 = 주최자 문구 (기본 문구 아님)')
ok(!body.includes('역방향'), '특별 카드는 정방향')
await page.screenshot({ path: join(outDir, 'special-1-today.png') })

// 새로고침해도 오늘의 카드가 특별 카드로 복원된다
await open('/draw/today')
ok((await text()).includes('생일 카드'), '새로고침 후 오늘의 카드 복원 (특별 카드 조회)')
await open('/')
ok((await text()).includes('애정 전용 문구'), '홈 요약 — 주최자가 따로 쓴 관점만 (애정)')

// ── 2. AI 가 닿는 3장 스프레드엔 안 섞인다 ───────────
await open('/draw/love')
ok((await deckSize()) === 22, `애정 3장 덱 22장 (특별 카드 제외) — 실제 ${await deckSize()}`)

// ── 3. 질문 타로 + 이미지 저장 ───────────────────────
const questions = JSON.parse(readFileSync('src/data/questions.json', 'utf8'))
const q = questions.find((x) => x.published)
await open(`/question/${q.id}`)
const qDeck = await deckSize()
ok(qDeck === (q.spreadCount ?? 79), `질문 덱 ${qDeck}장 (펼침 ${q.spreadCount ?? '전부'})`)
await drawLast()
body = await text()
if (q.spreadCount == null) ok(body.includes('생일 카드'), '질문 타로에 특별 카드가 뽑힌다')
await wait(1500)
ok((await count('[data-save]')) === 1, '질문 결과에 "이미지로 저장" 버튼')
const img = await page.$eval('img', (i) => ({ w: i.naturalWidth, h: i.naturalHeight, src: i.src.slice(0, 5) })).catch(() => null)
ok(img && img.w === 1080 && img.src === 'blob:', `저장 원본 이미지 1080px blob — ${JSON.stringify(img)}`)
if (img) {
  // 저장물이 어떻게 생겼는지 직접 본다 — blob 을 새 탭에 그려 찍는다
  const dataUrl = await page.$eval('img', async (i) => {
    const c = document.createElement('canvas')
    c.width = i.naturalWidth
    c.height = i.naturalHeight
    c.getContext('2d').drawImage(i, 0, 0)
    return c.toDataURL('image/png')
  })
  const p2 = await browser.newPage()
  await p2.setViewport({ width: 540, height: Math.round((img.h / img.w) * 540) })
  await p2.setContent(`<img src="${dataUrl}" style="width:540px;display:block">`)
  await p2.screenshot({ path: join(outDir, 'special-3-question-image.png') })
  await p2.close()
}
await page.screenshot({ path: join(outDir, 'special-3-question.png'), fullPage: true })

// ── 4. 도감 ─────────────────────────────────────────
await open('/cards')
await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].find((b) => b.textContent === '특별')?.click())
await wait(300)
ok((await count('[data-card-item]')) === 1, '도감 "특별" 탭에 1장')
await open(`/cards/${SP}`)
body = await text()
ok(body.includes('주최자가 쓴 생일 문구') && body.includes('애정 전용 문구'), '카드 상세 — 문구 + 따로 쓴 관점')
ok(!body.includes('역방향'), '카드 상세에 역방향 칸 없음')

// ── 5. 메뉴 구성 — 끄기 ─────────────────────────────
await setup({ hidden: ['weekly', 'monthly', 'love', 'yesno'], codex: false })
await open('/')
body = await text()
ok(!body.includes('주간') && !body.includes('월간'), '홈 — 주간·월간 빠짐')
ok((await count('.tabbar__item')) === 2, `탭 2개 (홈·운세, 도감 빠짐) — 실제 ${await count('.tabbar__item')}`)
await open('/fortune')
body = await text()
ok(!body.includes('애정') && body.includes('금전'), '운세 — 애정 빠지고 금전 남음')
await open('/draw/love')
ok((await deckSize()) === 0, '끈 운세는 주소로 와도 안 열림')
await open('/cards')
ok((await count('[data-card-item]')) === 0, '도감 끔 — /cards 안 열림')

await setup({ hidden: ['today', 'weekly', 'monthly', 'love', 'money', 'career', 'yesno'] })
await open('/')
ok(page.url().endsWith(`/${SLUG}/fortune`), `기본 운세 전부 끔 — 홈 → 운세로 (${page.url()})`)
body = await text()
ok((await count('[data-fortune-hero] button.list-row')) > 0 && !body.includes('금전'), '질문 타로만 남는다 (히어로)')
// 보이는 제목만 본다 — 로고로 바뀐 자리엔 화면 읽기용 h1(sr-only)이 남는다 (BrandTitle)
const shownTitles = await page.evaluate(() =>
  [...document.querySelectorAll('h1, h2')].filter((h) => h.offsetWidth > 2 && !h.classList.contains('sr-only')).map((h) => h.textContent)
)
ok(!shownTitles.some((t) => t.includes('질문 타로') || t === '운세'), `「운세」·「질문 타로」 제목 대신 로고 (${JSON.stringify(shownTitles)})`)
ok((await count('[data-fortune-hero] [data-logo-home]')) === 1, '히어로에 로고')
await open(`/question/${q.id}`)
const qHead = await page.evaluate(() => ({
  brand: !!document.querySelector('[data-brand-title] [data-logo-home]'),
  shownTitle: [...document.querySelectorAll('h1')].some((h) => h.offsetWidth > 2 && h.textContent.includes('질문 타로')),
}))
ok(qHead.brand && !qHead.shownTitle, '질문 뽑기 화면 — 「질문 타로」 제목 대신 로고')
ok((await count('.tabbar__item')) === 2, '탭 = 운세·도감')
await page.screenshot({ path: join(outDir, 'special-5-only-questions.png') })

// 도감까지 끄면 탭이 하나 — 탭바를 안 그리고 그 자리 여백도 뺀다
await setup({ hidden: ['today', 'weekly', 'monthly', 'love', 'money', 'career', 'yesno'], codex: false })
await open('/')
ok((await count('.tabbar')) === 0, '탭 하나 — 탭바 없음')
ok((await count('[data-solo-shell]')) === 1, '셸이 solo')
const pad = await page.$eval('.app__scroll', (el) => parseFloat(getComputedStyle(el).paddingBottom))
ok(pad < 10, `탭바 자리 여백 빠짐 (${pad}px)`)
await page.screenshot({ path: join(outDir, 'special-5-solo.png') })

// 로고는 늘 메인으로 — 질문 화면에서 눌러도 슬롯 첫 화면으로 돌아온다
await setup({ hidden: ['weekly', 'monthly'] })
await open('/fortune')
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true })
await open('/')
await page.click('[data-logo-home]')
await wait(300)
ok(page.url().endsWith(`/${SLUG}`), `홈 로고 → 메인 (${page.url()})`)
await setup({ hidden: ['today', 'weekly', 'monthly', 'love', 'money', 'career', 'yesno'], codex: false })
await open('/cards')
await open('/')
await page.click('[data-logo-home]')
await wait(300)
ok(page.url().endsWith(`/${SLUG}/fortune`), `질문만 남은 슬롯 로고 → 메인(운세) (${page.url()})`)

// ── 6. 스플래시 — 처음 한 번 뜨고, 시간이 지나면 걷히고, 같은 세션엔 다시 안 뜬다 ──
await setup({ splash: { image: '/app-icon-512.png', fit: 'contain', size: 50, duration: 1 } })
await page.goto(`${BASE}/${SLUG}`, { waitUntil: 'domcontentloaded' })
await page.waitForSelector('[data-splash]', { timeout: 3000 }).catch(() => null)
ok((await count('[data-splash]')) === 1, '스플래시가 뜬다')
const splashBg = await page.$eval('[data-splash] [role=img]', (el) => getComputedStyle(el).backgroundImage).catch(() => '')
ok(splashBg.includes('app-icon-512'), '스플래시 이미지는 background-image')
const portal = await page.$eval('[data-splash]', (el) => {
  const r = el.getBoundingClientRect()
  const hits = [[1, 1], [innerWidth - 2, innerHeight - 2], [innerWidth / 2, innerHeight - 10]]
  return {
    parent: el.parentElement.tagName,
    full: r.x === 0 && r.y === 0 && r.width === innerWidth && r.height === innerHeight,
    top: hits.every(([x, y]) => el.contains(document.elementFromPoint(x, y))),
    bg: getComputedStyle(el).backgroundColor,
  }
})
ok(portal.parent === 'BODY', '스플래시는 body 포털 (조상 쌓임 맥락에 안 갇힌다)')
ok(portal.full && portal.top, '스플래시는 화면 전체 · 맨 위 (모서리·탭바 자리까지)')
await page.screenshot({ path: join(outDir, 'special-6-splash.png') })
await wait(2200)
ok((await count('[data-splash]')) === 0, '시간이 지나면 걷힌다')
await open('/')
ok((await count('[data-splash]')) === 0, '같은 세션에선 다시 안 뜬다')

// 바탕색 + 바탕 이미지 조합 · 바탕 이미지만으로도 뜬다
const clearSeen = () => page.evaluate(() => sessionStorage.clear())
await setup({ splash: { image: '/app-icon-192.png', bgColor: '#ffd6e8', bgImage: '/app-icon-512.png', fit: 'contain', size: 30, duration: 5 } })
await clearSeen()
await page.goto(`${BASE}/${SLUG}`, { waitUntil: 'networkidle0' })
await wait(400)
const layers = await page.evaluate(() => ({
  color: getComputedStyle(document.querySelector('[data-splash]')).backgroundColor,
  bg: getComputedStyle(document.querySelector('[data-splash-bg]') ?? document.body).backgroundImage,
  bgSize: getComputedStyle(document.querySelector('[data-splash-bg]') ?? document.body).backgroundSize,
  fg: getComputedStyle(document.querySelector('[data-splash-image]') ?? document.body).backgroundImage,
}))
ok(layers.color === 'rgb(255, 214, 232)', `바탕색 (${layers.color})`)
ok(layers.bg.includes('app-icon-512') && layers.bgSize === 'cover', '바탕 이미지 — cover')
ok(layers.fg.includes('app-icon-192'), '가운데 이미지가 바탕 위에')
await page.screenshot({ path: join(outDir, 'special-6-splash-layers.png') })
await setup({ splash: { image: null, bgImage: '/app-icon-512.png', duration: 5 } })
await clearSeen()
await page.goto(`${BASE}/${SLUG}`, { waitUntil: 'networkidle0' })
ok((await count('[data-splash]')) === 1 && (await count('[data-splash-image]')) === 0, '바탕 이미지만 있어도 뜬다')

// ── 7. 로고 — 기기·방향별 모양 ───────────────────────
async function setupLogo(use) {
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  const slots = seed.map((s) =>
    s.slug === SLUG
      ? {
          ...s,
          period: {},
          theme: {
            ...s.theme,
            assets: { ...s.theme.assets, logo: '/app-icon-192.png', logoVertical: '/app-icon-512.png', logoSymbol: null, logoUse: use },
          },
        }
      : s
  )
  await page.evaluate((v) => {
    localStorage.clear()
    localStorage.setItem('tarot-pocket:slots-draft', JSON.stringify(v))
  }, slots)
}
await setupLogo({ 'mobile-portrait': 'vertical', 'mobile-landscape': 'symbol' })
await open('/')
ok((await page.$eval('[data-logo-kind]', (e) => e.dataset.logoKind).catch(() => null)) === 'vertical', '모바일 세로 → 세로형')
await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true })
await wait(400)
ok((await page.$eval('.screen [data-logo-kind]', (e) => e.dataset.logoKind).catch(() => null)) === 'horizontal', '모바일 가로 → 심볼형을 골랐지만 없어서 가로형으로 대신')
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true })

ok(errors.length === 0, `페이지 에러 없음 ${errors.length ? JSON.stringify(errors.slice(0, 3)) : ''}`)

await browser.close()
console.log(fails ? `\n${fails}개 실패` : '\n전부 통과')
process.exit(fails ? 1 : 0)
