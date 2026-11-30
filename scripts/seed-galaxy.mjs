/**
 * 2026 쭌카(galaxy-123) 럭키드로우 — **색 입히기 + 샘플 상품.**
 *
 *   node scripts/seed-galaxy.mjs           ← 넣을 값을 보여만 준다
 *   node scripts/seed-galaxy.mjs --apply   ← 슬롯 색·럭드 설정을 바꾸고 샘플 상품을 넣는다
 *
 * 색은 배경 이미지(GALAXY EXPRESS★123)에서 뽑았다: 크림 종이 바탕 · 망점 파랑 하늘 ·
 * 주황 행성/별 · 굵은 먹선. **파랑 = 주요 버튼, 주황 = 포인트·당첨**으로 나눴다.
 *
 * 슬롯 이미지(assets)는 건드리지 않는다 — 지금 값에 colors·shape 만 덮는다.
 * 상품은 **슬롯에 상품이 하나도 없을 때만** 넣는다(주최자가 넣은 걸 덮지 않게).
 * 최고관리자 계정(supabase/seed.sql 의 씨앗 계정 + SEED_PASSWORD)으로 로그인해서 쓴다.
 */
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'

const env = {}
for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
  const m = /^([A-Z_]+)=(.*)$/.exec(line.trim())
  if (m) env[m[1]] = m[2]
}
const URL_ = env.VITE_SUPABASE_URL
const ANON = env.VITE_SUPABASE_ANON_KEY
const SLUG = 'galaxy-123'

// 배경에서 뽑은 색
const BLUE = '#1F6AE0' // 망점 하늘
const BLUE_DEEP = '#1655BD'
const ORANGE = '#F47A1F' // 행성·별·티켓
const ORANGE_INK = '#D9600B' // 흰 바탕 위 글자로 읽히게 한 톤 내린 주황
const INK = '#16213D' // 먹선 — 순검정 대신 남색 기운
const CREAM = '#F7F0E5' // 종이

const colors = {
  canvas: CREAM,
  surface: 'rgba(255, 252, 246, 0.92)',
  surfaceRaised: '#FFFCF6',
  fg1: INK,
  fg2: '#2A3555',
  fg3: '#6E7186',
  border: '#EADFCC',
  borderHover: '#DCCBAF',
  primary: BLUE,
  primaryHover: BLUE_DEEP,
  primarySoft: '#8DB2F0',
  onPrimary: '#FFFFFF',
  // 긁는 등수: 파랑 커버에 흰 별 → 긁으면 주황
  wash: BLUE,
  accent: '#FFFFFF',
  accentSoft: '#FFD8B5',
  high: ORANGE,
  onHigh: '#FFFFFF',
  cardBackFrom: '#1E3A7A',
  cardBackTo: INK,
}

const shape = { radiusLg: 22, radiusMd: 12, radiusSm: 8 }

const luckydraw = {
  drawLabel: 'DRAW',
  // 해외 배송 — 주소 칸에 통관번호까지 받는다 · 배송지를 넣어야 '처음으로' 가 풀린다
  addressLabel: '주소 및 통관번호',
  requireShipping: true,
  highlightRanks: [1, 2],
  lowStockThreshold: 20,
  footerNote: '',
  fontFamily: 'paperlogy',
  badgeStyle: 'solid',
  boxPadding: 32,
  boxShadowColor: 'rgba(31, 106, 224, 0.18)',
  boxShadowBlur: 36,
  boxShadowY: 12,
  boxBorderWidth: 2,
  boxBorderColor: INK,
  highNoBorder: true,
  subBtnBg: '#FFE6CF',
  subBtnFg: ORANGE_INK,
  pointColor: ORANGE_INK,
  picker: {
    radius: 16,
    borderWidth: 0,
    bg: '#F3EADB',
    fg: INK,
    stepBg: '#FFFFFF',
    stepFg: BLUE,
    onBg: ORANGE,
    onFg: '#FFFFFF',
    goBg: BLUE,
    goFg: '#FFFFFF',
  },
}

// 샘플 상품 — 행 순서가 곧 등수
const prizes = [
  ['인형', 3],
  ['파우치', 10],
  ['포스터', 20],
  ['아크릴 스탠드', 40],
  ['키링', 80],
  ['포카', 120],
  ['스티커', 200],
  ['엽서', 300],
].map(([name, remaining], i) => ({
  id: randomUUID(),
  slug: SLUG,
  rank: i + 1,
  name,
  remaining,
  requires_shipping: false,
}))

if (!process.argv.includes('--apply')) {
  console.log(JSON.stringify({ colors, shape, luckydraw, prizes }, null, 2))
  console.log('\n(보여주기만 했어요 — 넣으려면 --apply)')
  process.exit(0)
}

const auth = await fetch(`${URL_}/auth/v1/token?grant_type=password`, {
  method: 'POST',
  headers: { apikey: ANON, 'content-type': 'application/json' },
  body: JSON.stringify({ email: 'owner@example.com', password: env.SEED_PASSWORD ?? 'tarot1234' }),
})
if (!auth.ok) {
  console.error(`최고관리자 로그인 실패 — HTTP ${auth.status}`)
  process.exit(1)
}
const { access_token } = await auth.json()
const H = { apikey: ANON, authorization: `Bearer ${access_token}`, 'content-type': 'application/json' }

const cur = await fetch(`${URL_}/rest/v1/slots?slug=eq.${SLUG}&select=theme,luckydraw`, { headers: H })
const [row] = await cur.json()
if (!row) {
  console.error(`슬롯 ${SLUG} 가 없어요`)
  process.exit(1)
}
const theme = { ...row.theme, shape, colors }
const patch = await fetch(`${URL_}/rest/v1/slots?slug=eq.${SLUG}`, {
  method: 'PATCH',
  headers: { ...H, prefer: 'return=minimal' },
  body: JSON.stringify({ theme, luckydraw: { ...(row.luckydraw ?? {}), ...luckydraw } }),
})
if (!patch.ok) {
  console.error(`슬롯 수정 실패 — HTTP ${patch.status} ${await patch.text()}`)
  process.exit(1)
}
console.log('색·럭드 설정 반영')

const have = await (await fetch(`${URL_}/rest/v1/prizes?slug=eq.${SLUG}&select=id`, { headers: H })).json()
if (have.length) {
  console.log(`상품이 이미 ${have.length}개 있어 안 넣었어요`)
} else {
  const p = await fetch(`${URL_}/rest/v1/prizes`, {
    method: 'POST',
    headers: { ...H, prefer: 'return=minimal' },
    body: JSON.stringify(prizes),
  })
  if (!p.ok) {
    console.error(`상품 넣기 실패 — HTTP ${p.status} ${await p.text()}`)
    process.exit(1)
  }
  console.log(`샘플 상품 ${prizes.length}개 넣음`)
}

// 설정 행 — 없으면 리허설로 만든다(있으면 그대로)
await fetch(`${URL_}/rest/v1/luckydraw_settings?on_conflict=slug`, {
  method: 'POST',
  headers: { ...H, prefer: 'resolution=ignore-duplicates,return=minimal' },
  body: JSON.stringify({ slug: SLUG, display_mode: 'both', rehearsal: true }),
})
console.log(`완료 → /${SLUG}`)
