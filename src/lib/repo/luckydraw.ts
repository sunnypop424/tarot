import { db, hasSupabase } from './client'
import type {
  DrawResult,
  LuckydrawRepo,
  LuckydrawSettings,
  PassConfig,
  PassOpenResult,
  Prize,
  PrizeReport,
  ShippingEntry,
} from './types'
import { visitorId } from '@/lib/visitor'

/**
 * 럭키드로우 어댑터 — Supabase 전용이다.
 *
 * 다른 저장소는 local 짝이 있지만 여기엔 없다: 럭키드로우는 **여러 기기가 같은 재고를
 * 원자적으로 나눠 갖는 것**이 값어치의 전부라, 브라우저 저장소로는 흉내조차 성립하지 않는다
 * (태블릿 두 대가 재고를 공유하지 못하면 이중 당첨이 난다).
 * 그래서 `localLuckydraw` 는 전부 던지고 `ready()` 가 false 다 — 화면이 그걸 보고 접는다.
 */

/** DB 는 snake_case, 화면은 camelCase — 매핑은 이 파일에만 있다 */
function toPrize(row: Record<string, unknown>): Prize {
  return {
    id: row.id as string,
    rank: row.rank as number,
    name: (row.name as string) ?? '',
    /** 주최자가 언어별로 적은 이름 — 없으면 name 이 그대로 쓰인다 (`0046_content_i18n.sql`) */
    nameI18n: (row.name_i18n as Prize['nameI18n']) ?? null,
    remaining: (row.remaining as number) ?? 0,
    requiresShipping: row.requires_shipping === true,
    batchCapRatio: row.batch_cap_ratio == null ? null : Number(row.batch_cap_ratio),
  }
}

const DEFAULT_SETTINGS: LuckydrawSettings = {
  displayMode: 'both',
  locked: false,
  closed: false,
  // 기본이 리허설이다 — 전날 시연에서 실수로 재고를 태우는 사고가 훨씬 비싸다
  rehearsal: true,
  batchCapEnabled: false,
  showPrizePreview: true,
  showPrizeCount: true,
}

