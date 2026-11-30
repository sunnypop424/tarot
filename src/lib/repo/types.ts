import type { Aspect, Orientation } from '@/types/card'
import type { I18nText } from '@/data/multilingual'
import type { Lang } from '@/i18n'
import type { Question } from '@/types/question'
import type { Slot } from '@/types/slot'
import type { SpecialCardText, SpecialTexts } from '@/data/specialCards'

/**
 * 백엔드 경계.
 *
 * 주최자가 답변을 고치면 카페에 오는 **모든 방문자**에게 보여야 하므로 원격 저장이 필요하다.
 * Supabase / Firebase 중 무엇을 쓸지는 아직 정해지지 않았다 —
 * 그래서 인터페이스를 먼저 못박고 어댑터만 갈아끼운다.
 * 화면은 이 타입만 알고, 어떤 백엔드인지는 src/lib/repo/index.ts 만 안다.
 *
 * **모든 접근은 슬롯 스코프다.** 배포 하나에 여러 이벤트(`/starlit-rian`, `/moonset-haon`)가
 * 얹히므로, slug 없이 질문을 읽고 쓰는 경로를 만들면 남의 이벤트를 건드릴 수 있게 된다.
 */

/**
 * 슬롯 — **최고관리자만 쓴다.** 방문자·주최자는 읽기만 (RLS 가 그렇게 잡혀 있다).
 *
 * 방문자가 `/starlit-rian` 로 들어오면 이걸 읽어야 화면이 뜬다 (테마·이벤트 설정).
 * 그래서 `get` 은 **앱의 첫 네트워크 왕복**이다 — 여기서 실패하면 아무것도 못 보여준다.
 */
export interface SlotRepo {
  /** 최고관리자 목록용 — 방문자는 부를 일이 없다 (배포 루트에 목록을 안 낸다) */
  list(): Promise<Slot[]>
  /** 없는 슬러그면 null */
  get(slug: string): Promise<Slot | null>
  /**
   * 새 슬롯이면 추가, 있으면 덮어쓴다.
   *
   * `prevSlug` 를 주면 **그 슬롯의 슬러그를 옮긴다** — 새로 만들고 옛것을 지우는 게 아니다.
   * 지우면 questions·slot_admins 가 `on delete cascade` 로 **같이 사라진다**:
   * 주최자가 78장씩 검수해 채운 답변이 슬러그 오타 고치다 날아간다.
   * 옮기기는 FK 의 `on update cascade` 가 따라온다 (`0004_slug_rename.sql`).
   */
  save(slot: Slot, prevSlug?: string): Promise<void>
  remove(slug: string): Promise<void>
  /**
   * **체험 묶음의 기준을 지금 상태로 뜬다** (`0035_demo_reset.sql`).
   *
   * 체험 슬롯은 로그인 없이 열려 있어 아무나 상품 수량을 바꾼다. 매일 새벽 되돌리는데,
   * **무엇으로 되돌릴지가 이 함수가 찍는 순간**이다. 그래서 기본값을 seed 코드가 아니라
   * 관리 화면에서 만든다 — 럭키드로우 상품·수량처럼 기본 설정이 곧 보여줄 내용인 서비스가 있다.
   *
   * 최고관리자만 부른다(DB 가 `is_owner()` 로 다시 판정한다). `demo` 인 슬롯만 도므로
   * 고객 묶음 이름으로 불러도 아무 일도 일어나지 않는다.
   */
  snapshotDemo(groupName: string): Promise<{ slug: string; tables: number; rows: number }>
}

export interface QuestionRepo {
  /** 사용자 앱용 — 그 슬롯의 공개된 질문만 */
  list(slug: string): Promise<Question[]>
  /** 관리자용 — 그 슬롯의 비공개 포함 전부 */
  listAll(slug: string): Promise<Question[]>
  /** 새 질문이면 추가, 있으면 덮어쓴다 */
  save(slug: string, question: Question): Promise<void>
  remove(slug: string, id: string): Promise<void>
}

/**
 * 특별 카드 **문구** — 주최자가 고치고 방문자가 읽는다 (`src/data/specialCards.ts`).
 * 카드 자체(이름·그림·기본 문구)는 슬롯 행에 있어 `SlotRepo` 가 나른다.
 */
export interface SpecialTextRepo {
  /** `{cardId}` → 문구. 아무도 안 적었으면 빈 객체 */
  list(slug: string): Promise<SpecialTexts>
  /** 그 카드 문구를 통째로 덮는다 (주최자 화면은 즉시 저장이다) */
  save(slug: string, cardId: string, text: SpecialCardText): Promise<void>
}

export interface AdminUser {
  email: string
  /**
   * 이 관리자가 맡은 슬롯들 — 여기 없는 슬롯의 관리 화면은 막아야 한다.
   *
   * **한 계정이 여러 슬롯을 가질 수 있다** (`0006_multi_slot_admins.sql`). 같은 행사 주최자가
   * 타로 슬롯과 럭키드로우 슬롯을 동시에 갖는 경우가 생겼기 때문이다 — 계정을 두 개 주면
   * 행사 당일 두 번 로그인해야 한다.
   *
   * 배열이어도 **"지금 어느 슬롯인가"는 여기서 정하지 않는다** — 늘 URL 이 정한다(SlotProvider).
   * 이 배열은 "그 주소에 들어갈 자격이 있나"만 답한다.
   */
  slugs: string[]
  /**
   * 최고관리자로 들어왔나 — **모든 슬롯의 관리 화면에 들어갈 수 있다.**
   *
   * RLS 는 이미 그렇게 돼 있다(`owner manages all ...` 정책들): 최고관리자는 대신 만들어
   * 주거나 사고를 수습해야 하기 때문이다. 그런데 화면 게이트는 `slot_admins` 만 보고 있어서,
   * **DB 는 허락하는데 화면이 막는** 상태였다. 고객 문의를 받고 대신 확인해 줄 수가 없었다.
   *
   * `slugs` 에 전체 목록을 넣지 않는 이유: 그러면 슬롯 전환 목록에 남의 이벤트가 다 뜬다.
   */
  owner?: boolean
}

export interface AuthRepo {
  /** 슬롯 스코프 로그인 — 계정은 슬롯에 매인다 */
  signIn(slug: string, email: string, password: string): Promise<AdminUser>
  signOut(): Promise<void>
  /** 로그인 상태가 아니면 null */
  currentUser(): Promise<AdminUser | null>
  /**
   * **자기** 비밀번호를 바꾼다 — 최고관리자에게 임시 비번을 받아 들어온 뒤 쓰는 자리다.
   *
   * 계정 생성(`OrganizersRepo`)과 달리 서버 함수를 안 거친다: 남의 계정을 만질 때만
   * service_role 이 필요하고, 자기 세션으로 자기 비번을 바꾸는 건 anon 키로 된다.
   * 그래서 이건 주최자 화면에 있고 저건 최고관리자 화면에 있다.
   */
  changePassword(password: string): Promise<void>
}

