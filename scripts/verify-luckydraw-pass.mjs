/**
 * 럭드 **구매자 전용 페이지** 검증 — "안 되는 것" 을 실제로 찔러본다 (`0048_luckydraw_pass.sql`).
 *
 *   node scripts/verify-luckydraw-pass.mjs
 *
 *  - 옵션을 **안 켠 슬롯**에선 발급이 null — 다른 슬롯은 아무것도 안 바뀐다
 *  - anon 은 내용(config)·패스 목록을 **직접 못 읽는다**
 *  - anon 은 일반 슬롯에서 **발급 못 한다** (스태프만)
 *  - 없는 batch 로는 발급 못 한다 (아무 uuid 로 패스를 찍어내지 못한다)
 *  - 같은 batch 는 같은 토큰 (화면을 다시 그려도 QR 이 안 바뀐다)
 *  - 처음 연 기기만 다시 열 수 있다 — 다른 기기는 `used`
 *  - 틀린 토큰은 `missing`, 옵션을 끄면 이미 나간 패스도 `missing`
 *
 * 검증용 슬롯 둘을 만들었다 지운다 (`pass-verify`, `pass-verify-off`). 다른 슬롯은 안 만진다.
 */
import { readFileSync } from 'node:fs'

const env = {}
for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
  const m = /^([A-Z_]+)=(.*)$/.exec(line.trim())
  if (m) env[m[1]] = m[2]
}

const URL_ = env.VITE_SUPABASE_URL
const ANON = env.VITE_SUPABASE_ANON_KEY
const ON = 'pass-verify'
const OFF = 'pass-verify-off'