export const supabaseLuckydraw: LuckydrawRepo = {
  ready: () => hasSupabase,

  async listPrizes(slug) {
    const { data, error } = await (await db())
      .from('prizes')
      .select('*')
      .eq('slug', slug)
      .order('rank')
    if (error) throw new Error(error.message)
    return (data ?? []).map(toPrize)
  },

  /** 소진 집계는 서버가 센다 — 로그 수천 줄을 브라우저로 끌어와 더할 이유가 없다 */
  async report(slug) {
    const { data, error } = await (await db()).rpc('luckydraw_report', { target: slug })
    if (error) throw new Error(error.message)
    return (data ?? []) as PrizeReport[]
  },

  /**
   * 상품 표 저장 — **행 순서가 곧 등수다.**
   *
   * 화면에서 사라진 상품은 지운다. 지우면 draw_logs 의 prize_id 는 null 이 되지만
   * 상품명 스냅샷이 남아 있어 지난 리포트는 그대로 읽힌다 (`0007_luckydraw.sql`).
   */
  async savePrizes(slug, prizes) {
    const client = await db()
    const rows = prizes.map((p, i) => ({
      id: p.id,
      slug,
      rank: i + 1,
      name: p.name,
      name_i18n: p.nameI18n ?? null,
      remaining: Math.max(0, Math.floor(p.remaining) || 0),
      requires_shipping: p.requiresShipping,
      batch_cap_ratio: p.batchCapRatio ?? null,
    }))

    /**
     * 사라진 상품을 지운다 — **id 목록을 필터 문자열로 조립하지 않는다.**
     * `.not('id','in','(...)')` 는 값을 직접 이어 붙이는 자리라 이스케이프가 어긋나면
     * 조용히 아무것도 안 지우거나 엉뚱한 걸 지운다. 남은 id 를 읽어와 JS 에서 차집합을 내고
     * `.in()` 으로 지우면 그 조립이 사라진다.
     */
    const { data: existing, error: readError } = await client
      .from('prizes')
      .select('id')
      .eq('slug', slug)
    if (readError) throw new Error(readError.message)

    const keep = new Set(rows.map((r) => r.id))
    const drop = (existing ?? []).map((r) => r.id as string).filter((id) => !keep.has(id))
    if (drop.length) {
      const { error } = await client.from('prizes').delete().eq('slug', slug).in('id', drop)
      if (error) throw new Error(error.message)
    }

    if (rows.length) {
      const { error } = await client.from('prizes').upsert(rows)
      if (error) throw new Error(error.message)
    }
  },

  async getSettings(slug) {
    const { data, error } = await (await db())
      .from('luckydraw_settings')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()
    if (error) throw new Error(error.message)
    if (!data) return { ...DEFAULT_SETTINGS }
    return {
      displayMode: (data.display_mode as LuckydrawSettings['displayMode']) ?? 'both',
      locked: data.locked === true,
      closed: data.closed === true,
      rehearsal: data.rehearsal === true,
      batchCapEnabled: data.batch_cap_enabled === true,
      // 새 컬럼(0012). 없으면(마이그레이션 전) 기본 켜짐으로 — select('*') 라 컬럼이 없어도 안 깨진다
      showPrizePreview: data.show_prize_preview ?? true,
      showPrizeCount: data.show_prize_count ?? true,
    }
  },

  async saveSettings(slug, settings) {
    const client = await db()
    const { error } = await client.from('luckydraw_settings').upsert({
      slug,
      display_mode: settings.displayMode,
      locked: settings.locked,
      closed: settings.closed,
      rehearsal: settings.rehearsal,
      batch_cap_enabled: settings.batchCapEnabled,
    })
    if (error) throw new Error(error.message)
    /**
     * 경품 미리보기 토글은 **별도로** 쓴다 — 0012 컬럼이 아직 없는 배포에서도 위 저장(마감·잠금
     * 등)은 그대로 돌아야 하기 때문이다. 컬럼이 없으면 이 update 만 조용히 실패한다(무시).
     * 0012 를 적용하면 그때부터 저장된다.
     */
    await client
      .from('luckydraw_settings')
      .update({
        show_prize_preview: settings.showPrizePreview,
        show_prize_count: settings.showPrizeCount,
      })
      .eq('slug', slug)
  },

  /**
   * 추첨 — 서버 함수 한 발. 재고 검사·차감·기록이 그 안에서 원자적으로 일어난다.
   * 실패 메시지는 서버가 한국어로 준다 (마감·재고 부족·권한 없음) — 그대로 보여주면 된다.
   */
  async draw(slug, count) {
    const { data, error } = await (await db()).rpc('draw_prizes', {
      target: slug,
      draw_count: count,
    })
    if (error) throw new Error(error.message)
    return data as DrawResult
  },

  /**
   * 배송 정보 — 방문자가 **넣을 수만** 있다 (RLS). 넣은 본인도 다시 못 읽는다.
   * 읽을 수 있으면 그 슬롯 당첨자 전원의 이름·연락처·주소가 anon 키로 긁힌다.
   */
  async submitShipping(slug, entry) {
    const { error } = await (await db()).from('shipping_entries').insert({
      slug,
      name: entry.name,
      phone: entry.phone,
      address: entry.address,
      prizes: entry.prizes,
    })
    if (error) throw new Error(error.message)
  },

  async listShipping(slug) {
    const { data, error } = await (await db())
      .from('shipping_entries')
      .select('*')
      .eq('slug', slug)
      .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return (data ?? []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      phone: row.phone as string,
      address: row.address as string,
      prizes: (row.prizes ?? []) as ShippingEntry['prizes'],
      createdAt: row.created_at as string,
    }))
  },

  /**
   * 재고·설정 구독 — 다른 기기가 뽑거나 주최자가 마감하면 그 자리에서 알려준다.
   *
   * **무엇이 바뀌었는지는 안 본다.** 바뀌었다는 사실만 받고 화면이 다시 읽는다:
   * 이벤트 페이로드로 상태를 조립하면 놓친 이벤트 하나에 화면과 DB 가 갈라진다
   * (재연결 중에 일어난 변화는 아예 안 온다). 다시 읽으면 늘 서버가 맞다.
   */
  watch(slug, onChange) {
    let channel: { unsubscribe: () => void } | null = null
    let cancelled = false

    void db().then((client) => {
      if (cancelled) return
      const ch = client
        .channel(`luckydraw:${slug}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'prizes', filter: `slug=eq.${slug}` },
          onChange
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'luckydraw_settings',
            filter: `slug=eq.${slug}`,
          },
          onChange
        )
        .subscribe()
      channel = ch
    })

    return () => {
      cancelled = true
      channel?.unsubscribe()
    }
  },

  /** 배송이 끝나면 **지우는 게 맞다** — 남겨둘 이유가 없는 개인정보다 */
  async clearShipping(slug) {
    const { error } = await (await db()).from('shipping_entries').delete().eq('slug', slug)
    if (error) throw new Error(error.message)
  },

  /**
   * 구매자 전용 패스 — 추첨이 끝난 뒤 **따로** 발급한다 (`0048_luckydraw_pass.sql`).
   * 같은 batch 로 다시 불러도 같은 토큰이 온다. 옵션이 꺼졌거나 내용이 비면 null.
   */
  async issuePass(slug, batchId) {
    const { data, error } = await (await db()).rpc('luckydraw_pass_issue', {
      target: slug,
      batch: batchId,
    })
    if (error) throw new Error(error.message)
    return (data as string | null) ?? null
  },

  /** 처음 연 기기에 묶인다 — 거절은 예외가 아니라 값(`ok:false`)으로 온다 */
  async openPass(slug, token) {
    const { data, error } = await (await db()).rpc('luckydraw_pass_open', {
      target: slug,
      tok: token,
      subj: visitorId(),
    })
    if (error) throw new Error(error.message)
    return data as PassOpenResult
  },

  async getPassConfig(slug) {
    const { data, error } = await (await db())
      .from('luckydraw_pass_config')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()
    if (error) throw new Error(error.message)
    return {
      title: (data?.title as string) ?? '',
      message: (data?.message as string) ?? '',
      linkUrl: (data?.link_url as string) ?? '',
      linkLabel: (data?.link_label as string) ?? '',
      qrText: (data?.qr_text as string) ?? '',
      qrCaption: (data?.qr_caption as string) ?? '',
    }
  },

  async savePassConfig(slug, c: PassConfig) {
    const { error } = await (await db()).from('luckydraw_pass_config').upsert({
      slug,
      title: c.title.trim(),
      message: c.message.trim(),
      link_url: c.linkUrl.trim(),
      link_label: c.linkLabel.trim(),
      qr_text: c.qrText.trim(),
      qr_caption: c.qrCaption.trim(),
    })
    if (error) throw new Error(error.message)
  },

  /** 현황 — 리허설로 나간 건 세지 않는다 (시연 중에 찍어 본 것까지 세면 숫자가 거짓이 된다) */
  async passStats(slug) {
    const { data, error } = await (await db())
      .from('luckydraw_passes')
      .select('opened_at')
      .eq('slug', slug)
      .eq('rehearsal', false)
    if (error) throw new Error(error.message)
    const rows = data ?? []
    return { issued: rows.length, opened: rows.filter((r) => r.opened_at).length }
  },
}

/**
 * Supabase 가 없으면 **흉내 내지 않는다** (`OrganizersRepo` 와 같은 이유).
 * 여기서 localStorage 로 재고를 굴리면 기기마다 재고가 따로 놀아, 로컬에선 멀쩡한데
 * 현장에서 이중 당첨이 나는 상태가 된다. 차라리 못 한다고 말하는 게 낫다.
 */
const unavailable = () => {
  throw new Error('Supabase 를 붙여야 럭키드로우를 쓸 수 있어요')
}

export const localLuckydraw: LuckydrawRepo = {
  ready: () => false,
  async listPrizes() {
    return []
  },
  async report() {
    return []
  },
  async savePrizes() {
    unavailable()
  },
  async getSettings() {
    return { ...DEFAULT_SETTINGS }
  },
  async saveSettings() {
    unavailable()
  },
  async draw(): Promise<DrawResult> {
    return unavailable()
  },
  async submitShipping() {
    unavailable()
  },
  async listShipping() {
    return []
  },
  async clearShipping() {
    unavailable()
  },
  // 구독할 저장소가 없다 — 되돌리는 함수만 모양 맞춰 돌려준다
  watch() {
    return () => {}
  },
  async issuePass() {
    return null
  },
  async openPass(): Promise<PassOpenResult> {
    return { ok: false, reason: 'missing' }
  },
  async getPassConfig() {
    return { title: '', message: '', linkUrl: '', linkLabel: '', qrText: '', qrCaption: '' }
  },
  async savePassConfig() {
    unavailable()
  },
  async passStats() {
    return { issued: 0, opened: 0 }
  },
}