/**
 * 최고관리자 — 슬롯을 만들고 파는 플랫폼 소유자.
 * 주최자(AdminUser)와 달리 **슬롯에 매이지 않는다**: 모든 슬롯을 만들고 지울 수 있다.
 * 그래서 세션도 따로 둔다 — 주최자 로그인이 슬롯 편집기를 열어주면 역할 분리가 깨진다.
 */
export interface OwnerUser {
  email: string
}

export interface OwnerAuthRepo {
  signIn(email: string, password: string): Promise<OwnerUser>
  signOut(): Promise<void>
  currentUser(): Promise<OwnerUser | null>
}

/** 뽑힌 카드 한 장 — **서버에 보낼 수 있는 건 이것뿐이다** (의미 텍스트는 서버가 자기 데이터에서 붙인다) */
export interface DrawnRef {
  cardId: string
  orientation: Orientation
  /** 포지션 라벨 — "나의 마음". 순서가 곧 리딩의 흐름이다 */
  position: string
}

export interface SynthesisInput {
  /** 카테고리 라벨 — "애정운" */
  category: string
  aspect: Aspect
  /** **고른 순서대로.** 이 순서가 리딩의 흐름이 된다 */
  drawn: DrawnRef[]
  /** 질문 타로면 그 질문 */
  question?: string
}

export interface GeneratedAnswer {
  cardId: string
  upright: string
  reversed?: string
}

export interface AnswerGenInput {
  question: string
  aspect: Aspect
  cardIds: string[]
  allowReversed: boolean
}

export interface ThemeGenInput {
  /** 대표 색 — 팬이 아는 그 색. 이게 주인공이고 나머지는 받쳐준다 */
  baseColor: string
  mode: 'light' | 'dark'
  /** 있으면 프롬프트에 분위기 힌트로 들어간다 */
  eventName?: string
}

/**
 * 슬롯 하나의 AI 사용량 — **최고관리자만 읽는다** (`0040_ai_tokens.sql` §3).
 *
 * 횟수(`reading`·`answerGen`)는 한도·정산의 근거이고, 토큰은 **원가를 실제와 맞춰볼 근거**다.
 * 둘은 되감기는 기준이 달라 어긋날 수 있다 — 실패한 호출은 횟수를 되돌리지만(`release_ai_usage`)
 * 토큰은 안 되돌린다(실패해도 입력 토큰은 청구된다). 그래서 두 숫자를 나눠서 든다.
 */
export interface AiUsageRow {
  slug: string
  /** 3장 리딩 호출 수 */
  reading: number
  /** '전체 생성' 실행 수 — 78장이 7묶음으로 쪼개져도 1 */
  answerGen: number
  readingIn: number
  readingOut: number
  answerIn: number
  answerOut: number
  /** 프롬프트 캐시 — 아직 안 켰다. 켜면 단가가 달라져 비교 기준이 필요하다 */
  cacheRead: number
  cacheWrite: number
  updatedAt: string
}

/**
 * AI (M4).
 *
 * API 키를 클라이언트에 둘 수 없으므로 이 어댑터는 **반드시 서버 엔드포인트를 거친다** —
 * 개발도 배포도 같은 Supabase Edge Function (`supabase/functions/ai`).
 * 화면은 어느 쪽인지 모른다.
 *
 * 앞의 둘은 슬롯 스코프다 — 슬롯마다 플랜 한도가 다르다 (docs/PRICING.md).
 * `generateTheme` 만 슬롯이 없다: 슬롯을 **만들 때** 쓰는 최고관리자 도구라 한도가 없다.
 */
export interface AiRepo {
  /** AI 가 붙어 있나 — 안 붙어 있으면 화면은 관련 UI 를 아예 띄우지 않는다 */
  ready(): Promise<boolean>
  /** 여러 장을 하나의 흐름으로. `onText` 로 조각이 흘러온다 */
  synthesize(slug: string, input: SynthesisInput, onText?: (delta: string) => void): Promise<string>
  /** 질문 × 카드 답변 일괄 생성. `onProgress(done, total)` 로 진행률 */
  generateAnswers(
    slug: string,
    input: AnswerGenInput,
    onProgress?: (done: number, total: number) => void
  ): Promise<GeneratedAnswer[]>
  /**
   * 대표 색 하나 → 테마 색 한 벌 (최고관리자 도구).
   * **읽히는지는 이 함수가 보장하지 않는다** — 부르는 쪽이 `repairContrast` 로 강제한다
   * (src/owner/aiTheme.ts). 모델에게 대비를 맡기면 대충 맞춰 온다.
   */
  generateTheme(input: ThemeGenInput): Promise<Record<string, string>>
  /**
   * 슬롯별 사용량 — **최고관리자 도구.** 앞의 셋과 달리 **Claude 를 안 부른다**:
   * DB 를 직접 읽는다(RLS 가 최고관리자만 통과시킨다). 그런데도 여기 있는 이유는
   * 이 숫자를 만드는 게 위 세 함수라서다 — 따로 두면 다음 사람이 한쪽만 고친다.
   *
   * 못 읽는 어댑터(local·정책 없음)에서는 **빈 배열**을 준다 — 화면은 "0" 이 아니라
   * "볼 수 없다" 로 그린다.
   */
  usage(): Promise<AiUsageRow[]>
}

/** 주최자 계정 한 개. 이메일은 `auth.users` 에 있어 **서버만 읽을 수 있다** */
export interface Organizer {
  userId: string
  email: string
  createdAt: string
}

/**
 * 주최자 계정 — **최고관리자 도구** (슬롯 편집기에서만 쓴다).
 *
 * 이 인터페이스가 따로 있는 이유는 `AuthRepo` 와 하는 일이 반대이기 때문이다:
 * `AuthRepo` 는 주최자가 **자기 계정으로 들어오는** 문이고, 여기는 최고관리자가
 * **그 계정을 만들어 주는** 자리다. 섞으면 주최자 화면이 계정 생성 코드를 들고 다니게 된다.
 *
 * **어댑터가 local 이면 할 수 있는 게 없다.** 계정은 Supabase 가 갖고 있고,
 * 만들려면 service_role 키가 필요해 브라우저가 직접 못 부른다 → Edge Function 을 거친다
 * (`supabase/functions/admin`). 그래서 `ready()` 가 false 면 화면은 패널을 통째로 접는다 —
 * localStorage 에 계정을 흉내 내면 "만들었다" 고 말해놓고 아무도 로그인하지 못한다.
 */
