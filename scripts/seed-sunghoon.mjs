/**
 * 엔하이픈 성훈 생카 「会いに来て—!」 럭키드로우 슬롯 — **견본 슬롯 하나를 만든다.**
 *
 *   node scripts/seed-sunghoon.mjs          ← 만들 SQL 을 보여만 준다
 *   node scripts/seed-sunghoon.mjs --apply  ← 실제로 넣는다
 *
 * 고객 자료(타이포 로고·포스터·게임회사 홈페이지 주소·QR)가 11/12 에 오기 전의 **임의 값**이다.
 * 색은 겨울·아이스 무드로 잡아 두었고, 자료가 오면 편집기(`/theme-editor`)에서 갈아끼운다.
 * 상품·패스 내용도 견본이다 — 주최자가 `/sunghoon-1208/admin` 에서 고친다.
 *
 * **이 슬롯만 만진다.** 모든 문장이 `slug = 'sunghoon-1208'` 에 묶여 있고, 슬롯이 이미 있으면
 * 슬롯 행은 건드리지 않는다(on conflict do nothing) — 편집기에서 고친 것을 덮지 않게.
 * 구매자 전용 페이지(`secretPass`)는 고객이 안 쓰기로 해서(11/27) 꺼 둔다.
 *
 * 0048_luckydraw_pass.sql 이 먼저 적용돼 있어야 한다 (`node scripts/db.mjs --migrate`).
 */
import { readFileSync } from 'node:fs'

const env = {}
for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
  const m = /^([A-Z_]+)=(.*)$/.exec(line.trim())
  if (m) env[m[1]] = m[2]
}
const TOKEN = env.SUPABASE_ACCESS_TOKEN
const REF = (env.VITE_SUPABASE_URL ?? '').replace(/^https:\/\//, '').split('.')[0]

const SLUG = 'sunghoon-1208'

const theme = {
  shape: { radiusLg: 20, radiusMd: 12, radiusSm: 6 },
  assets: {
    logo: null,
    appIcon: null,
    logoAlt: '会いに来て—!',
    cardBack: null,
    logoHeight: 28,
    crystalBall: null,
    cardFrontExt: 'webp',
    cardFrontBase: null,
    // 포스터가 오면 편집기에서 배경으로 올린다
    backgroundPattern: null,
    backgroundPatternSize: 'cover',
    backgroundPatternRepeat: 'no-repeat',
  },
  // 아이스·겨울 무드 (견본) — 포스터가 오면 거기서 다시 뽑는다
  colors: {
    canvas: '#eaf2fb',
    surface: 'rgba(255, 255, 255, 0.86)',
    surfaceRaised: '#ffffff',
    fg1: '#1c2940',
    fg2: '#36475f',
    fg3: '#6a7a92',
    border: '#d6e2f0',
    borderHover: '#bfd0e6',
    primary: '#4f86c9',
    primaryHover: '#3f73b3',
    primarySoft: '#a8c6ec',
    onPrimary: '#ffffff',
    accent: '#ffffff',
    accentSoft: '#e4eefb',
    wash: '#8fb8e8',
    high: '#dce9fb',
    onHigh: '#1f3a66',
    cardBackFrom: '#1E1F3E',
    cardBackTo: '#101127',
  },
}

const luckydraw = {
  drawLabel: 'DRAW',
  coverMark: '❄',
  highlightRanks: [1, 2],
  lowStockThreshold: 50,
  closedText: '럭키드로우가 마감됐어요',
  footerNote: '',
  boxTopMargin: 160,
  boxPadding: 32,
  fontFamily: 'paperlogy',
  badgeStyle: 'soft',
  highNoBorder: true,
  subBtnBg: '#dce9fb',
  subBtnFg: '#1f3a66',
  // 11/27 고객 확정: 홈페이지 주소를 안 써서 기본형으로 간다 (구매자 전용 QR 끔)
  secretPass: false,
}

const period = {
  // 테스트는 오늘부터 — 자료 반영·시연(11/27)까지 미리 열어 둔다
  test: { start: '2026-11-11', end: '2026-12-06' },
  rent: { start: '2026-12-07', end: '2026-12-08' },
}

// 견본 상품 — 배송 경품 없음(문의서 그대로)
const prizes = [
  ['스페셜 포토카드 세트', 5],
  ['아크릴 스탠드', 20],
  ['포토카드 2종', 80],
  ['스티커 세트', 150],
  ['엽서', 245],
]

const pass = {
  title: '입사 지원을 환영합니다',
  message:
    '럭키드로우에 참여해 주셔서 고마워요!\n아래 버튼으로 들어가 성훈이 기다리는 회사를 둘러보세요.',
  link_url: 'https://example.com/',
  link_label: '홈페이지 바로 가기',
  // 비워 둔다 — QR 은 위 링크 주소로 화면이 만든다 (주최자가 주소만 바꾸면 QR 도 따라 바뀐다)
  qr_text: '',
  qr_caption: '',
}

const q = (v) => `'${String(v).replace(/'/g, "''")}'`
const j = (v) => `${q(JSON.stringify(v))}::jsonb`

const sql = `
begin;

insert into public.slots (slug, name, service, plan, theme, event, period, luckydraw, limits, langs)
values (${q(SLUG)}, ${q('会いに来て—! · 성훈')}, 'luckydraw', 'free',
        ${j(theme)}, '{}'::jsonb, ${j(period)}, ${j(luckydraw)},
        '{"reading":0,"answerGen":0}'::jsonb, '{}')
on conflict (slug) do nothing;

-- 리허설로 시작한다 (기본값) — 행사 당일 주최자가 실운영으로 바꾼다
insert into public.luckydraw_settings (slug, display_mode, rehearsal)
values (${q(SLUG)}, 'both', true)
on conflict (slug) do nothing;

-- 상품은 비어 있을 때만 넣는다 (주최자가 고친 표를 덮지 않게)
insert into public.prizes (slug, rank, name, remaining)
select ${q(SLUG)}, v.rank, v.name, v.remaining
  from (values ${prizes.map(([n, r], i) => `(${i + 1}, ${q(n)}, ${r})`).join(', ')}) as v(rank, name, remaining)
 where not exists (select 1 from public.prizes where slug = ${q(SLUG)});

insert into public.luckydraw_pass_config (slug, title, message, link_url, link_label, qr_text, qr_caption)
values (${q(SLUG)}, ${q(pass.title)}, ${q(pass.message)}, ${q(pass.link_url)}, ${q(pass.link_label)},
        ${q(pass.qr_text)}, ${q(pass.qr_caption)})
on conflict (slug) do nothing;

commit;
`

if (!process.argv.includes('--apply')) {
  console.log(sql)
  console.log('\n(보여주기만 했어요 — 넣으려면 --apply)')
  process.exit(0)
}

if (!TOKEN || !REF) {
  console.error('.env.local 에 SUPABASE_ACCESS_TOKEN / VITE_SUPABASE_URL 이 필요해요')
  process.exit(1)
}

const res = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
  method: 'POST',
  headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' },
  body: JSON.stringify({ query: sql }),
})
const text = await res.text()
if (!res.ok) {
  console.error(`HTTP ${res.status} — ${text.slice(0, 600)}`)
  process.exit(1)
}
console.log(`만들었어요 → /${SLUG}  (관리: /${SLUG}/admin · 편집기: /theme-editor)`)
