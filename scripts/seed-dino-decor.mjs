/**
 * dino-tarot 꾸미기 — 포스터(「Chani's TAROT」) 느낌으로 **색 · 배경 무늬 · 스티커 · 테두리** 를 입힌다.
 *
 *   node scripts/seed-dino-decor.mjs <자산 폴더>            ← 바꿀 값을 보여만 준다
 *   node scripts/seed-dino-decor.mjs <자산 폴더> --upload   ← 그림만 올린다 (슬롯은 그대로)
 *   node scripts/seed-dino-decor.mjs <자산 폴더> --apply    ← 그림 올리고 슬롯을 고친다
 *
 * 자산 폴더: bear.png · star.png · dog.png · monkey.png (포스터 네 귀퉁이 캐릭터를 투명 PNG 로 오린 것)
 * + logo.png (고객이 준 「Chani's TAROT」 로고, 750×359) + pattern.png (반짝이·달 무늬 타일, 640px = 화면 320px). **성기고 옅게** — 촘촘하면 화려해서 카드가
 *   안 보인다는 피드백(11/30)으로 반짝이 4 · 달 2 · 점 4, 불투명도 절반 남짓으로 줄였다.
 *
 * 색은 포스터에서 뽑았다 — 바탕은 포스터 분홍(#f0a3c7)보다 훨씬 연한 #fce3ec (아래 COLORS 주석) · 프레임 노랑 #ffcd82 · 크림 #fbf3de · 커튼 분홍 #fcc8d8 ·
 * 탁자 보라 #7b62ae · 카드 뒷면 보라 #8c6ac6 · 선 #462a4a.
 *
 * **이 슬롯만 만진다.** 테마·타로 설정은 지금 값을 읽어 **바꿀 칸만** 덮는다(로고·카드 앞뒷면·스플래시·
 * 특별 카드는 그대로). 고치기 전 값을 자산 폴더에 `backup-<시각>.json` 으로 남긴다 — 되돌릴 때 쓴다.
 * 최고관리자 계정(supabase/seed.sql 의 씨앗 계정 + SEED_PASSWORD)으로 로그인해서 쓴다 (seed-litboy 와 같다).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const env = {}
for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
  const m = /^([A-Z_]+)=(.*)$/.exec(line.trim())
  if (m) env[m[1]] = m[2]
}
const URL_ = env.VITE_SUPABASE_URL
const ANON = env.VITE_SUPABASE_ANON_KEY
const SLUG = 'dino-tarot'

const DIR = process.argv.slice(2).find((a) => !a.startsWith('--'))
if (!DIR) {
  console.error('자산 폴더를 주세요')
  process.exit(1)
}
const APPLY = process.argv.includes('--apply')
const UPLOAD = APPLY || process.argv.includes('--upload')

const V = Date.now().toString(36)
const STICKERS = ['bear', 'star', 'dog', 'monkey']
const pub = (name) => `${URL_}/storage/v1/object/public/slots/${SLUG}/${name}.png?v=${V}`

const COLORS = {
  // 포스터 바탕 분홍(#f0a3c7)을 그대로 쓰면 카드 뒷면(#ffa3cc 언저리)과 같은 톤이라 카드가 묻힌다
  // (고객 피드백 11/30). 커튼 분홍보다 더 연하게 — 카드가 바탕에서 떠 보인다
  canvas: '#fce3ec',
  surface: '#fbf3de',
  surfaceRaised: '#fff8ea',
  fg1: '#462a4a',
  fg2: '#5a3a5c',
  fg3: '#6e4f6c',
  border: '#ffcd82',
  borderHover: '#f2b55e',
  primary: '#7b62ae',
  primaryHover: '#6a51a0',
  onPrimary: '#fffaf0',
  primarySoft: '#5a3f86',
  accent: '#8c6ac6',
  accentSoft: '#6a4fa8',
  wash: '#fcc8d8',
  high: '#f2b55e',
  onHigh: '#462a4a',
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

const res = await fetch(`${URL_}/rest/v1/slots?slug=eq.${SLUG}&select=theme,tarot`, { headers: OWNER })
const [row] = await res.json()
if (!row) {
  console.error(`${SLUG} 슬롯이 없어요`)
  process.exit(1)
}

const theme = {
  ...row.theme,
  colors: { ...row.theme.colors, ...COLORS },
  assets: {
    ...row.theme.assets,
    logo: pub('logo'),
    // 히어로 높이 — 120 은 너무 크다는 피드백(11/30)으로 88. 뽑기·결과 화면은 BrandTitle 이 56 으로 줄인다
    logoHeight: 88,
    logoAlt: "Chani's TAROT",
    backgroundPattern: pub('decor-pattern'),
    backgroundPatternSize: '320px',
    backgroundPatternRepeat: 'repeat',
  },
}
const tarot = {
  ...row.tarot,
  stickers: STICKERS.map((n) => pub(`decor-${n}`)),
  look: 'storybook',
  // 질문 결과 키워드 칩 끔 — 고객 요청(11/30)
  keywords: false,
  // 뽑기 화면 덱 카드를 크게 — 카드 뒷면이 행사의 얼굴이다 (고객 요청, 11/30)
  deckSize: 'large',
  // 화면 맨 아래 면책 문구 밑 크레딧 — 고객 요청(11/30)
  credit: '그림 : 한결이 (@DDDDDDDDDDINO)\npresent by.love for dino',
  // 저장 이미지 머리·꼬리 — 고객 시안(이미지저장예시.jpg) 문구 그대로
  saveImage: {
    header: '디노팬이라면...운수대통!\n#오늘의딘세',
    footer: '#찬란한_디노의_여정\npresent by.love for dino',
    // 제목 글꼴 (src/data/fonts.ts `oneTitle`) — 주아 → 원스토어 모바일고딕 제목체 (고객 선택, 11/30)
    font: 'oneTitle',
  },
}

console.log('색:', JSON.stringify(COLORS, null, 2))
console.log('배경 무늬:', theme.assets.backgroundPattern)
console.log('스티커:', tarot.stickers)
console.log('테두리: storybook')

if (!UPLOAD) {
  console.log('\n(보여주기만 했어요 — 그림만 올리려면 --upload, 슬롯까지 고치려면 --apply)')
  process.exit(0)
}

for (const n of [...STICKERS.map((s) => `decor-${s}`), 'decor-pattern', 'logo']) {
  const up = await fetch(`${URL_}/storage/v1/object/slots/${SLUG}/${n}.png`, {
    method: 'POST',
    headers: { ...OWNER, 'content-type': 'image/png', 'x-upsert': 'true' },
    body: readFileSync(join(DIR, `${n.replace('decor-', '')}.png`)),
  })
  if (!up.ok) {
    console.error(`${n}.png 업로드 실패 — HTTP ${up.status} ${await up.text()}`)
    process.exit(1)
  }
}
console.log('그림 올림')

if (!APPLY) process.exit(0)

const backup = join(DIR, `backup-${V}.json`)
writeFileSync(backup, JSON.stringify(row, null, 2))
console.log(`고치기 전 값 → ${backup}`)

const patch = await fetch(`${URL_}/rest/v1/slots?slug=eq.${SLUG}`, {
  method: 'PATCH',
  headers: { ...OWNER, 'content-type': 'application/json', prefer: 'return=minimal' },
  body: JSON.stringify({ theme, tarot }),
})
if (!patch.ok) {
  console.error(`슬롯 고치기 실패 — HTTP ${patch.status} ${await patch.text()}`)
  process.exit(1)
}
console.log(`고쳤어요 → /${SLUG}`)
