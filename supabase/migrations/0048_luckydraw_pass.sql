-- 럭키드로우 — **구매자 전용 비밀 페이지** (추가 옵션, 슬롯별로 켠다)
--
-- 시작은 한 고객의 요청이었다: "럭드 구매자에게만 휴대폰 번호를 받아 카톡채널로 링크+QR 을
-- 자동 발송하고 싶다". 알림톡은 사업자 비즈니스 채널 + 템플릿 심사가 조건이라 개인 채널로는
-- 안 된다. 대신 **추첨 1건마다 일회용 QR** 을 결과 화면(부스 태블릿)에 띄우고, 구매자가 자기
-- 폰으로 찍으면 주최자가 정해 둔 링크·QR 이 담긴 비밀 페이지가 열린다. 번호를 안 받는다.
--
-- ── 무엇을 지키나 ──────────────────────────────────
--  1. **추첨 안 한 사람은 못 연다.** 패스는 스태프(로그인)만 발급하고, 발급하려면 그 슬롯의
--     draw_logs 에 실제 batch 가 있어야 한다. anon 은 발급 함수를 못 통과한다(체험 슬롯 제외).
--  2. **찍은 한 사람만 연다.** 처음 연 기기(visitor id)에 묶인다. 같은 폰은 새로고침해도 다시
--     열리고, QR 을 찍어 남에게 넘긴 주소는 다른 기기에서 막힌다.
--  3. **내용은 anon 이 직접 못 읽는다.** 설정 테이블엔 anon 정책이 없고, 유효한 토큰을 든
--     `luckydraw_pass_open` 만 내용을 돌려준다.
--  4. **켠 슬롯에만 존재한다.** `slots.luckydraw->>'secretPass'` 가 true 인 슬롯에서만
--     발급된다 — 최고관리자가 편집기에서 켜는 유료 옵션이고, 다른 슬롯은 아무것도 안 바뀐다.
--
-- `draw_prizes`(0007)는 **건드리지 않는다.** 추첨이 끝난 뒤 화면이 batchId 로 따로 발급한다 —
-- 추첨 핵심 경로에 옵션 기능을 끼워 넣으면 그 옵션이 고장날 때 추첨까지 같이 멈춘다.
--
-- ── 거절은 값으로 ──────────────────────────────────
-- open 은 anon 이 부르는 함수라 `ok:false` + 이유로 돌려준다 (CLAUDE.md 0023 규칙과 같은 결 —
-- 여긴 카운터가 없어 되감김 문제는 없지만, 화면이 사유별로 다른 안내를 해야 해서 값이 편하다).