let failed = 0
const check = (name, ok, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`)
}

const auth = await fetch(`${URL_}/auth/v1/token?grant_type=password`, {
  method: 'POST',
  headers: { apikey: ANON, 'content-type': 'application/json' },
  body: JSON.stringify({ email: 'owner@example.com', password: env.SEED_PASSWORD ?? 'tarot1234' }),
})
if (!auth.ok) {
  console.error('최고관리자 로그인 실패 — SEED_PASSWORD 를 확인하세요')
  process.exit(1)
}
const { access_token } = await auth.json()
const OWNER = { apikey: ANON, authorization: `Bearer ${access_token}`, 'content-type': 'application/json' }
const ANONH = { apikey: ANON, 'content-type': 'application/json' }

const rest = (path, init = {}) => fetch(`${URL_}/rest/v1/${path}`, init)
const rpc = async (name, body, headers = OWNER) => {
  const r = await rest(`rpc/${name}`, { method: 'POST', headers, body: JSON.stringify(body) })
  const text = await r.text()
  let data = null
  try {
    data = JSON.parse(text)
  } catch {
    data = text
  }
  return { ok: r.ok, status: r.status, data }
}

async function cleanup() {
  for (const s of [ON, OFF]) await rest(`slots?slug=eq.${s}`, { method: 'DELETE', headers: OWNER })
}
await cleanup()

try {
  // ── 준비: 켠 슬롯 / 안 켠 슬롯 ──
  for (const [slug, on] of [[ON, true], [OFF, false]]) {
    const r = await rest('slots', {
      method: 'POST',
      headers: { ...OWNER, prefer: 'return=minimal' },
      body: JSON.stringify({
        slug,
        name: '구매자 패스 검증',
        service: 'luckydraw',
        period: {},
        theme: { colors: {}, shape: {}, assets: {} },
        event: {},
        luckydraw: { secretPass: on },
      }),
    })
    check(`슬롯을 만든다 (${slug})`, r.ok, r.ok ? '' : await r.text())
    await rest('luckydraw_settings', {
      method: 'POST',
      headers: { ...OWNER, prefer: 'return=minimal' },
      body: JSON.stringify({ slug, rehearsal: true }),
    })
    await rest('prizes', {
      method: 'POST',
      headers: { ...OWNER, prefer: 'return=minimal' },
      body: JSON.stringify({ slug, rank: 1, name: '견본', remaining: 10 }),
    })
    await rest('luckydraw_pass_config', {
      method: 'POST',
      headers: { ...OWNER, prefer: 'return=minimal' },
      body: JSON.stringify({ slug, title: '비밀', link_url: 'https://example.com/', qr_text: 'SECRET-QR' }),
    })
  }

  // ── 추첨 ──
  const d1 = await rpc('draw_prizes', { target: ON, draw_count: 1 })
  const d2 = await rpc('draw_prizes', { target: OFF, draw_count: 1 })
  check('추첨이 된다', d1.ok && d2.ok, JSON.stringify(d1.data).slice(0, 120))
  const batch = d1.data.batchId

  // ── 옵션을 안 켠 슬롯 ──
  const off = await rpc('luckydraw_pass_issue', { target: OFF, batch: d2.data.batchId })
  check('안 켠 슬롯에선 발급이 null', off.ok && off.data === null, JSON.stringify(off.data))

  // ── anon 직접 읽기 ──
  const cfg = await rest(`luckydraw_pass_config?slug=eq.${ON}&select=*`, { headers: ANONH })
  const cfgRows = cfg.ok ? await cfg.json() : []
  check('anon 은 내용을 직접 못 읽는다', cfgRows.length === 0, `${cfg.status} ${JSON.stringify(cfgRows).slice(0, 80)}`)

  // ── anon 발급 ──
  const anonIssue = await rpc('luckydraw_pass_issue', { target: ON, batch }, ANONH)
  check('anon 은 발급 못 한다', !anonIssue.ok, `${anonIssue.status}`)

  // ── 없는 batch ──
  const fake = await rpc('luckydraw_pass_issue', { target: ON, batch: crypto.randomUUID() })
  check('없는 추첨으론 발급 못 한다', !fake.ok, `${fake.status}`)

  // ── 발급 · 같은 batch 같은 토큰 ──
  const a = await rpc('luckydraw_pass_issue', { target: ON, batch })
  const b = await rpc('luckydraw_pass_issue', { target: ON, batch })
  const token = a.data
  check('스태프는 발급한다', a.ok && typeof token === 'string' && token.length >= 32, String(token))
  check('같은 추첨은 같은 토큰', b.data === token)

  const passes = await rest(`luckydraw_passes?slug=eq.${ON}&select=*`, { headers: ANONH })
  const passRows = passes.ok ? await passes.json() : []
  check('anon 은 패스 목록을 못 읽는다', passRows.length === 0, `${passes.status}`)

  // ── 열기 ──
  const wrong = await rpc('luckydraw_pass_open', { target: ON, tok: 'x'.repeat(64), subj: 'dev-a' }, ANONH)
  check('틀린 토큰은 missing', wrong.data?.ok === false && wrong.data?.reason === 'missing')

  const otherSlot = await rpc('luckydraw_pass_open', { target: OFF, tok: token, subj: 'dev-a' }, ANONH)
  check('다른 슬롯 주소로는 못 연다', otherSlot.data?.ok === false)

  const first = await rpc('luckydraw_pass_open', { target: ON, tok: token, subj: 'dev-a' }, ANONH)
  check(
    '처음 연 기기는 내용을 받는다',
    first.data?.ok === true && first.data?.qrText === 'SECRET-QR' && first.data?.linkUrl === 'https://example.com/',
    JSON.stringify(first.data).slice(0, 120)
  )
  const again = await rpc('luckydraw_pass_open', { target: ON, tok: token, subj: 'dev-a' }, ANONH)
  check('같은 기기는 다시 열린다', again.data?.ok === true)
  const stolen = await rpc('luckydraw_pass_open', { target: ON, tok: token, subj: 'dev-b' }, ANONH)
  check('다른 기기는 used', stolen.data?.ok === false && stolen.data?.reason === 'used')

  // ── 옵션을 끄면 ──
  await rest(`slots?slug=eq.${ON}`, {
    method: 'PATCH',
    headers: { ...OWNER, prefer: 'return=minimal' },
    body: JSON.stringify({ luckydraw: { secretPass: false } }),
  })
  const closed = await rpc('luckydraw_pass_open', { target: ON, tok: token, subj: 'dev-a' }, ANONH)
  check('옵션을 끄면 나간 패스도 닫힌다', closed.data?.ok === false)
} finally {
  await cleanup()
}

console.log(failed ? `\n✗ ${failed}개 실패` : '\n전부 통과')
process.exit(failed ? 1 : 0)
