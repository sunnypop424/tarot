-- 질문 타로 — **역방향을 기본 끔으로** (기존 질문까지)
--
-- 새 질문은 이미 끔으로 만들어진다 (src/admin/QuestionList.tsx `blankQuestion`). 옛 질문은 예전 기본값
-- (켬)이 data 안에 그대로 박혀 있어서 같이 내린다. 켜면 카드마다 답변을 두 벌 써야 하는데, 대부분은
-- 정방향만 쓰고 역방향 칸은 비워 둔 채 폴백(카드 의미)이 나가고 있었다.
--
-- **써 둔 역방향 답변은 안 지운다** — `allowReversed` 만 내린다. 주최자가 다시 켜면 그대로 돌아온다.
-- 적용 시점(2026-11-30) 운영 DB 에서 켜져 있던 건 1개(demo-tarot)였고 역방향 답변은 0장이었다.
update public.questions
set data = jsonb_set(data, '{allowReversed}', 'false'::jsonb),
    updated_at = now()
where coalesce((data ->> 'allowReversed')::boolean, true);
