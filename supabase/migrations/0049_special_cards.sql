-- 타로 — **슬롯 구성**(켤 기본 운세·도감) + **특별 카드**(78장 밖에 슬롯이 직접 넣는 카드)
--
-- slots.tarot = {hidden?: [카테고리 id], codex?: bool, specials?: [...]} — src/data/tarot.ts.
-- 비어 있으면({}) 전부 켜진 지금 그대로다. 최고관리자만 쓴다(slots 의 기존 정책).
--
-- 특별 카드는 역할이 둘로 갈린다 (src/data/specialCards.ts 머리말):
--   - 최고관리자: 카드를 만들고 지운다 — 이름·앞면 그림·기본 문구  →  slots.tarot.specials
--   - 주최자:     그 카드의 **문구만** 고친다                         →  special_card_texts
--
-- ── 왜 테이블을 나누나 ─────────────────────────────
-- 슬롯 편집기는 **초안을 통째로 저장**한다(slots upsert). 주최자 문구가 slots 행 안에 있으면
-- 최고관리자가 편집기를 열어둔 사이 주최자가 고친 문구를, 편집기 저장이 옛 값으로 덮는다.
-- 행이 다르면 서로의 저장이 서로를 못 건드린다. 주최자는 slots 에 쓰기 권한도 없다(0001).
--
-- ── 방문자는 읽기만 ────────────────────────────────
-- 문구는 방문자 화면에 그대로 나가는 공개 값이라 anon 이 읽는다. 다만 **열린 슬롯 것만** —
-- 정책이 slots 를 서브쿼리로 보는데, 그 서브쿼리에도 slots 의 RLS(slot_open, 0005)가 걸려서
-- 기간이 끝난 슬롯의 문구는 행 자체가 안 보인다.
--
-- AI 는 이 표를 안 읽는다(아직) — 특별 카드는 AI 경로에 안 나온다 (SPECIAL_IN_AI).

-- ══ 1. 슬롯 구성 · 카드 정의 (최고관리자) ═════════
alter table public.slots add column if not exists tarot jsonb not null default '{}'::jsonb;

comment on column public.slots.tarot is
  '타로 구성 {hidden?, codex?, specials?: [{id, name, nameI18n?, message, messageI18n?}]} — 최고관리자만 쓴다 (src/data/tarot.ts)';

-- ══ 2. 카드 문구 (주최자) ══════════════════════════
create table if not exists public.special_card_texts (
  slug text not null references public.slots(slug) on update cascade on delete cascade,
  card_id text not null,
  -- {message?, messageI18n?, aspects?, aspectsI18n?} — 전부 비어도 된다 (비면 기본 문구)
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (slug, card_id)
);

alter table public.special_card_texts enable row level security;

drop policy if exists "anyone reads open slot special texts" on public.special_card_texts;
create policy "anyone reads open slot special texts" on public.special_card_texts for select
  using (exists (select 1 from public.slots s where s.slug = special_card_texts.slug));

-- using 과 with check 를 둘 다 건다 — using 만 걸면 남의 슬롯으로 slug 를 바꿔 넣을 수 있다
drop policy if exists "managers manage special texts" on public.special_card_texts;
create policy "managers manage special texts" on public.special_card_texts for all
  using (public.manages_slot(slug)) with check (public.manages_slot(slug));

drop policy if exists "owner manages special texts" on public.special_card_texts;
create policy "owner manages special texts" on public.special_card_texts for all
  using (public.is_owner()) with check (public.is_owner());

grant select on public.special_card_texts to anon, authenticated;
grant insert, update, delete on public.special_card_texts to authenticated;

drop trigger if exists special_card_texts_touch on public.special_card_texts;
create trigger special_card_texts_touch before update on public.special_card_texts
  for each row execute function public.touch_updated_at();