export interface OrganizersRepo {
  /**
   * 계정을 만들 수 있는 어댑터인가 — false 면 화면이 패널을 아예 안 띄운다.
   * `AiRepo.ready()` 와 달리 동기다: 저쪽은 서버에 키가 있는지 물어야 알지만,
   * 여기는 "Supabase 를 붙였나" 뿐이라 왕복할 게 없다.
   */
  ready(): boolean
  list(slug: string): Promise<Organizer[]>
  /**
   * 계정 생성 + 슬롯 지정을 **한 번에**. 둘로 나누면 사이에서 실패했을 때
   * 로그인은 되는데 아무 슬롯도 못 보는 유령 계정이 남는다 (그 이메일은 이미 쓰여서 재사용도 안 된다).
   *
   * **이미 주최자인 이메일이면 그 계정을 이 슬롯에도 연결한다** (`linked: true`) —
   * 타로 슬롯을 쓰던 주최자에게 럭키드로우 슬롯을 열어주는 자리다. 이때 **비밀번호는
   * 바뀌지 않는다**: 계정이 하나이므로 덮어쓰면 그 사람의 다른 슬롯 로그인이 깨진다.
   */
  create(slug: string, email: string, password: string): Promise<Organizer & { linked?: boolean }>
  /**
   * **임시 비밀번호를 발급받는다** — 최고관리자가 정하는 게 아니라 서버가 만들어 돌려준다.
   * 돌아온 값은 **이때 한 번만** 볼 수 있다 (해시로만 저장되므로 다시 못 꺼낸다).
   * 주최자는 그걸로 들어와 `AuthRepo.changePassword` 로 자기 것으로 바꾼다.
   */
  resetPassword(userId: string): Promise<string>
  /**
   * 이 슬롯에서 뺀다 — **마지막 슬롯이면 계정째** 지운다.
   *
   * slug 를 받는 이유: 한 계정이 슬롯 여럿을 맡을 수 있으므로(`0006_multi_slot_admins.sql`)
   * "계정을 지운다" 만으로는 어느 슬롯에서 빼는지 알 수 없다. 다른 슬롯이 남아 있으면
   * 매핑만 빼고 계정은 살린다 — 그 사람은 남은 슬롯에서 계속 일해야 한다.
   */
  remove(slug: string, userId: string): Promise<void>
  /**
   * 슬롯과 관련된 **모든 것**을 지운다 — 주최자 계정·이미지·질문·사용량까지.
   *
   * `repo.slots.remove` 로는 부족하다: cascade 가 매핑은 지워도 주최자의 로그인 계정은
   * 남긴다 (`auth.users`, service_role 이라야 지운다). 그래서 슬롯 삭제는 이 경로를 탄다.
   * 돌려주는 수는 실제로 지운 계정 수.
   */
  purgeSlot(slug: string): Promise<{ deletedAccounts: number; deletedFiles?: number }>
}

/** 상품 한 줄 — 등수는 표의 행 순서다 (1등이 위) */
export interface Prize {
  id: string
  rank: number
  name: string
  /**
   * **주최자가 언어별로 적은 이름** — 없으면 `name` 이 그대로 나간다.
   *
   * "1등 사인 폴라로이드" 는 우리가 미리 번역해 둘 수 없어서 사전으로 못 푼다
   * (`src/data/multilingual.ts` 머리말). 고르는 건 `pick(name, nameI18n, lang)`.
   */
  nameI18n?: I18nText
  /**
   * **지금 뽑을 수 있는 수량 — 이게 단일 진실이다.**
   *
   * 원본(Firebase)엔 '전체 수량'과 '남은 수량'이 따로 있었지만, 전체를 고치면 남은 수량이
   * 그 값으로 덮이는 구조라 매일 재입력하는 순간 '전체'가 거짓이 됐다. 칸은 하나고,
   * **관리자가 적은 값이 곧 뽑을 수 있는 수량**이다 (운영이 이 약속 위에 서 있다).
   */
  remaining: number
  requiresShipping: boolean
  /**
   * 한 묶음에 이 상품이 나올 수 있는 최대 비율 — 상한은 `ceil(뽑기수 × ratio)`.
   * null 이면 이 상품은 제한 없음. **슬롯 설정이 꺼져 있으면 값이 있어도 무시된다.**
   */
  batchCapRatio?: number | null
}

/** 마감 리포트 행 — 상품 + 소진 집계 (소진은 draw_logs 에서 센다) */
export interface PrizeReport extends Prize {
  /** 오늘(KST) 실제로 나간 수 — 리허설분은 빠진다 */
  consumedToday: number
  consumedTotal: number
}

/** 주최자가 행사 중에 바꾸는 값들 — 테마(최고관리자 소관)와 섞지 않는다 */
export interface LuckydrawSettings {
  displayMode: 'rank' | 'prize' | 'both'
  /** 설정 잠금 — 스태프 오입력 방지. 추첨은 계속 된다 */
  locked: boolean
  /** 행사 마감 — 추첨이 막힌다 */
  closed: boolean
  /** 리허설 — 뽑아도 재고가 안 깎인다. **기본이 켜짐**이다 (실수로 재고를 태우는 게 더 비싸다) */
  rehearsal: boolean
  /** 다중 뽑기 출현 제한 마스터 스위치 — 기본 꺼짐. 원하는 주최자만 켠다 */
  batchCapEnabled: boolean
  /** 뽑기 전 '경품 미리보기' 를 방문자에게 보여줄지 — 상품명이 스포일러인 행사는 끈다 */
  showPrizePreview: boolean
  /** 미리보기에서 남은 수량까지 보여줄지 — 수량이 민망하면 끈다 */
  showPrizeCount: boolean
}

export interface DrawnPrize {
  prizeId: string
  rank: number
  name: string
  requiresShipping: boolean
}

export interface DrawResult {
  batchId: string
  /** 리허설이었나 — 화면이 "재고가 안 깎였다"고 말해야 한다 */
  rehearsal: boolean
  /** 뽑은 순서 그대로 */
  results: DrawnPrize[]
  /** 추첨 직후의 재고 — 왕복을 한 번 아끼려고 같이 온다 */
  prizes: Prize[]
}

export interface ShippingEntry {
  id: string
  name: string
  phone: string
  address: string
  /** 당첨 시점 스냅샷 */
  prizes: { rank: number; name: string; count: number }[]
  createdAt: string
}

