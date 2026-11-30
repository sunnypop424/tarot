import { Plus, Trash2 } from 'lucide-react'

import { CATEGORIES } from '@/data/categories'
import { SPLASH_DURATION, SPLASH_SIZE, STICKER_MAX, tarotDisplay, type TarotDisplay, type TarotLook } from '@/data/tarot'
import { newSpecialId, SPECIAL_MAX, type SpecialCardDef } from '@/data/specialCards'
import { I18nField } from '@/admin/I18nField'
import type { Slot } from '@/types/slot'
import { CSS, Card, Field, SwatchColor } from '../editorUi'
import { ImageField } from '../ImageField'
import { StickerField } from '../StickerField'
import { WEBFONTS } from '@/data/fonts'

/**
 * 타로 **구성** — 켤 기본 운세·도감 (`src/data/tarot.ts`). 최고관리자만 정한다.
 *
 * 기본 운세를 전부 끄면 방문자에겐 주최자가 쓴 질문 타로만 남는다 — "우리 질문만 보여주고
 * 싶다" 는 요청이 이 스위치다.
 */
export function TarotMenuCard({ draft, patch }: { draft: Slot; patch: (change: Partial<TarotDisplay>) => void }) {
  const d = tarotDisplay(draft)
  const toggle = (id: string, on: boolean) =>
    patch({ hidden: on ? d.hidden.filter((h) => h !== id) : [...d.hidden, id] })
  const allOff = CATEGORIES.every((c) => d.hidden.includes(c.id))

  return (
    <Card title="메뉴 구성">
      <p style={{ margin: '0 0 13px', ...CSS.hint }}>
        방문자에게 보일 기본 운세예요. 끈 운세는 메뉴에서 빠지고 주소로 와도 안 열려요. 오늘·주간·월간을
        다 끄면 홈 탭이 빠지고 운세 탭이 첫 화면이 돼요.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))', gap: 9 }}>
        {CATEGORIES.map((c) => (
          <Check
            key={c.id}
            label={c.label}
            checked={!d.hidden.includes(c.id)}
            onChange={(on) => toggle(c.id, on)}
            data={`category-${c.id}`}
          />
        ))}
      </div>
      {allOff && (
        <p style={{ margin: '12px 0 0', ...CSS.hint, color: '#c2410c' }} data-tarot-only-questions>
          기본 운세를 다 껐어요 — 방문자에겐 주최자가 공개한 질문 타로만 보여요. 질문이 하나도 없으면 빈
          화면에 &quot;준비 중&quot; 안내만 떠요.
        </p>
      )}
      <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #eeeeee' }}>
        <Check label="카드 도감" checked={d.codex} onChange={(on) => patch({ codex: on })} data="codex" />
        <p style={{ margin: '6px 0 0', ...CSS.hint }}>끄면 도감 탭이 빠지고 카드 상세도 안 열려요.</p>
      </div>
      <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #eeeeee' }}>
        <Check label="질문 타로 결과에 키워드" checked={d.keywords} onChange={(on) => patch({ keywords: on })} data="question-keywords" />
        <p style={{ margin: '6px 0 0', ...CSS.hint }}>답 위에 뜨는 카드 키워드(희망·치유…)예요. 끄면 카드와 답만 나와요.</p>
      </div>
    </Card>
  )
}

/**
 * 특별 카드 — 78장 밖에 이 슬롯만 넣는 카드 (`src/data/specialCards.ts`).
 * 여기서 만들고(이름·기본 문구), 앞면 그림은 아래 「카드 앞면」 목록 맨 앞에 같이 뜬다.
 * 주최자는 관리 화면 「특별 카드」 에서 문구만 고친다.
 */
