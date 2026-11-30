import { LOGO_KINDS, type LogoKind, type LogoSlot } from '@/data/logo'
import { DEVICE_KINDS } from '@/lib/device'
import type { Slot } from '@/types/slot'
import { CSS, Field } from '../editorUi'
import { ImageField } from '../ImageField'

/**
 * 로고 세 벌(가로형·세로형·심볼형) + 화면별로 어느 걸 쓸지 (`src/data/logo.ts`).
 *
 * 가로형 칸은 원래 있던 「로고」 칸이 그대로 맡는다 — 옛 슬롯은 손대지 않아도 지금 그대로다.
 * 어느 기기에서 무엇이 나오는지는 오른쪽 미리보기의 기기를 바꿔 가며 확인한다
 * (미리보기는 고른 기기를 앱에 직접 알려 준다 — `slot/preview.ts`).
 */
export function LogoExtra({
  draft,
  patchAsset,
}: {
  draft: Slot
  patchAsset: (key: string, value: unknown) => void
}) {
  const a = draft.theme.assets
  const use = a.logoUse ?? {}
  const has: Record<LogoKind, boolean> = {
    horizontal: Boolean(a.logo),
    vertical: Boolean(a.logoVertical),
    symbol: Boolean(a.logoSymbol),
  }
  const setUse = (slot: LogoSlot, kind: LogoKind) => patchAsset('logoUse', { ...use, [slot]: kind })

  return (
    <div data-logo-set style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 14, borderTop: '1px solid #eeeeee' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Field label="세로형 로고">
            <ImageField slug={draft.slug} label="세로형 로고" name="logo-vertical" value={a.logoVertical ?? null} onChange={(v) => patchAsset('logoVertical', v)} hint="심볼 아래 글자처럼 위아래로 긴 로고예요." />
          </Field>
          <Field label="세로형 높이 (px)">
            <input type="number" min={24} max={240} value={a.logoVerticalHeight ?? 96} onChange={(e) => patchAsset('logoVerticalHeight', Number(e.target.value))} style={CSS.input} data-logo-height="vertical" />
          </Field>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Field label="심볼형 로고">
            <ImageField slug={draft.slug} label="심볼형 로고" name="logo-symbol" value={a.logoSymbol ?? null} onChange={(v) => patchAsset('logoSymbol', v)} hint="글자 없는 마크만 있는 로고예요." />
          </Field>
          <Field label="심볼형 높이 (px)">
            <input type="number" min={16} max={160} value={a.logoSymbolHeight ?? 56} onChange={(e) => patchAsset('logoSymbolHeight', Number(e.target.value))} style={CSS.input} data-logo-height="symbol" />
          </Field>
        </div>
      </div>

      <div>
        <span style={CSS.label}>화면별로 쓸 로고</span>
        <p style={{ margin: '4px 0 10px', ...CSS.hint }}>
          고른 로고를 안 올렸으면 다른 로고로 대신해요(가로형 → 세로형 → 심볼형). 상단 메뉴 막대에서는 높이 40px까지만 커져요.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: '8px 10px', alignItems: 'center', maxWidth: 420 }}>
          <span />
          <span style={CSS.label}>세로 화면</span>
          <span style={CSS.label}>가로 화면</span>
          {DEVICE_KINDS.map((d) => (
            <Row key={d.id} label={d.label}>
              {(['portrait', 'landscape'] as const).map((o) => {
                const slot = `${d.id}-${o}` as LogoSlot
                const value = use[slot] ?? 'horizontal'
                return (
                  <select key={o} value={value} onChange={(e) => setUse(slot, e.target.value as LogoKind)} style={{ ...CSS.select, height: 30 }} data-logo-use={slot}>
                    {LOGO_KINDS.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.label}
                        {has[k.id] ? '' : ' (안 올림)'}
                      </option>
                    ))}
                  </select>
                )
              })}
            </Row>
          ))}
        </div>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <span style={{ fontSize: 12.5, color: '#505050' }}>{label}</span>
      {children}
    </>
  )
}