/**
 * 럭키드로우 (두 번째 서비스).
 *
 * **추첨은 클라이언트가 하지 않는다.** 원본(Firebase)은 재고를 읽고 뽑고 깎는 걸 전부
 * 브라우저에서 했다 — 관리자 토큰만 있으면 재고를 마음대로 쓸 수 있는 구조다.
 * 여기서 `draw` 는 서버 함수 한 발이고(`draw_prizes`), 화면은 그 사실조차 몰라도 된다.
 *
 * `ready()` 가 false 면 이 서비스는 **아예 못 돈다** — 타로와 달리 localStorage 로 흉내 낼 수
 * 없기 때문이다. 럭키드로우의 값어치는 "여러 기기가 같은 재고를 원자적으로 나눠 갖는 것" 인데
 * 그건 브라우저 저장소로는 성립하지 않는다 (태블릿 두 대가 재고를 공유하지 못한다).
 * 흉내 내면 로컬에선 되는데 현장에서 이중 당첨이 나는, 제일 나쁜 종류의 거짓말이 된다.
 */
export interface LuckydrawRepo {
  ready(): boolean
  listPrizes(slug: string): Promise<Prize[]>
  /** 관리자용 — 상품 + 오늘/누적 소진 (마감 리포트) */
  report(slug: string): Promise<PrizeReport[]>
  savePrizes(slug: string, prizes: Prize[]): Promise<void>
  getSettings(slug: string): Promise<LuckydrawSettings>
  saveSettings(slug: string, settings: LuckydrawSettings): Promise<void>
  /**
   * 추첨 — **재고 검사·차감·기록이 서버 안에서 한 번에** 일어난다.
   * 남은 수량보다 많이 요청하면 던진다 (그 검사도 서버가 한다 — 화면을 믿지 않는다).
   */
  draw(slug: string, count: number): Promise<DrawResult>
  submitShipping(slug: string, entry: Omit<ShippingEntry, 'id' | 'createdAt'>): Promise<void>
  listShipping(slug: string): Promise<ShippingEntry[]>
  clearShipping(slug: string): Promise<void>
  /**
   * 다른 기기의 변화를 **가만히 있어도** 받는다 — 되돌리는 함수를 준다.
   *
   * 부스에 태블릿을 두 대 놓는 행사가 있다. 옆 기기에서 마지막 하나가 나가도 이쪽 화면이
   * "1개 남음" 을 띄우고 있으면, 방문자 앞에서 눌렀다가 에러를 보게 된다 —
   * 서버가 막아 주는 것과 **애초에 안 보이게 하는 것**은 다르다.
   *
   * 못 붙는 어댑터(local)에선 아무것도 안 하고 빈 함수를 준다. 화면은 그걸 몰라도 된다.
   */
  watch(slug: string, onChange: () => void): () => void

  /*
   * ── 구매자 전용 페이지 (추가 옵션 · `0048_luckydraw_pass.sql`) ──
   * 켜고 끄는 건 최고관리자(편집기의 `secretPass`)다. 주최자는 **내용만** 고친다.
   */
  /** 추첨 1건에 일회용 패스를 발급한다. 옵션이 꺼졌거나 내용이 비었으면 null */
  issuePass(slug: string, batchId: string): Promise<string | null>
  /** 구매자 폰 — 처음 연 기기에 묶인다 */
  openPass(slug: string, token: string): Promise<PassOpenResult>
  getPassConfig(slug: string): Promise<PassConfig>
  savePassConfig(slug: string, config: PassConfig): Promise<void>
  /** 몇 장 나갔고 몇 장 열렸나 (리허설분 제외) */
  passStats(slug: string): Promise<{ issued: number; opened: number }>
}

/** 비밀 페이지에 담는 내용 — 주최자가 `/admin/pass` 에서 적는다 */
export interface PassConfig {
  title: string
  message: string
  linkUrl: string
  linkLabel: string
  /** QR 에 담을 내용(주소). 화면이 그린다 — 이미지를 올리지 않는다 */
  qrText: string
  qrCaption: string
}

export type PassOpenResult =
  | ({ ok: true; openedAt: string } & PassConfig)
  /** missing: 없는 주소·꺼진 옵션 / used: 다른 기기에서 이미 열었다 */
  | { ok: false; reason: 'missing' | 'used' }

/**
 * 롤링페이퍼 메시지 한 장 (세 번째 서비스).
 *
 * 방문자가 자기 폰으로 남긴다 — 럭키드로우와 **반대다**: 스태프 로그인이 필요 없다.
 * **공개 벽 + 후검수**: 남기는 즉시 벽에 뜨고(hidden=false), 주최자가 나중에 부적절한 걸 숨긴다.
 * 색·스티커는 **이름만** 든다 (hex·이미지가 아니다) — 실체는 테마 토큰과 슬롯 Storage 가 댄다.
 */
export interface RollingMessage {
  id: string
  /** 방문자가 적은 이름 — 비어도 된다 (익명) */
  nickname: string
  body: string
  /** 쪽지 종이색 — RollingDisplay.papers 의 hex 중 하나. 비면 첫 종이색 */
  color: string
  /** 쪽지 손글씨 폰트 — fonts.ts WEBFONTS 의 id. 비면 벽 기본 폰트 */
  font: string
  /** 붙인 스티커 — RollingDisplay.stickers 의 경로. 없으면 스티커 없음 */
  sticker?: string
  /** 후검수로 숨겼나 — 방문자 벽엔 안 나온다 (주최자만 본다) */
  hidden: boolean
  createdAt: string
}

/**
 * 롤링페이퍼 (세 번째 서비스).
 *
 * ⚠ **소원나무(`wish`) 서비스도 이 인터페이스와 `rolling_messages` 테이블을 그대로 쓴다.**
 * 데이터 모양이 정확히 같고(닉네임+본문+색+글꼴+장식+숨김) 그리는 방법만 다르다 —
 * 포스트잇이냐 등불이냐. 필드 셋은 소원나무에서 이렇게 읽힌다:
 * `color`→등불 색 · `font`→손글씨(그대로) · `sticker`→매다는 장식 (`src/data/wish.ts`).
 * 여기를 고칠 땐 **두 서비스를 같이 본다.** `wish_messages` 를 새로 만들지 말 것 —
 * 만드는 순간 주최자 후검수 화면이 둘로 갈린다.
 *
 * 럭키드로우와 달리 **local 짝이 진짜로 있다** — 재고 같은 원자성 요구가 없어 localStorage 로도
 * 성립한다. 그래서 `ready()` 가 없다: 어느 어댑터든 돈다 (QuestionRepo 와 같은 급).
 *
 * `list`(공개분)/`listAll`(숨김 포함)의 분리는 `QuestionRepo` 와 같다 — 방문자는 앞을, 주최자는 뒤를 본다.
 */
