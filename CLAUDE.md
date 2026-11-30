# CLAUDE.md — 타로 포켓

## 프로젝트

아이돌 **생일카페 이벤트 페이지를 슬롯 단위로 파는 플랫폼** (단일 타로 앱이 아니다). 배포 하나에 여러 이벤트가 슬러그(`/starlit-rian`)로 얹힌다. 배포 루트(`/`)는 아무것도 노출하지 않는다.

타로는 이 플랫폼이 파는 **첫 번째 서비스**일 뿐이다 — 슬롯마다 서비스를 고른다 (`src/data/services.ts`, `slot.service`). 서비스가 늘면 `App.tsx` 의 `SlotLayout` 에서 가른다.

역할 분리가 모든 설계의 근원:

- **최고관리자(플랫폼 소유자):** 슬롯을 만들고 서비스·슬러그·색·radius·이미지를 설정해 배포. 도구는 슬롯 편집기 `/theme-editor` (로그인 뒤에 있다). **Supabase 가 설정된 빌드에만 존재한다** — 환경변수가 없으면 인증이 가짜라 청크째 빠진다 (App.tsx).
- **주최자(고객):** `/{slug}/admin` 에서 **질문 타로의 질문·답변만** 관리. 테마는 못 건드린다.
- **방문자:** 카페에서 모바일로 카드를 뽑는다.

상세: `docs/PLANNING.md`, `docs/ROADMAP.md`, `docs/DESIGN.md`. 백엔드·배포 준비는 `docs/BACKEND.md`.

## 아키텍처 핵심

