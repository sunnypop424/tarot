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
import { drawResultCard } from './resultCard'

/**
 * 질문 타로 결과를 **그림 한 장으로** — 질문 · 카드 · 답변.
 *
 * 주제별 운세 결과엔 이미 저장이 있었는데(`Draw.tsx` 의 `useResultImage`) 질문 타로만 없었다.
 * 그런데 생카에서 방문자가 SNS 에 올리는 건 거의 질문 쪽이다 — 주최자가 쓴 질문과 답이
 * 행사의 얼굴이다. 같은 합성기(`resultCard.ts`)를 그대로 쓰고, 머리에 카테고리 대신
 * **질문**, 본문에 **화면과 같은 답변**(`answerFor`)을 넣는다.
 *
 * 이미지는 **폰 안에서 만든다** — 서버로 안 간다. 추가 트래픽은 카드 앞면 한 장을 다시 받는
 * 것뿐인데, 화면이 이미 받아 둔 걸 브라우저 캐시가 준다.
 *
 * 못 만들면(카드 이미지 CORS 등) 저장 버튼만 안 생기고 결과는 그대로 뜬다.
 */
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
    const first = drawn[0]
    const card = lc(first.card)

    void drawResultCard({
      eventTitle: slot.name,
      kicker: text,
      reversedLabel: t('역방향'),
      cards: drawn.map((d) => ({
        name: lc(d.card).name,
        nameEn: d.card.nameEn,
        reversed: d.orientation === 'reversed',
        position: '',
        image: cardFrontSrc(slot.theme, d.card.id) ?? undefined,
      })),
      // 화면이 보여준 그 답 — 저장물만 다른 말을 하면 안 된다
      body: answerFor(question, { ...first, card }, lang).text,
      bodyMaxLines: 12,
      date: new Date().toLocaleDateString(lang).replace(/\.$/, '').replace(/\s/g, ''),
      logo: slot.theme.assets.logo ?? undefined,
      colors: {
        bg: c.canvas,
        head: c.fg1,
        sub: c.fg2,
        line: c.border,
        accent: c.primary,
        cardFrom: c.cardBackFrom,
        cardTo: c.cardBackTo,
      },
      fontFamily: getComputedStyle(document.body).fontFamily || 'sans-serif',
    })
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