export interface RollingRepo {
  /** 방문자용 — 숨김 아닌 것만, 최신이 위 */
  list(slug: string): Promise<RollingMessage[]>
  /** 주최자용 — 숨김 포함 전부 (후검수) */
  listAll(slug: string): Promise<RollingMessage[]>
  /** 방문자가 남긴다 — id·createdAt·hidden 은 저장소가 붙인다 */
  add(
    slug: string,
    msg: Pick<RollingMessage, 'nickname' | 'body' | 'color' | 'font' | 'sticker'>
  ): Promise<void>
  /** 후검수 — 숨기거나 되살린다 (주최자만) */
  setHidden(slug: string, id: string, hidden: boolean): Promise<void>
  /** 지운다 (주최자만) */
  remove(slug: string, id: string): Promise<void>
  /**
   * 금칙어 — **후검수 앞에 서는 1차 필터** (`0041_banned_words.sql`).
   *
   * 이 서비스들은 남긴 글이 **즉시 남에게 보인다**(영상회는 상영 화면에 뜬다). 주최자가 볼
   * 때까지 몇 시간이 걸릴 수 있어서, 사람이 보기 전에 한 번 거른다. 검수를 없애는 게 아니라
   * **사람이 볼 때까지의 시간을 줄이는** 장치다 — 작정하고 우회하는 사람은 못 막는다.
   *
   * **판정은 서버가 한다.** 이 서비스는 anon 이 직접 INSERT 하므로(럭드처럼 서버 함수를 안 거친다)
   * 막는 자리는 DB 트리거뿐이다. 여기 메서드는 **주최자가 자기 슬롯 단어를 관리**하는 것뿐이고,
   * 기본 목록(전역)은 안 온다 — 목록이 방문자에게 읽히면 그게 곧 우회 설명서다.
   */
  bannedWords(slug: string): Promise<string[]>
  addBannedWord(slug: string, word: string): Promise<void>
  removeBannedWord(slug: string, word: string): Promise<void>
  /**
   * 벽 실시간 — 다른 기기·탭이 남기면 그 자리에서 알려준다 (되돌리는 함수를 준다).
   * 부스 태블릿을 벽 전용으로 띄우면 스크린이 된다. **무엇이 바뀌었는지는 안 본다** —
   * 바뀌었다는 신호만 받고 화면이 다시 읽는다 (`LuckydrawRepo.watch` 와 같은 이유).
   */
  watch(slug: string, onChange: () => void): () => void
}

/** 설문 하나의 선택지 */
export interface PollOption {
  id: string
  order: number
  label: string
  /** 주최자가 언어별로 적은 선택지 — 없으면 `label` (`src/data/multilingual.ts`) */
  labelI18n?: I18nText
  /** 이미지형 설문일 때 (업로드 URL) */
  image?: string
  /** 지금까지 받은 표 — **컬럼으로 든다** (0020 주석: 럭드와 반대인 이유) */
  votes: number
}

export interface Poll {
  id: string
  title: string
  /** 주최자가 언어별로 적은 제목 — 없으면 `title` */
  titleI18n?: I18nText
  /** single = 하나만 · multi = 여러 개 */
  kind: 'single' | 'multi'
  maxPick: number
  closed: boolean
  /** 주최자가 준비 중 — 방문자에게 안 보인다 */
  hidden: boolean
  order: number
  options: PollOption[]
}

/** 내가 이 설문에 찍은 것 — 남의 선택은 절대 안 온다 (`poll_mine` 이 subject 로만 준다) */
export interface MyVote {
  pollId: string
  optionIds: string[]
  at: string
}

/**
 * 실시간 투표 (여섯 번째 서비스).
 *
 * **`ready()` 가 false 다** — 집계 원자성과 여러 기기 실시간이 이 서비스의 값어치 전부라,
 * localStorage 로 흉내내면 "혼자만의 투표" 가 된다. 럭키드로우와 정확히 같은 논리다
 * (`LuckydrawRepo` 주석). local 어댑터는 전부 던진다.
 */
export interface PollRepo {
  ready(): boolean
  /** 방문자 — hidden 제외 */
  list(slug: string): Promise<Poll[]>
  /** 주최자 — 준비 중인 것까지 */
  listAll(slug: string): Promise<Poll[]>
  savePoll(slug: string, poll: Poll): Promise<void>
  removePoll(slug: string, id: string): Promise<void>
  /** 내가 찍은 것들 (기기별 익명 id 로) */
  mine(slug: string, subject: string): Promise<MyVote[]>
  /** 투표 — **최신 집계를 함께 돌려준다** (왕복 한 번을 아낀다) */
  vote(slug: string, pollId: string, optionIds: string[], subject: string): Promise<Poll[]>
  /**
   * 집계 실시간. 표 하나마다 이벤트가 오므로 **부르는 쪽이 디바운스해야 한다** —
   * 초당 수십 표면 그대로 리로드 폭풍이 된다 (롤페·럭드엔 없던 문제).
   */
  watch(slug: string, onChange: () => void): () => void
}

/** 공용 보상(0019)에서 내 것 하나 — **응모 정보는 안 온다** (닉네임·연락처·주소) */
export interface MyReward {
  code: string
  label: string
  /**
   * 언어별 선물 이름 — 없으면 `label`.
   *
   * **`rewards` 행에는 안 산다.** 거기 있는 `label` 은 응모하던 순간에 박제된 값이고,
   * 번역을 같이 박으려면 `reward_claim` 을 고쳐야 하는데 그 함수는 스탬프·모의고사·
   * 포토카드가 같이 쓴다. 그래서 리포가 **설정 행**에서 읽어 붙인다 — 다만 주최자가
   * 그새 이름을 바꿨으면(원문이 다르면) 안 붙인다. 딴 선물의 번역이 붙는 게 더 나쁘다.
   */
  labelI18n?: I18nText
  kind: 'guaranteed' | 'raffle'
  /** 스태프가 수령 처리한 시각 — null 이면 아직 */
  redeemedAt: string | null
  /** 응모(raffle)에서 이미 냈나 */
  entered: boolean
  createdAt: string
}

export interface StampSettings {
  rewardMode: 'none' | 'guaranteed' | 'raffle'
  /** 켜면 KST 00시에 판이 비워진다 (실제로 지우지 않는다 — 0022 주석) */
  dailyReset: boolean
  closed: boolean
  /** 응모 폼에서 받을 필드 — 안 켠 건 폼에도 DB 에도 안 들어간다 */
  entryFields: { handle: boolean; contact: boolean; address: boolean }
  rewardLabel: string
  /** 언어별 보상 이름 — 없으면 `rewardLabel` */
  rewardLabelI18n?: I18nText
}

/**
 * 체크인 결과.
 *
 * **틀린 암호는 예외가 아니라 `ok: false` 로 온다** — 예외를 던지면 트랜잭션이 되감기면서
 * 바로 앞에서 넣은 레이트리밋 카운터까지 같이 사라져 브루트포스 차단이 무력화된다
 * (`supabase/migrations/0023_stamp_fail_counts.sql`). 슬롯 자체가 잘못됐거나 리밋에
 * 걸린 건 여전히 예외다 — 그건 화면이 통째로 다른 상태여야 하는 상황이다.
 */