- **데이터 경계:** `src/lib/repo/` 는 인터페이스 + localStorage 어댑터. 모든 메서드가 slug 스코프(슬롯 격리). 백엔드를 붙일 땐 `repo/index.ts` 어댑터 한 줄만 교체. 스택은 **Supabase(DB·인증·이미지·서버함수) · Vercel(배포) · Claude API(AI)** 로 정했고 아직 안 붙었다 (**Cloudflare 는 안 쓴다** — Edge Functions 로 충분) — `docs/BACKEND.md`.
- **테마:** `src/lib/theme.ts` `applyTheme()` 가 슬롯 색·형태를 `:root` 커스텀 프로퍼티로 주입. **배경 밝기 종속 토큰(그림자·딤·`primary-soft`·`disabled`)은 캔버스 휘도로 파생** (`src/lib/color.ts` `readableShade`). hex 는 `tokens.css` 밖에 두지 않는다. 색 이름은 역할 기반(`primary`/`accent`).
- **서비스 색은 테마에서 파생한다:** `src/data/<svc>.ts` 의 `DEFAULT_*` 에 리터럴 hex 를 박지 않는다 — 박으면 **최고관리자가 편집기에서 고른 색이 그 서비스에 영영 안 닿는다**(실제로 7개 서비스가 그랬다). 기본값은 `src/data/serviceTheme.ts` 하나에서 받고(`saved.X || base.Y`), 고정색이 필요한 자리(포카 덱 무대·포토존 촬영·응원 상영관·소원나무 밤하늘·롤페 쪽지 잉크)는 **파일 머리말에 이유를 적는다.** 판정과 근거는 `docs/REVIEW_COMMON.md` 1번.
- **이미지:** 슬롯 이미지(로고·배경·카드 앞/뒷면·프레임 PNG)는 **전부 `background-image`** 로 그린다 — `<img>` 는 모바일에서 길게 누르면 저장 메뉴가 뜬다. 로드 실패 폴백과 로고 비율은 `src/lib/image.ts` 의 `useImageAsset` 이 대신한다. **예외는 하나뿐이다:** 방문자가 **획득·합성한 결과물**(포토존 인증샷·뽑은 포토카드·칭호 카드)은 저장되는 게 목적이라 `<img>` 로 그린다. 그 자리는 `src/components/SavableImage.tsx` 하나고, 받는 값이 `src/lib/compose.ts` 만 만들 수 있는 `ResultImage` 라 **슬롯 자산 URL 은 타입상 못 넣는다** — 규칙을 주석이 아니라 컴파일러가 지킨다. 캔버스에 그릴 원격 이미지는 반드시 `compose.loadForCanvas`(`useImageAsset` 은 `crossOrigin` 을 안 걸어 캔버스를 오염시킨다 — 화면엔 멀쩡하고 저장에서만 터진다).
- **관리 화면:** `.admin`(주최자)·`.owner`(슬롯 편집기) **둘 다 고정 라이트로 통일** — 관리 도구의 색은 이벤트가 아니라 도구의 것이라 어느 슬롯을 열든 같은 디자인이다 (`src/styles/admin.css` 가 `:root` 의 슬롯 테마 토큰을 subtree 에서 덮는다). 슬롯 편집기는 **저장하기를 눌러야** 반영되고(초안 → 편집분), 주최자 질문 편집은 반대로 즉시 저장이다(저장을 잊어 날리는 게 더 나쁘다).
- **카드 의미:** 카드 단위 저작 (`docs/cards/*.md` → `npm run cards:build` → `cards.json`). 카드 × 방향(정/역) × 관점(종합·애정·금전·직업·조언). **조합 테이블은 없다.**
- **특별 카드 · 메뉴 구성:** 슬롯의 `tarot` 컬럼(`src/data/tarot.ts`) — 끈 기본 운세·도감·특별 카드 정의(최고관리자). 특별 카드 문구는 `special_card_texts`(주최자, `0049`). 카드 조회는 전역 `getCardById` 대신 `useCardLookup()`(특별 카드까지 찾는다). **특별 카드는 AI 경로(3장 종합·답변 일괄 생성)에 안 나온다** — 서버가 `cards.json` 만 읽기 때문이다(`SPECIAL_IN_AI`). 같은 컬럼에 **스플래시**(`components/Splash.tsx`, 한 세션 한 번)도 있다.
- **로고 세 벌:** 가로형(`assets.logo`)·세로형·심볼형 + 기기(모바일·패드·PC) × 방향별 선택(`assets.logoUse`, `src/data/logo.ts`). 기기 판정은 `lib/device.ts` — 크기만으론 패드와 PC 가 겹쳐 `pointer: coarse` 를 같이 보고, **편집기 미리보기는 iframe 이 마우스를 물려받으므로 편집기가 기기를 `postPreview` 로 건넨다.**
- **검증은 실제로 돌려본다:** 개발 서버 포트 5174 고정, `scripts/verify-*.mjs`(puppeteer 측정 · REST/RPC 직접 호출), `npm run shot <경로> <출력>`. CSS 모듈 클래스 대신 `data-*` 속성으로 셀렉트. **anon 이 직접 쓰는 서비스는 "안 되는 것" 이 계약**이라 verify 스크립트가 필수다(정답을 못 읽는다·남의 것을 못 고친다·두 번 못 받는다를 실제로 찔러본다). `verify-noimg.mjs` 는 서버 없이 소스만 읽어 `<img>` 예외가 하나로 유지되는지 본다.
- **레이트리밋 뒤에서 예외를 던지지 않는다:** `rate_check` 는 카운터 행을 **넣는다**. 그 뒤에 `raise` 로 빠져나가면 트랜잭션이 되감기면서 **그 행까지 같이 사라져** 시도가 안 세어진다 — 실패할 때마다 카운터가 초기화되는 셈이다. 스탬프 암호 무제한 시도가 실제로 이렇게 안 막히고 있었다(`0023_stamp_fail_counts.sql`). 거절을 **값으로** 돌려주거나(`ok:false`), 못 하면 카운터를 예외 뒤로 옮긴다.

## AI 리딩 (M4) — 배포됨

**Claude Haiku 4.5** (`claude-haiku-4-5`) 로 실제로 돈다. **Supabase Edge Function** (`supabase/functions/ai/`) 이 부르고, **개발도 같은 함수를 쓴다** (`VITE_AI_BASE`) — 구현이 둘이면 프롬프트·한도가 어긋난다. 원가는 `docs/PRICING.md`, 배포·운영은 `docs/BACKEND.md`.

### 두 가지 일만 한다

1. **3장 리딩 종합** — 애정·금전·직업의 3장 스프레드에서만. 포지션 **순서**(나의 마음 → 상대의 마음 → 관계의 흐름)가 곧 리딩의 흐름이고, AI 는 그 사이를 잇는 일만 한다 (각 장의 개별 해석은 화면이 이미 보여준다). **1장은 AI 를 아예 안 부른다** — 한 장짜리 완결 해석이라 종합할 게 없다.
2. **질문 × 카드 답변 일괄 생성** — 관리자 "AI로 전체 생성" → 검수 → 저장. 생성 즉시 저장하지 않는다. 방문자에겐 검수를 통과한 답변만 나간다.

