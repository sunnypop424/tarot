/**
 * 2026 쭌카(galaxy-123) — **박스 위에서 강아지가 빼꼼.**
 *
 *   node scripts/seed-galaxy-dog.mjs <강아지.png>          ← 넣을 값을 보여만 준다
 *   node scripts/seed-galaxy-dog.mjs <강아지.png> --apply  ← 그림을 올리고 박스 위 그림 설정만 바꾼다
 *
 * 배경이 아니라 `luckydraw.boxTopImage` 다 — 박스를 따라 움직이고, 아래 끝이 박스 뒤로
 * 조금 숨어 박스 너머로 고개를 내민 것처럼 보인다. 그림(450×305 투명 PNG)은 아랫변이 잘려
 * 있어 그대로 박스 윗변에 걸치면 된다. 배경 로고(GALAXY EXPRESS★123)와 살짝 겹쳐도 된다고
 * 해서 박스 오른쪽에 둔다 — 가운데면 로고 한가운데를 덮는다.
 *
 * **boxTopImage* 네 칸 + 박스 배경색(theme.colors.surface → 흰색)만 바꾼다** — 편집기에서
 * 고친 다른 값(drawLabel 등)은 그대로 둔다. 박스 배경은 반투명 크림이라 파란 배경이 비쳐
 * 푸르스름했다 — 흰 강아지가 박스와 이어지게 불투명 흰색으로.
 */
import { readFileSync } from 'node:fs'

const env = {}
for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
  const m = /^([A-Z_]+)=(.*)$/.exec(line.trim())
  if (m) env[m[1]] = m[2]
}
const URL_ = env.VITE_SUPABASE_URL
const ANON = env.VITE_SUPABASE_ANON_KEY
const SLUG = 'galaxy-123'

const IMAGE = process.argv.slice(2).find((a) => !a.startsWith('--'))
if (!IMAGE) {
  console.error('강아지 PNG 경로를 주세요')
  process.exit(1)
}
const IMAGE_PATH = `${SLUG}/box-top.png`
// 같은 경로에 다시 올리면 CDN·브라우저가 옛 그림을 내준다 — 버전을 붙인다
const IMAGE_URL = `${URL_}/storage/v1/object/public/slots/${IMAGE_PATH}?v=${Date.now().toString(36)}`

const patchLd = {
  boxTopImage: IMAGE_URL,
  // 박스 폭의 21% (iPad 가로 480px 박스에서 101×68) — 처음 30% 였는데 사용자 요청으로 30% 줄임 (12/2)
  boxTopImageWidth: 21,
  // 오른쪽으로 — 그림 가운데가 박스 가운데에서 박스 폭의 25% 만큼
  boxTopImageX: 25,
  // 아래 끝 14px 을 박스 뒤로 — 빼꼼 (폭 30% 일 때 20px 이던 것을 그림과 같은 비율로 줄임)
  boxTopImageY: 14,
}

// 박스 배경 — 불투명 흰색
const BOX_BG = '#FFFFFF'

if (!process.argv.includes('--apply')) {
  console.log(JSON.stringify({ ...patchLd, surface: BOX_BG }, null, 2))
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
const H = { apikey: ANON, authorization: `Bearer ${access_token}` }

const up = await fetch(`${URL_}/storage/v1/object/slots/${IMAGE_PATH}`, {
  method: 'POST',
  headers: { ...H, 'content-type': 'image/png', 'x-upsert': 'true' },
  body: readFileSync(IMAGE),
})
if (!up.ok) {
  console.error(`그림 업로드 실패 — HTTP ${up.status} ${await up.text()}`)
  process.exit(1)
}

const [row] = await (await fetch(`${URL_}/rest/v1/slots?slug=eq.${SLUG}&select=luckydraw,theme`, { headers: H })).json()
if (!row) {
  console.error(`슬롯 ${SLUG} 가 없어요`)
  process.exit(1)
}
const patch = await fetch(`${URL_}/rest/v1/slots?slug=eq.${SLUG}`, {
  method: 'PATCH',
  headers: { ...H, 'content-type': 'application/json', prefer: 'return=minimal' },
  body: JSON.stringify({
    luckydraw: { ...(row.luckydraw ?? {}), ...patchLd },
    theme: { ...row.theme, colors: { ...(row.theme?.colors ?? {}), surface: BOX_BG } },
  }),
})
if (!patch.ok) {
  console.error(`슬롯 수정 실패 — HTTP ${patch.status} ${await patch.text()}`)
  process.exit(1)
}
console.log(`강아지 올림 → /${SLUG}`)