export interface StampCheckinResult {
  ok: boolean
  /** `ok=false` 일 때 화면에 그대로 보여줄 문장 */
  message?: string
  stampId?: string
  got?: number
  total?: number
  complete?: boolean
  /** 완성했고 보상이 있으면 교환코드가 함께 온다 */
  rewardCode?: string | null
}

export interface StampCodeRow {
  stampId: string
  code: string
}

/**
 * 방문 스탬프 (일곱 번째 서비스).
 *
 * **`ready()` 가 false 다** — 현장 암호 검증과 보상 발급이 서버여야 의미가 있다.
 * 코드가 localStorage 에 있으면 개발자도구로 그냥 읽힌다.
 *
 * 보상은 **공용 인프라(0019)를 쓴다** — 이 인터페이스에 `claim`·`redeem` 이 없는 게 그 증거다.
 */
export interface StampRepo {
  ready(): boolean
  settings(slug: string): Promise<StampSettings>
  saveSettings(slug: string, s: StampSettings): Promise<void>
  /** 내 판 (기기별 익명 id 로) */
  mine(slug: string, subject: string): Promise<{ stampIds: string[]; day: string | null }>
  /** 현장 암호로 도장 — 완성하면 서버가 같은 트랜잭션에서 보상까지 발급한다 */
  checkin(slug: string, subject: string, code: string): Promise<StampCheckinResult>
  /** 주최자만 — 코드는 anon 에게 안 읽힌다 */
  codes(slug: string): Promise<StampCodeRow[]>
  saveCode(slug: string, stampId: string, code: string): Promise<void>
  report(slug: string): Promise<{ stampId: string; count: number }[]>
  /** 내 보상 (공용 rewards) */
  myReward(slug: string, subject: string): Promise<MyReward | null>
  /** 응모 제출 (공용 rewards) */
  enter(
    slug: string,
    code: string,
    form: { nickname: string; handle?: string; contact?: string; address?: string }
  ): Promise<void>
}

export type QuizKind = 'choice' | 'short'

/**
 * 방문자용 문항 — **`answers` 가 아예 없다.**
 * 타입에 없으면 방문자 화면이 **실수로도** 정답을 못 그린다. 서버 쪽 방어(별도 테이블 +
 * anon grant 없음)와 짝을 이룬다 — 한쪽만으로는 다음 사람이 무심코 뚫는다.
 */
export interface QuizQuestion {
  id: string
  order: number
  kind: QuizKind
  body: string
  /** 주최자가 언어별로 적은 문항 — 없으면 `body` (`src/data/multilingual.ts` 의 `pick`) */
  bodyI18n?: I18nText
  image?: string
  /** 객관식 보기. 주관식이면 빈 배열 */
  choices: string[]
  /**
   * 언어 → 그 언어 보기 **배열**. `choices` 와 같은 순서다.
   *
   * 보기마다 사전을 두지 않고 배열째 두는 이유: 보기는 순서가 곧 정답 인덱스라
   * (`quiz_answers.answers` 가 '0'·'2' 로 가리킨다) **줄이 어긋나면 채점이 어긋난다.**
   * 한 덩어리로 두면 순서가 갈릴 자리가 없다. 짧거나 빈 자리는 원문으로 떨어진다.
   */
  choicesI18n?: Partial<Record<Lang, string[]>>
  points: number
  hidden: boolean
}

/** 주최자용 — 정답이 붙는다 */
export interface QuizQuestionFull extends QuizQuestion {
  /** 객관식은 보기 인덱스 문자열('0'), 주관식은 허용 정답들 */
  answers: string[]
  /**
   * 언어 → 그 언어로 **보여줄** 주관식 모범답안.
   *
   * **인정할 답이 아니다.** 채점은 `answers` 하나만 본다 — 언어로 가르면 같은 답이
   * 언어에 따라 맞았다 틀렸다 한다 (`0047_quiz_i18n.sql`). 다른 언어 답도 인정하려면
   * 주최자가 `answers` 에 그 말을 더한다.
   */
  answersI18n?: I18nText
}

export interface QuizSettings {
  rewardMode: 'none' | 'threshold' | 'raffle'
  /** `threshold` 에서 이 점수 이상이면 확정 */
  rewardMinScore: number
  rewardLabel: string
  /** 언어별 보상 이름 — 없으면 `rewardLabel` */
  rewardLabelI18n?: I18nText
  entryFields: { handle: boolean; contact: boolean; address: boolean }
  /** 0 = 무제한 */
  timeLimitSec: number
  /** **보상이 있으면 서버가 강제로 끈다** (0024 트리거) */
  allowRetry: boolean
  showAnswers: 'none' | 'after' | 'wrongOnly'
  closed: boolean
}

/** 제출 결과 — `detail` 은 `showAnswers` 정책대로 **서버가 잘라서** 준다 */
export interface QuizResult {
  attemptId: string
  score: number
  total: number
  correct: number
  count: number
  detail: {
    id: string
    order: number
    ok: boolean
    body?: string | null
    given?: string | null
    answer?: string | null
  }[]
  rewardCode?: string | null
  rewardKind?: 'guaranteed' | 'raffle' | null
}

/** 문항별 정답률 — 주최자 통계 */
export interface QuizStat {
  questionId: string
  body: string
  tried: number
  correct: number
}

/**
 * 최애 모의고사 (여덟 번째 서비스).
 *
 * **`ready()` 가 false 다** — 정답이 localStorage 에 있으면 개발자도구로 100점이 나온다.
 * 보상은 **공용 인프라(0019)** 를 쓴다 (`repo.rewards` + 아래 `myReward`/`enter`).
 */
export interface QuizRepo {
  ready(): boolean
  /** 방문자 — 공개 문항만, **정답 없이** */
  list(slug: string): Promise<QuizQuestion[]>
  /** 주최자 — 비공개 포함, 정답 포함 */
  listAll(slug: string): Promise<QuizQuestionFull[]>
  saveQuestion(slug: string, q: QuizQuestionFull): Promise<void>
  removeQuestion(slug: string, id: string): Promise<void>
  settings(slug: string): Promise<QuizSettings>
  saveSettings(slug: string, s: QuizSettings): Promise<void>
  /** 채점은 서버가 한다 — 정답이 브라우저에 한 번도 안 내려간다 */
  /**
   * `lang` 은 **결과에 담길 글자**를 고르는 데만 쓴다 — 채점은 언어를 안 탄다
   * (`0047_quiz_i18n.sql`). 주관식 모범답안이 숨긴 표에 있어서 서버가 골라야 한다.
   */
  submit(
    slug: string,
    subject: string,
    answers: { id: string; value: string }[],
    lang: Lang
  ): Promise<QuizResult>
  /** 이미 냈나 (재응시 금지 이벤트에서 시작 화면이 물어본다) */
  mine(slug: string, subject: string): Promise<{ attempts: number }>
  stats(slug: string): Promise<{ attempts: number; avg: number; questions: QuizStat[] }>
  /** 주관식 허용 정답을 늘린 뒤 기존 응시분을 다시 채점한다 */
  regrade(slug: string): Promise<number>
  /** 내 보상 (공용 rewards) */
  myReward(slug: string, subject: string): Promise<MyReward | null>
  /** 응모 제출 (공용 rewards) */
  enter(
    slug: string,
    code: string,
    form: { nickname: string; handle?: string; contact?: string; address?: string }
  ): Promise<void>
}