export function SpecialCardsCard({ draft, patch }: { draft: Slot; patch: (change: Partial<TarotDisplay>) => void }) {
  const list = tarotDisplay(draft).specials
  const set = (id: string, change: Partial<SpecialCardDef>) =>
    patch({ specials: list.map((s) => (s.id === id ? { ...s, ...change } : s)) })
  const add = () =>
    patch({ specials: [...list, { id: newSpecialId(), name: `특별 카드 ${list.length + 1}`, message: '' }] })
  const remove = (s: SpecialCardDef) => {
    if (!confirm(`「${s.name}」 을 지울까요? 주최자가 적은 문구는 남지만 방문자에겐 더 안 나와요.`)) return
    patch({ specials: list.filter((x) => x.id !== s.id) })
  }

  return (
    <Card
      title="특별 카드"
      note={`${list.length} / ${SPECIAL_MAX}`}
      right={
        <button type="button" style={CSS.ghostPill} disabled={list.length >= SPECIAL_MAX} onClick={add} data-special-add>
          <Plus size={13} strokeWidth={2.5} aria-hidden="true" />
          추가
        </button>
      }
    >
      <p style={{ margin: '0 0 13px', ...CSS.hint }}>
        이 행사만의 카드예요. 1장 뽑기(오늘·주간·월간·주제별 1장·예/아니오·질문 타로)에 다른 카드와 같은 확률로
        섞이고, 늘 정방향이에요. 3장 스프레드(AI 종합)와 AI 답변 생성엔 안 나와요. 앞면 그림은 아래 「카드
        앞면」 에서 올려요.
      </p>
      {list.length === 0 ? (
        <p style={{ margin: 0, ...CSS.hint }}>아직 없어요.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {list.map((s) => (
            <div key={s.id} data-special-def={s.id} style={{ display: 'flex', flexDirection: 'column', gap: 9, paddingBottom: 14, borderBottom: '1px solid #eeeeee' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Field label="카드 이름">
                    <input value={s.name} onChange={(e) => set(s.id, { name: e.target.value })} style={CSS.input} data-special-name />
                  </Field>
                </div>
                <button type="button" style={CSS.ghostPill} onClick={() => remove(s)} aria-label={`${s.name} 지우기`}>
                  <Trash2 size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
              <I18nField base={s.name} value={s.nameI18n} slot={draft} onChange={(v) => set(s.id, { nameI18n: v ?? undefined })} />
              <Field label="기본 문구" hint={`주최자가 문구를 안 적으면 이게 나가요. 파일명: ${s.id}`}>
                <textarea
                  value={s.message}
                  onChange={(e) => set(s.id, { message: e.target.value })}
                  rows={3}
                  style={{ ...CSS.input, height: 'auto', padding: 9, resize: 'vertical', fontFamily: 'inherit' }}
                  data-special-message
                />
              </Field>
              <I18nField base={s.message} value={s.messageI18n} rows={3} slot={draft} onChange={(v) => set(s.id, { messageI18n: v ?? undefined })} />
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

function Check({ label, checked, onChange, data }: { label: string; checked: boolean; onChange: (v: boolean) => void; data: string }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: '#505050', cursor: 'pointer' }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: 15, height: 15, accentColor: '#816bff', cursor: 'pointer' }}
        data-tarot-toggle={data}
      />
      {label}
    </label>
  )
}

/**
 * 스플래시 — 방문자가 들어올 때 잠깐 뜨는 포스터 (`src/components/Splash.tsx`).
 * 오른쪽 미리보기 화면에서 「스플래시」 를 고르면 고정으로 뜬다 (평소 미리보기엔 안 뜬다).
 */
export function SplashCard({ draft, patch }: { draft: Slot; patch: (change: Partial<TarotDisplay>) => void }) {
  const s = tarotDisplay(draft).splash
  const set = (change: Partial<typeof s>) => patch({ splash: { ...s, ...change } })

  return (
    <Card title="스플래시 화면">
      <p style={{ margin: '0 0 13px', ...CSS.hint }}>
        방문자가 처음 들어올 때 화면 전체를 덮는 포스터예요. 한 번 열면 같은 창에선 다시 안 뜨고, 누르면 바로
        넘어가요. 바탕(색·이미지) 위에 가운데 이미지가 얹혀요 — 포스터 한 장만 올려도, 바탕 그림 + 로고 조합으로도
        돼요. 가운데 이미지와 바탕 이미지가 둘 다 없으면 스플래시도 없어요. 미리보기 화면에서 「스플래시」 를 고르면
        확인할 수 있어요.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Field label="가운데 이미지">
            <ImageField slug={draft.slug} label="가운데 이미지" name="splash" value={s.image} onChange={(v) => set({ image: v })} thumbW={52} thumbH={78} hint="포스터나 로고를 올려요. 폭 1080px · WebP 로 줄여 올리면 빨리 떠요." />
          </Field>
          <Field label="바탕 이미지">
            <ImageField slug={draft.slug} label="바탕 이미지" name="splash-bg" value={s.bgImage} onChange={(v) => set({ bgImage: v })} thumbW={52} thumbH={78} hint="화면을 늘 꽉 채워요(가장자리가 잘릴 수 있어요). 없으면 바탕색만 깔려요." />
          </Field>
          <div data-splash-bgcolor>
            <SwatchColor
              label="바탕색"
              hint={s.bgColor ? '가운데 이미지 바깥 자리를 채워요.' : '비워 두면 테마 배경색을 따라가요.'}
              value={s.bgColor ?? draft.theme.colors.canvas}
              onChange={(v) => set({ bgColor: v || null })}
            />
            {s.bgColor && (
              <button type="button" style={{ ...CSS.ghostPill, marginTop: 6 }} onClick={() => set({ bgColor: null })} data-splash-bgcolor-reset>
                테마 배경색 따르기
              </button>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Field label="가운데 이미지 채우기">
            <select value={s.fit} onChange={(e) => set({ fit: e.target.value as typeof s.fit })} style={CSS.select} data-splash-fit>
              <option value="contain">화면 안에 통째로 (크기 조절)</option>
              <option value="cover">화면 꽉 채우기 (가장자리 잘림)</option>
            </select>
          </Field>
          <Field label={`크기 — 화면의 ${s.size}%`} hint={s.fit === 'cover' ? '꽉 채우기에선 크기를 안 써요.' : '폭·높이 둘 다 이 비율 안에 들어가요.'}>
            <input type="range" min={SPLASH_SIZE.min} max={SPLASH_SIZE.max} step={5} value={s.size} disabled={s.fit === 'cover'} onChange={(e) => set({ size: Number(e.target.value) })} style={CSS.range} data-splash-size />
          </Field>
          <Field label={`보여 줄 시간 — ${s.duration}초`}>
            <input type="range" min={SPLASH_DURATION.min} max={SPLASH_DURATION.max} step={0.5} value={s.duration} onChange={(e) => set({ duration: Number(e.target.value) })} style={CSS.range} data-splash-duration />
          </Field>
        </div>
      </div>
    </Card>
  )
}

/**
 * 꾸미기 — 로고 둘레 스티커(`DecorStickers`) + 테두리 느낌(`src/styles/look.css`).
 * 포스터가 아기자기한 슬롯이 흰 판·얇은 선 그대로면 밋밋하다 — 포스터 캐릭터를 귀퉁이에 앉히고
 * 판·카드·버튼을 손그림 테두리로 바꾼다. 색은 위 테마 색(글자색 = 선, 테두리색 = 띠)을 따른다.
 */
export function DecorCard({ draft, patch }: { draft: Slot; patch: (change: Partial<TarotDisplay>) => void }) {
  const d = tarotDisplay(draft)
  return (
    <Card title="꾸미기" note={`스티커 ${d.stickers.length} / ${STICKER_MAX}`}>
      <p style={{ margin: '0 0 13px', ...CSS.hint }}>
        포스터 캐릭터 같은 작은 그림을 로고 둘레에 붙여요 — 질문 목록 위엔 네 귀퉁이(다섯·여섯째는 양옆), 뽑기·결과
        화면엔 앞의 두 장이 로고 양옆에 앉아요. 배경이 투명한 PNG 로 올려 주세요. 로고 자리 히어로가 있는 슬롯(기본
        운세를 다 끈 슬롯)에서 보여요.
      </p>
      <StickerField
        slug={draft.slug}
        label="스티커"
        value={d.stickers}
        onChange={(next) => patch({ stickers: next.slice(0, STICKER_MAX) })}
        hint="순서대로 왼쪽 위 → 오른쪽 위 → 왼쪽 아래 → 오른쪽 아래 자리에 앉아요."
      />
      <div style={{ marginTop: 14 }}>
        <Field label="테두리 느낌" hint="동화책은 판·카드·버튼에 글자색 선과 테두리색 띠를 둘러요.">
          <select value={d.look} onChange={(e) => patch({ look: e.target.value as TarotLook })} style={CSS.select} data-tarot-look>
            <option value="plain">기본 (얇은 선)</option>
            <option value="storybook">동화책 (손그림 테두리)</option>
          </select>
        </Field>
      </div>
      <div style={{ marginTop: 14 }}>
        <Field label="덱 카드 크기" hint="뽑기 화면에 펼치는 카드 뒷면 크기예요. 크게 하면 줄끼리 더 겹쳐서 덱 높이는 거의 그대로예요.">
          <select value={d.deckSize} onChange={(e) => patch({ deckSize: e.target.value as TarotDisplay['deckSize'] })} style={CSS.select} data-deck-size>
            <option value="normal">기본</option>
            <option value="large">크게 (질문 목록 카드와 같은 크기)</option>
          </select>
        </Field>
      </div>
      <div style={{ marginTop: 14 }}>
        <Field label="화면 아래 크레딧" hint="「타로는 재미와 성찰을 위한 것이에요.」 밑에 작게 나와요. 줄을 바꾸면 화면에서도 바뀌어요.">
          <textarea
            value={d.credit}
            rows={2}
            onChange={(e) => patch({ credit: e.target.value })}
            style={{ ...CSS.input, height: 'auto', padding: 9, resize: 'vertical', fontFamily: 'inherit' }}
            placeholder={'그림 : 작가 이름 (@계정)\npresent by.주최'}
            data-tarot-credit
          />
        </Field>
      </div>
    </Card>
  )
}

/**
 * 저장 이미지 문구 — 질문 타로 결과를 「이미지로 저장」 할 때 머리·꼬리에 들어가는 글
 * (`src/screens/questionCard.ts`). 해시태그·주최 표기 같은 행사 문구다.
 */
export function SaveImageCard({ draft, patch }: { draft: Slot; patch: (change: Partial<TarotDisplay>) => void }) {
  const s = tarotDisplay(draft).saveImage
  const set = (change: Partial<typeof s>) => patch({ saveImage: { ...s, ...change } })
  const area = { ...CSS.input, height: 'auto', padding: 9, resize: 'vertical', fontFamily: 'inherit' } as const
  return (
    <Card title="저장 이미지 문구">
      <p style={{ margin: '0 0 13px', ...CSS.hint }}>
        질문 타로 결과를 이미지로 저장할 때 맨 위·맨 아래에 들어가요. 그 사이엔 질문 → 카드 → 답이 화면과 같은
        색·테두리·스티커로 그려져요. 줄을 바꾸면 이미지에서도 바뀌어요. 머리글을 비우면 로고(없으면 행사명)가 와요.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', gap: 12 }}>
        <Field label="머리글" hint="크고 굵게 · 세 줄까지">
          <textarea value={s.header} rows={3} onChange={(e) => set({ header: e.target.value })} style={area} placeholder={'디노팬이라면...운수대통!\n#오늘의딘세'} data-save-header />
        </Field>
        <Field label="머리글 글꼴" hint="동화책 테두리 슬롯이면 로고 글씨처럼 테두리·그림자가 붙어요. # 으로 시작하는 줄은 해시태그 꼬리표로 그려요.">
          <select value={s.font} onChange={(e) => set({ font: e.target.value })} style={CSS.select} data-save-font>
            <option value="">본문과 같은 글꼴</option>
            {Object.entries(WEBFONTS).map(([id, f]) => (
              <option key={id} value={id}>
                {f.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="꼬리글" hint="작게 · 세 줄까지">
          <textarea value={s.footer} rows={3} onChange={(e) => set({ footer: e.target.value })} style={area} placeholder={'#찬란한_디노의_여정\npresent by.love for dino'} data-save-footer />
        </Field>
      </div>
    </Card>
  )
}