### 구조

- **키는 클라이언트에 못 둔다** → Edge Function secret 으로만 산다. 레포·프론트·Vercel 환경변수 어디에도 없다.
- `repo.reading` (`src/lib/repo/ai.ts`) — 화면은 이 인터페이스만 안다. `ready()` 가 false 면 **AI 관련 UI 가 통째로 사라지고** 앱은 카드별 해석으로 그대로 돈다 (지금 배포하면 그 상태).
- 프롬프트는 **서버가 조립한다** (`supabase/functions/ai/prompt.ts`). 클라이언트가 보낼 수 있는 건 `cardId`·`orientation`·`position` 뿐 — 의미 텍스트를 클라이언트가 주면 프롬프트를 조작당한다. 카드 의미(`core`+`symbolism`)는 서버가 `cards.json` 에서 직접 읽는다 — 그 사본은 `npm run cards:build` 가 함수 폴더에도 같이 뽑는다(손으로 복사하지 않는다).
- 모델별 파라미터 차이는 `supabase/functions/ai/claude.ts` 의 `THINKS_BY_DEFAULT` 가 흡수한다 (Sonnet 5·Opus 는 적응형 사고가 기본 ON 이라 꺼야 하고, `temperature` 를 안 받는다).

### 흐름 (바꾸지 말 것)

카드 3장 선택 → 선택 완료 → **전면 로더**(수정구슬, 탭바까지 덮음) → 뽑은 카드와 리딩이 **함께** 등장.
기다림이 로딩이 아니라 리추얼이라 전면으로 세운다. 수정구슬은 슬롯이 이미지를 올리면 그걸 쓰고(배경 이미지로), 없으면 내장 SVG.

### 예산 방어 — **붙어 있다** (`docs/PRICING.md` §5)

한때 "아직 없는 것 (돈이 새는 자리)" 였고 이 자리에 그렇게 적혀 있었다. Edge Function 으로 옮기면서 **같이 붙였는데 이 문장만 안 고쳐져 있었다** — 그대로 믿으면 이미 있는 방어를 다시 만들거나 배포를 막는다. 지금은 전부 DB 에 있다:

- **예산 상한** — `claim_ai_usage` / `release_ai_usage` (`0003_ai.sql`). 한도는 **슬롯 행의 `limits`** 에서 직접 읽는다(호출자가 넘긴 값을 안 믿는다). 깎기는 `update … where 현재값 < 한도` **한 문장**이다 — 읽고-검사하고-쓰면 새로고침 연타에 다 통과한다.
- **레이트리밋** — `bump_ai_rate` + `ai_rate` 테이블. uid → IP → 슬롯 순으로 묶어 센다. **거절을 값으로 돌려준다**(`ok:false`) — 위 「주의」의 0023 규칙 그대로다.
- **답변 생성 권한** — `index.ts` 의 `manages_slot()` / `is_owner()` 게이트. 78장 = 183원짜리 버튼이라 anon 이 못 부른다.
- **리딩 캐시** — `reading_cache` 테이블 (`0001_init.sql`). 프로세스 메모리가 아니다.

**아직 안 한 것 하나:** 토큰 사용량을 안 남긴다. 호출 **횟수**는 `ai_usage` 에 슬롯별로 쌓이는데(정산·한도의 근거), 응답의 `usage`(입력/출력 토큰)는 SSE 로 화면에 보내고 버린다. 원가 추정(`PRICING.md`)을 실제와 맞춰볼 근거가 없다는 뜻이지 **돈이 새는 자리는 아니다.**

## 주의 (하지 말 것)

- 배포 루트(`/`)에 슬롯 목록을 노출하지 않는다(남의 이벤트가 다 보인다).
- 슬롯 편집기를 주최자 `/admin` 에 넣지 않는다 — 최고관리자/주최자 역할 분리.
- 슬롯 격리(테마·질문·권한이 slug 스코프)를 깨지 않는다.
- 슬롯 이미지를 `<img>` 로 넣지 않는다 — 전부 `background-image` (모바일 저장 방지). 편집기 미리보기 썸네일도 같다. 새 `<img>` 를 넣고 싶으면 **왜 `SavableImage` 가 아니어야 하는지를 먼저 적는다** (거의 항상 답은 "그러면 안 된다" 다).
- UI 변경 후엔 관련 `verify-*.mjs` 를 돌리고 스크린샷으로 확인한다(빌드 통과 ≠ 검증).