/** 카드 한 장 (주최자용 — 방문자에게는 이 목록이 통째로 안 간다) */
export interface Photocard {
  id: string
  name: string
  /** 주최자가 언어별로 적은 카드 이름 — 없으면 `name` (`src/data/multilingual.ts`) */
  nameI18n?: I18nText
  /** 1~5. **이게 곧 가중치다** — 재고가 아니다 (0026 주석) */
  rarity: number
  image: string
  /** null = 무제한 */
  remaining: number | null
  /** 한 묶음에서 이 카드가 차지할 최대 비율 (N연차용) */
  batchCapRatio: number | null
  /**
   * '럭키' 표시 — **레어도와 다르다.** 레어도는 확률이고 이건 연출이다.
   * 스태프 화면에 별로 뜨고, 방문자가 뽑기 전에 뭘 노리는지 보게 한다.
   * 레어도와 달리 **주최자가 켠다** (행사 중에 바뀔 수 있는 값이라 재고와 같은 자리).
   */
  lucky: boolean
  order: number
}

export interface PhotocardSettings {
  mode: 'save' | 'gift' | 'sale'
  drawsPerVisitor: number
  batchCount: number
  batchCapEnabled: boolean
  allowSave: boolean
  closed: boolean
  /** **기본 켬** — 재고를 안 깎고 로그만 남긴다 */
  rehearsal: boolean
  /**
   * 레어도 간격 — `'gentle'`(6−r) 또는 `'steep'`(2^(5−r)) (`0045`).
   *
   * **레어도가 클수록 덜 나온다.** 얼마나 덜인지는 행사 규모가 정한다 — 100명 행사에
   * 가파름을 쓰면 전설이 서너 장밖에 안 나오고, 1,000명 행사에 완만을 쓰면 흔해진다.
   * 그 규모를 아는 사람이 주최자라 여기(운영 데이터)에 있다.
   */
  rarityCurve: 'gentle' | 'steep'
}

/** 뽑힌 카드 한 장 */
export interface PhotocardDrawn {
  cardId: string
  name: string
  image: string
  rarity: number
}

/**
 * 스태프 화면 왼쪽에 세워두는 라인업 한 장.
 *
 * **재고 숫자도 레어도도 안 준다** — 방문자가 같이 보는 화면이라 확률이 노출되면 안 된다.
 * 소진 여부(`soldOut`)만 준다: 없는 걸 노리게 두는 게 더 나쁘다.
 */
export interface PhotocardLineupRow {
  id: string
  name: string
  image: string
  lucky: boolean
  soldOut: boolean
}

export interface PhotocardTicket {
  code: string
  status: 'open' | 'drawn'
  cardName: string | null
  cardImage: string | null
  issuedAt: string
}

/** 주최자 목록용 — 뽑힌 시각까지 (방문자용 `PhotocardTicket` 엔 없다) */
export interface PhotocardTicketRow extends PhotocardTicket {
  drawnAt: string | null
  rarity: number | null
}

export interface PhotocardMine {
  used: number
  left: number
  /** 전체 종류 수 */
  kinds: number
  /** 내가 모은 종류 수 */
  got: number
}

export interface PhotocardReportRow {
  cardId: string | null
  name: string
  /** 주최자 화면 썸네일 — 이름만으로는 어느 카드인지 못 알아본다 */
  image: string
  rarity: number
  lucky: boolean
  drawn: number
  remaining: number | null
}

/**
 * 포토카드 뽑기 (아홉 번째 서비스).
 *
 * **`ready()` 가 false 다** — 재고 차감과 뽑기권 소각이 서버여야 의미가 있다.
 *
 * **뽑는 함수가 셋이다.** 실행 주체가 모드마다 달라서다(방문자 / 스태프 / 스태프) —
 * 하나로 합치면 `gift` 슬롯에 방문자용 경로를 때려 실물을 공짜로 확정할 수 있다.
 */
export interface PhotocardRepo {
  ready(): boolean
  /** 주최자·최고관리자 */
  listCards(slug: string): Promise<Photocard[]>
  saveCard(slug: string, card: Photocard): Promise<void>
  removeCard(slug: string, id: string): Promise<void>
  settings(slug: string): Promise<PhotocardSettings>
  saveSettings(slug: string, s: PhotocardSettings): Promise<void>
  report(slug: string): Promise<PhotocardReportRow[]>

  /** 스태프 화면 라인업 — 확률·재고 숫자 없이 "뭐가 있고 뭐가 럭키인지" 만 */
  lineup(slug: string): Promise<PhotocardLineupRow[]>
  /** anon — `save` 모드 전용. 다른 모드에서는 서버가 거절한다 */
  drawSelf(slug: string, subject: string): Promise<PhotocardDrawn>
  mine(slug: string, subject: string): Promise<PhotocardMine>

  /** anon — `gift`. **재발급이 아니라 재조회다** (이미 있으면 그걸 준다) */
  issueTicket(slug: string, subject: string): Promise<PhotocardTicket>
  ticket(slug: string, code: string): Promise<PhotocardTicket | null>

  /** 스태프 — `gift`. 뽑기권 번호로 뽑고 소각한다 */
  drawByTicket(slug: string, code: string): Promise<PhotocardDrawn>
  /** 스태프 — `sale` N연차 */
  drawBatch(slug: string, count: number): Promise<PhotocardDrawn[]>
  /** 스태프 화면의 "오늘 발급/소각" — 이상하면 눈에 띄어야 한다 */
  ticketStats(slug: string): Promise<{ issued: number; drawn: number }>
  /**
   * 발급된 뽑기권 전부 + 그 코드로 뽑힌 카드 — 주최자 목록.
   *
   * **`subject` 는 안 준다.** 그건 그 폰을 가리키는 값이라 목록에 뿌릴 이유가 없다
   * (누가 뭘 뽑았는지 서로 짝지을 수 있게 되면 그건 다른 종류의 정보다).
   */
  listTickets(slug: string): Promise<PhotocardTicketRow[]>
  /**
   * 뽑기권 한 장을 지운다 (주최자).
   *
   * **지우면 그 폰이 뽑기권을 새로 받을 수 있게 된다** — `unique(slug, subject)` 가 풀리기
   * 때문이다. 그게 이 기능의 쓸모다(잘못 발급했거나 방문자가 못 받았을 때). 이미 뽑은
   * 뽑기권을 지우면 그 방문자가 한 번 더 뽑을 수 있게 되므로 화면이 그걸 경고해야 한다.
   * 뽑힌 기록(`photocard_draws`)과 재고는 그대로 둔다 — 그건 되돌리는 게 아니다.
   */
  removeTicket(slug: string, code: string): Promise<void>
}

