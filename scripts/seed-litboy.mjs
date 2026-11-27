/**
 * LIT BOY 생카 럭키드로우 슬롯 — **슬롯 하나를 만든다.**
 *
 *   node scripts/seed-litboy.mjs <박스위이미지.png>          ← 넣을 값을 보여만 준다
 *   node scripts/seed-litboy.mjs <박스위이미지.png> --apply  ← 이미지 올리고 슬롯을 만든다
 *
 * 문의서(11/17): 배경 #f5f5f5 · 버튼/글자 #000 · 안 눌린 버튼 #e4e4e4 · 뽑기 문구 DDING! ·
 * iPad 6세대(가로 1024×768pt) · 12/4~6. 고객 시안대로 **캐릭터+말풍선이 박스 위에 얹힌다**
 * (`luckydraw.boxTopImage` — 배경이 아니라 박스를 따라 움직이는 그림). 그림은 고객 .ai 를
 * 투명 PNG 로 뽑은 것이다.
 *
 * **이 슬롯만 만진다.** 슬롯이 이미 있으면 슬롯 행은 건드리지 않는다(ignore-duplicates) —
 * 편집기에서 고친 것을 덮지 않게. 상품은 안 넣는다 — 주최자가 `/litboy-1206/admin` 에서 넣는다.
 * 최고관리자 계정(supabase/seed.sql 의 씨앗 계정 + SEED_PASSWORD)으로 로그인해서 쓴다.
 */
import { readFileSync } from 'node:fs'

const env = {}
for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
  const m = /^([A-Z_]+)=(.*)$/.exec(line.trim())
  if (m) env[m[1]] = m[2]
}
const URL_ = env.VITE_SUPABASE_URL
const ANON = env.VITE_SUPABASE_ANON_KEY

const SLUG = 'litboy-1206'
const IMAGE = process.argv.slice(2).find((a) => !a.startsWith('--'))
if (!IMAGE) {
  console.error('박스 위 이미지 PNG 경로를 주세요')
  process.exit(1)
}
const IMAGE_PATH = `${SLUG}/box-top.png`
const IMAGE_URL = `${URL_}/storage/v1/object/public/slots/${IMAGE_PATH}`

const theme = {
  shape: { radiusLg: 18, radiusMd: 10, radiusSm: 6 },
  assets: {
    logo: null,
    appIcon: null,
    logoAlt: 'LIT BOY',
    cardBack: null,
    logoHeight: 28,
    crystalBall: null,
    cardFrontExt: 'webp',
    cardFrontBase: null,
    backgroundPattern: null,
    backgroundPatternSize: 'cover',
    backgroundPatternRepeat: 'no-repeat',
  },
  // 문의서 지정색 — 배경 #f5f5f5 · 버튼/글자 #000 · 안 눌린 버튼 #e4e4e4
  colors: {
    canvas: '#f5f5f5',
    surface: '#ffffff',
    surfaceRaised: '#ffffff',
    fg1: '#000000',
    fg2: '#1f1f1f',
    fg3: '#5c5c5c',
    border: '#e4e4e4',
    borderHover: '#d2d2d2',
    primary: '#000000',
    primaryHover: '#262626',
    primarySoft: '#5c5c5c',
    onPrimary: '#ffffff',
    accent: '#ffffff',
    accentSoft: '#f5f5f5',
    wash: '#e4e4e4',
    high: '#000000',
    onHigh: '#ffffff',
    cardBackFrom: '#1f1f1f',
    cardBackTo: '#000000',
  },
}

const luckydraw = {
  drawLabel: 'DDING!',
  highlightRanks: [1, 2],
  lowStockThreshold: 50,
  closedText: '럭키드로우가 마감됐어요',
  footerNote: '',
  // 그림 높이(박스 폭의 113% × 비율 2.75 ≈ 200px)만큼 내려 앉힌다 — 그림이 화면 위로 잘리지 않게
  boxTopMargin: 200,
  boxPadding: 32,
  boxTopImage: IMAGE_URL,
  // 시안(KakaoTalk_20261117) 비율 그대로: 그림이 박스보다 조금 넓고 살짝 왼쪽
  boxTopImageWidth: 113,
  boxTopImageX: -5,
  boxTopImageY: 0,
  boxShadowColor: 'rgba(0, 0, 0, 0.08)',
  boxShadowBlur: 40,
  boxShadowY: 12,
  fontFamily: 'paperlogy',
  badgeStyle: 'soft',
  highNoBorder: true,
  subBtnBg: '#e4e4e4',
  subBtnFg: '#000000',
  pointColor: '#000000',
  picker: {
    radius: 10,
    borderWidth: 0,
    bg: '#e4e4e4',
    fg: '#000000',
    stepBg: '#ffffff',
    stepFg: '#000000',
    onBg: '#000000',
    onFg: '#ffffff',
    goBg: '#000000',
    goFg: '#ffffff',
  },
  secretPass: false,
}

const period = {
  // 테스트는 오늘부터 — 시연·검수(11/27~28)부터 행사 전날까지
  test: { start: '2026-11-27', end: '2026-12-03' },
  rent: { start: '2026-12-04', end: '2026-12-06' },
}

const slotRow = {
  slug: SLUG,
  name: 'LIT BOY',
  service: 'luckydraw',
  plan: 'free',
  theme,
  event: {},
  period,
  luckydraw,
  limits: { reading: 0, answerGen: 0 },
  langs: [],
}

if (!process.argv.includes('--apply')) {
  console.log(JSON.stringify(slotRow, null, 2))
  console.log(`\n이미지 → ${IMAGE_URL}`)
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
const OWNER = { apikey: ANON, authorization: `Bearer ${access_token}` }

const up = await fetch(`${URL_}/storage/v1/object/slots/${IMAGE_PATH}`, {
  method: 'POST',
  headers: { ...OWNER, 'content-type': 'image/png', 'x-upsert': 'true' },
  body: readFileSync(IMAGE),
})
if (!up.ok) {
  console.error(`이미지 업로드 실패 — HTTP ${up.status} ${await up.text()}`)
  process.exit(1)
}

const rest = (path, body) =>
  fetch(`${URL_}/rest/v1/${path}`, {
    method: 'POST',
    headers: {
      ...OWNER,
      'content-type': 'application/json',
      prefer: 'resolution=ignore-duplicates,return=minimal',
    },
    body: JSON.stringify(body),
  })

const s = await rest('slots?on_conflict=slug', slotRow)
if (!s.ok) {
  console.error(`슬롯 만들기 실패 — HTTP ${s.status} ${await s.text()}`)
  process.exit(1)
}
// 리허설로 시작한다 — 행사 당일 주최자가 실운영으로 바꾼다
const st = await rest('luckydraw_settings?on_conflict=slug', { slug: SLUG, display_mode: 'both', rehearsal: true })
if (!st.ok) console.error(`설정 행 실패(슬롯은 만들어짐) — HTTP ${st.status} ${await st.text()}`)

console.log(`만들었어요 → /${SLUG}  (관리: /${SLUG}/admin · 편집기: /theme-editor)`)