-- ══ 1. 내용 (주최자가 적는다) ══════════════════════
create table if not exists public.luckydraw_pass_config (
  slug text primary key references public.slots(slug) on update cascade on delete cascade,
  title text not null default '',
  message text not null default '',
  -- 버튼으로 여는 주소 (게임회사 홈페이지 등)
  link_url text not null default '',
  link_label text not null default '',
  /*
   * 페이지에 띄울 QR 의 **내용**(주소·문구). 이미지를 올리지 않고 화면이 그린다 —
   * 주최자는 Storage 에 못 올린다(0002, photocard/Cards.tsx 주석). 그 정책을 여는 대신
   * QR 은 내용만 받으면 되는 물건이라는 점을 쓴다.
   */
  qr_text text not null default '',
  qr_caption text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.luckydraw_pass_config enable row level security;

drop policy if exists "managers manage pass config" on public.luckydraw_pass_config;
create policy "managers manage pass config" on public.luckydraw_pass_config for all
  using (public.manages_slot(slug)) with check (public.manages_slot(slug));
drop policy if exists "owner manages pass config" on public.luckydraw_pass_config;
create policy "owner manages pass config" on public.luckydraw_pass_config for all
  using (public.is_owner()) with check (public.is_owner());

grant select, insert, update, delete on public.luckydraw_pass_config to authenticated;

-- ══ 2. 발급된 패스 (추첨 1건 = 1장) ═══════════════
create table if not exists public.luckydraw_passes (
  id uuid primary key default gen_random_uuid(),
  slug text not null references public.slots(slug) on update cascade on delete cascade,
  -- 한 번의 뽑기(draw_prizes 의 batchId). unique 라 같은 추첨으로 두 장이 안 나온다
  batch_id uuid not null unique,
  -- 주소에 실리는 비밀. uuid 두 개 = 244bit 무작위 — 맞혀서 여는 건 성립하지 않는다
  token text not null unique,
  rehearsal boolean not null default false,
  created_at timestamptz not null default now(),
  opened_at timestamptz,
  -- 처음 연 기기 (src/lib/visitor.ts 의 익명 id)
  opened_by text
);
create index if not exists luckydraw_passes_slug_idx on public.luckydraw_passes (slug, created_at desc);

alter table public.luckydraw_passes enable row level security;

-- 주최자는 **현황만 읽는다**(몇 장 나갔고 몇 장 열렸나). 쓰기는 아래 함수만 한다
drop policy if exists "managers read passes" on public.luckydraw_passes;
create policy "managers read passes" on public.luckydraw_passes for select
  using (public.manages_slot(slug));
drop policy if exists "owner manages passes" on public.luckydraw_passes;
create policy "owner manages passes" on public.luckydraw_passes for all
  using (public.is_owner()) with check (public.is_owner());

grant select on public.luckydraw_passes to authenticated;

-- ══ 3. 발급 (스태프) ══════════════════════════════
--
-- 결과 화면이 추첨 직후 부른다. 같은 batch 로 다시 불러도 **같은 토큰**이 돌아온다
-- (화면을 다시 그려도 QR 이 바뀌지 않는다).
--
-- 내용이 비어 있으면 null — 화면은 QR 을 안 그린다. 빈 페이지로 안내하는 것보다 낫다.
create or replace function public.luckydraw_pass_issue(target text, batch uuid)
  returns text
  language plpgsql security definer set search_path = public
as $$
declare
  tok text;
  reh boolean;
begin
  if not (public.is_owner() or public.manages_slot(target)) then
    raise exception '이 슬롯의 발급 권한이 없어요' using errcode = '42501';
  end if;

  -- 옵션을 켠 슬롯에서만 (서버가 한 번 더 본다 — 화면 판정만 믿지 않는다)
  if not exists (
    select 1 from public.slots s
     where s.slug = target and coalesce((s.luckydraw->>'secretPass')::boolean, false)
  ) then
    return null;
  end if;

  if not exists (
    select 1 from public.luckydraw_pass_config c
     where c.slug = target and (c.link_url <> '' or c.qr_text <> '')
  ) then
    return null;
  end if;

  -- **실제로 있었던 추첨에만** — 아무 uuid 나 넣어 패스를 찍어내지 못하게
  select bool_or(d.rehearsal) into reh
    from public.draw_logs d where d.slug = target and d.batch_id = batch;
  if reh is null then
    raise exception '추첨 기록을 찾을 수 없어요' using errcode = 'P0001';
  end if;

  select p.token into tok from public.luckydraw_passes p where p.batch_id = batch and p.slug = target;
  if found then return tok; end if;

  insert into public.luckydraw_passes (slug, batch_id, token, rehearsal)
  values (
    target, batch,
    replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
    reh
  )
  on conflict (batch_id) do nothing;

  select p.token into tok from public.luckydraw_passes p where p.batch_id = batch and p.slug = target;
  return tok;
end;
$$;

revoke execute on function public.luckydraw_pass_issue(text, uuid) from public;
-- anon: 체험 슬롯의 스태프 화면이 로그인 없이 돈다 (0038 과 같은 판단 — 첫 줄이 권한 검사다)
grant execute on function public.luckydraw_pass_issue(text, uuid) to anon, authenticated, service_role;

-- ══ 4. 열기 (구매자) ══════════════════════════════
create or replace function public.luckydraw_pass_open(target text, tok text, subj text)
  returns jsonb
  language plpgsql security definer set search_path = public
as $$
declare
  p public.luckydraw_passes;
  c public.luckydraw_pass_config;
begin
  if coalesce(subj, '') = '' or length(subj) > 64 or coalesce(tok, '') = '' or length(tok) > 128 then
    return jsonb_build_object('ok', false, 'reason', 'missing');
  end if;

  select * into p from public.luckydraw_passes where slug = target and token = tok for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'missing');
  end if;

  -- 옵션이 꺼졌으면 이미 나간 패스도 닫는다 (최고관리자가 끈 이유가 있다)
  if not exists (
    select 1 from public.slots s
     where s.slug = target and coalesce((s.luckydraw->>'secretPass')::boolean, false)
  ) then
    return jsonb_build_object('ok', false, 'reason', 'missing');
  end if;

  if p.opened_by is null then
    update public.luckydraw_passes set opened_at = now(), opened_by = subj where id = p.id
      returning * into p;
  elsif p.opened_by <> subj then
    return jsonb_build_object('ok', false, 'reason', 'used');
  end if;

  select * into c from public.luckydraw_pass_config where slug = target;

  return jsonb_build_object(
    'ok', true,
    'title', coalesce(c.title, ''),
    'message', coalesce(c.message, ''),
    'linkUrl', coalesce(c.link_url, ''),
    'linkLabel', coalesce(c.link_label, ''),
    'qrText', coalesce(c.qr_text, ''),
    'qrCaption', coalesce(c.qr_caption, ''),
    'openedAt', p.opened_at
  );
end;
$$;

revoke execute on function public.luckydraw_pass_open(text, text, text) from public;
grant execute on function public.luckydraw_pass_open(text, text, text) to anon, authenticated, service_role;

create trigger luckydraw_pass_config_touch before update on public.luckydraw_pass_config
  for each row execute function public.touch_updated_at();