/** 응모 추첨의 후보/결과 한 줄 — 주최자만 본다 (준-PII) */
export interface RewardEntry {
  rewardId: string
  code: string
  label: string
  nickname: string
  handle: string | null
  contact: string | null
  address: string | null
  score: number | null
  won: boolean
  pickedRound: number | null
  createdAt: string
}

/**
 * 공용 보상 — **주최자 쪽만** 있는 인터페이스다.
 *
 * 방문자 쪽(`myReward`·`enter`)은 각 서비스 repo 안에 있다 — 방문자는 자기가 참여한
 * 서비스 화면에서만 보상을 만나고, `source` 를 클라이언트가 고르게 두면 남의 서비스
 * 보상을 조회하는 통로가 된다.
 *
 * **`ready()` 가 false 다** — 추첨·수령 판정이 서버여야 의미가 있다.
 */
/**
 * 발급된 보상 한 줄 — **개인정보가 안 붙는다.**
 *
 * 응모자 명단(`RewardEntry`)과 일부러 나눠 뒀다: 이건 "몇 장 나갔고 몇 장 수령됐나" 를
 * 보는 운영 목록이라 스태프가 상시 띄워둔다. 닉네임·연락처를 여기 얹으면
 * 카운터 화면에 남의 개인정보가 계속 떠 있게 된다.
 */
export interface IssuedReward {
  code: string
  label: string
  kind: 'guaranteed' | 'raffle'
  /** 모의고사만 채운다 */
  score: number | null
  redeemedAt: string | null
  /** 응모(raffle)에서 폼을 냈나 */
  entered: boolean
  createdAt: string
}

/** 교환코드 확인 결과 — 없는 코드·처음 처리·이미 처리 셋을 구분한다 */
export interface RedeemResult {
  ok: boolean
  label: string | null
  already: boolean
  redeemedAt: string | null
}

export interface RewardsRepo {
  ready(): boolean
  /**
   * 발급된 보상 전부 — 확정·응모 가리지 않는다. **수령 목록의 원본.**
   *
   * 설정(`rewardMode`)이 바뀌어도 이미 나간 코드는 남으므로, 목록은 설정과 무관하게
   * 늘 읽을 수 있어야 한다 — 그게 "확정으로 돌렸더니 어제 발급분이 안 보인다" 를 막는다.
   */
  issued(slug: string, source: string): Promise<IssuedReward[]>
  /** 응모자 명단 (`kind='raffle'` 만). 발표·CSV 의 원본 */
  entries(slug: string, source: string): Promise<RewardEntry[]>
  /**
   * 교환코드 확인 — **중복 수령을 실제로 막는 유일한 자리.**
   * `manages_slot` 게이트라 anon 은 못 부른다(부르면 방문자가 자기 코드를 스스로 처리한다).
   * 이미 처리된 코드면 `already` 와 그 시각을 돌려준다 — "이미 받으셨어요 (7/27 14:32)".
   */
  redeem(slug: string, code: string): Promise<RedeemResult>
  /** 랜덤 또는 점수순으로 cnt 명 — 이미 당첨된 사람은 후보에서 빠진다 */
  pick(slug: string, source: string, count: number, method: 'random' | 'score'): Promise<RewardEntry[]>
  /** 그 회차만 되돌린다 */
  unpick(slug: string, source: string, round: number): Promise<number>
}

/**
 * 영상회 응원 운영값 — **주최자가 정한다** (`cheer_settings`).
 * 겉모습은 최고관리자(`slot.cheer`), 한마디는 롤링페이퍼 테이블에 산다 (0029).
 */
export interface CheerSettings {
  /** 한 화면에 동시에 뜨는 말풍선 수 (1~10) */
  bubbles: number
  /** 가운데를 비워 둘 비율 — 영상 자리 ('16:9' 등) */
  ratio: string
  /** 교체 간격(초). 말풍선마다 ±30% 로 흩어져 하나씩 바뀐다 */
  intervalSec: number
  showName: boolean
  /** 1인 입력 수 (localStorage 기준 — 완벽히는 못 막는다) */
  perPerson: number
  maxLength: number
  closed: boolean

  /**
   * 상영 상태 — **제어판(주최자 폰)이 쓰고 상영 화면이 실시간으로 받는다** (0031).
   * 영상과 동기화하지 않는다: '상영 시작' 을 누른 시각 하나가 기준점이다.
   */
  showState: 'idle' | 'live' | 'hidden' | 'credits'
  /** '상영 시작' 을 누른 시각 (ISO). 경과 시간을 여기서 센다 */
  startedAt: string | null
  /** 영상 길이(초). 0 이면 자동 크레딧 없음 */
  runtimeSec: number
}

/**
 * 영상회 응원 — **운영값만 다룬다.** 한마디 목록·쓰기는 `RollingRepo` 가 한다
 * (같은 테이블이라 경로가 둘이면 한쪽만 고치는 날이 온다).
 */
export interface CheerRepo {
  ready(): boolean
  settings(slug: string): Promise<CheerSettings>
  saveSettings(slug: string, settings: CheerSettings): Promise<void>
  /**
   * 상영 제어 — 상태만 바꾼다 (`live` 로 갈 때 시작 시각을 서버가 박는다).
   * 설정 저장과 나눈 이유: 제어는 **상영 중에 자주** 눌리고, 그때마다 개수·글자 수까지
   * 같이 쓰면 주최자가 설정 화면에서 만지던 값과 덮어쓰기 경쟁이 난다.
   */
  setShow(slug: string, state: CheerSettings['showState']): Promise<CheerSettings>
  /** 상영 화면이 제어를 실시간으로 받는다 — 무엇이 바뀌었는지는 안 보고 다시 읽는다 */
  watch(slug: string, onChange: () => void): () => void
}

export interface Repo {
  slots: SlotRepo
  questions: QuestionRepo
  specials: SpecialTextRepo
  auth: AuthRepo
  ownerAuth: OwnerAuthRepo
  organizers: OrganizersRepo
  ai: AiRepo
  luckydraw: LuckydrawRepo
  rolling: RollingRepo
  poll: PollRepo
  stamp: StampRepo
  quiz: QuizRepo
  photocard: PhotocardRepo
  rewards: RewardsRepo
  cheer: CheerRepo
}
