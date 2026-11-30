import { useEffect, useState } from 'react'

import { releaseResult, saveResult, shareResult, type ResultImage } from '@/lib/compose'
import { cardFrontSrc } from '@/lib/theme'
import { answerFor } from '@/lib/answer'
import { pick } from '@/data/multilingual'
import { useSlot } from '@/slot/SlotProvider'
import { useLang } from '@/i18n'
import { useCardText } from '@/i18n/cardText'
import type { DrawnCard } from '@/types/card'
import type { Question } from '@/types/question'
import { tarotDisplay } from '@/data/tarot'
import { fontStack, loadWebfont } from '@/data/fonts'
import { drawQuestionCard } from './questionCard'

/**
 * 질문 타로 결과를 **그림 한 장으로** — 질문 · 카드 · 답변.
 *
 * 생카에서 방문자가 SNS 에 올리는 건 거의 질문 쪽이다 — 주최자가 쓴 질문과 답이 행사의 얼굴이다.
 * 처음엔 주제별 운세 합성기(`resultCard.ts`)를 같이 썼는데, 행사 쪽이 머리·꼬리 문구(해시태그·
 * 주최 표기)와 화면 같은 겉모습을 원해서 전용 합성기(`questionCard.ts`)로 갈랐다. 본문은 여전히
 * **화면과 같은 답변**(`answerFor`)이다.
 *
 * 이미지는 **폰 안에서 만든다** — 서버로 안 간다. 추가 트래픽은 카드 앞면 한 장을 다시 받는
 * 것뿐인데, 화면이 이미 받아 둔 걸 브라우저 캐시가 준다.
 *
 * 못 만들면(카드 이미지 CORS 등) 저장 버튼만 안 생기고 결과는 그대로 뜬다.
 */
/**
 * 글꼴 스타일시트(`loadWebfont` 의 `<link>`)가 다 온 뒤 — 그 전엔 `@font-face` 가 아직 없어서
 * `document.fonts.load` 가 아무것도 못 찾고 바로 끝난다. 너무 늦으면(4초) 기다리지 않는다.
 */
function sheetReady(domId: string): Promise<void> {
  return new Promise((done) => {
    const el = document.getElementById(domId)
    if (!(el instanceof HTMLLinkElement) || el.sheet) return done()
    el.addEventListener('load', () => done(), { once: true })
    el.addEventListener('error', () => done(), { once: true })
    window.setTimeout(done, 4000)
  })
}

export function useQuestionImage(question: Question, drawn: DrawnCard[]) {
  const slot = useSlot()
  const { lang, t } = useLang()
  const lc = useCardText()
  const [image, setImage] = useState<ResultImage | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const text = pick(question.question, question.questionI18n, lang)

  useEffect(() => {
    let alive = true
    let made: ResultImage | null = null
    const c = slot.theme.colors
    const a = slot.theme.assets
    const tarot = tarotDisplay(slot)
    const first = drawn[0]
    const card = lc(first.card)

    /**
     * 머리글 글꼴을 **먼저 받는다** — 캔버스는 웹폰트를 기다려 주지 않아서, 안 받은 채 그리면
     * 본문 글꼴로 조용히 대신 그린다. 머리글 글자만 받는다(Google Fonts 는 글자 범위별로 쪼개 준다).
     */
    const fontId = tarot.saveImage.font
    const headFont = fontId ? fontStack(fontId) : undefined
    const ready = headFont
      ? (loadWebfont(fontId), sheetReady(`webfont-${fontId}`)).then(() =>
          document.fonts.load(`400 66px ${headFont}`, tarot.saveImage.header || 'A').catch(() => [])
        )
      : Promise.resolve([])

    void ready.then(() => drawQuestionCard({
      headFont,
      header: tarot.saveImage.header,
      footer: tarot.saveImage.footer,
      eventTitle: slot.name,
      logo: a.logo ?? a.logoVertical ?? a.logoSymbol ?? undefined,
      question: text,
      card: {
        name: card.name,
        reversed: first.orientation === 'reversed',
        image: cardFrontSrc(slot.theme, first.card.id) ?? undefined,
      },
      reversedLabel: t('역방향'),
      // 화면이 보여준 그 답 — 저장물만 다른 말을 하면 안 된다
      body: answerFor(question, { ...first, card }, lang).text,
      look: tarot.look,
      pattern: a.backgroundPattern ?? undefined,
      stickers: tarot.stickers,
      colors: {
        bg: c.canvas,
        surface: c.surface,
        head: c.fg1,
        sub: c.fg2,
        line: c.border,
        accent: c.primary,
        // 머리글 그림자 — 연분홍 바탕 위에서 보이는 포인트색 (wash 는 바탕과 너무 가깝다)
        pop: c.accent,
        onAccent: c.onPrimary,
        table: c.primary,
        pop2: c.wash,
      },
      fontFamily: getComputedStyle(document.body).fontFamily || 'sans-serif',
    }))
      .then((img) => {
        made = img
        if (alive) setImage(img)
        else releaseResult(img)
      })
      .catch(() => {
        /* 못 만들어도 결과는 보여준다 — 저장 버튼만 안 생긴다 */
      })

    return () => {
      alive = false
      if (made) releaseResult(made)
    }
    // 뽑은 카드가 바뀌면 결과 화면이 통째로 다시 만들어진다. 언어(번역 사전)가 바뀌면 다시 그린다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lc, text])

  const filename = `${slot.name}-${text.slice(0, 20)}.png`

  /** '저장' 과 '공유' 는 다른 일을 한다 — 새 탭으로 떨어지면 직접 눌러야 한다고 말해준다 */
  const run = async (kind: 'save' | 'share') => {
    if (!image) return
    const how = kind === 'save' ? await saveResult(image, filename) : await shareResult(image, filename)
    setNote(how === 'opened' ? '새 탭에서 사진을 길게 눌러 저장해 주세요.' : null)
  }

  return { image, note, save: () => run('save'), share: () => run('share') }
}
