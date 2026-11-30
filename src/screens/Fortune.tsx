import { Disclaimer } from '@/components/Disclaimer'
import { ChevronRight } from 'lucide-react'

import { CardBack } from '@/components/CardBack'
import { DecorStickers } from '@/components/DecorStickers'
import { BrandTitle } from '@/components/BrandTitle'
import { StarField } from '@/components/StarField'
import { TOPIC_CATEGORIES } from '@/data/categories'
import { useBrandHero } from '@/slot/tabs'
import { useQuestions } from '@/lib/questions'
import { useSlotPath } from '@/slot/useSlotPath'
import { useSlot } from '@/slot/SlotProvider'
import { shownCategories } from '@/data/tarot'
import styles from './Fortune.module.css'
import { useT } from '@/i18n'

/**
 * 운세 탭 — 주제별 뽑기 + 관리자가 등록한 질문 타로.
 * 둘 다 "궁금한 걸 골라 뽑는다"는 같은 성격이라 한 탭에 둔다.
 * 기간 운세(오늘·주간·월간)는 매일 여는 리추얼이라 홈에 있다.
 *
 * **기본 운세를 다 끈 슬롯** — 이 화면이 곧 첫 화면이고 질문 타로만 남는다. 「운세」·「질문 타로」
 * 제목은 고를 게 하나뿐이라 뜻이 없고, 로고·행사명이 들어갈 자리가 없어 밋밋했다. 그래서
 * 홈처럼 **별 배경 + 로고 + 카드 세 장** 히어로로 세우고 제목은 뺀다.
 * **탭이 하나뿐인 슬롯**(`useSoloShell`)도 제목 자리에 로고를 싣는다 — 상단 네비가 없어
 * 넓은 화면에서도 로고가 보일 곳이 여기뿐이다.
 */
export function Fortune() {
  const t = useT()
  const { go } = useSlotPath()
  const { questions, status } = useQuestions()
  // 최고관리자가 끈 주제별 운세는 빠진다 — 다 끄면 질문 타로만 남는다 (`src/data/tarot.ts`)
  const topics = shownCategories(useSlot(), TOPIC_CATEGORIES)
  const { onlyQuestions, hero } = useBrandHero()

  return (
    <div className={`screen ${hero ? styles.hero : ''}`} data-fortune-hero={hero || undefined}>
      {hero ? (
        <>
          <StarField className={styles.stars} />
          {/*
            * 로고 + 위쪽 스티커(곰·별)는 뽑기·결과 화면과 **같은 부품**(`BrandTitle`) — 세 화면에서
            * 크기·자리가 같아야 화면을 넘길 때 머리가 흔들리지 않는다 (11/30). 아래쪽 스티커만 히어로가 단다.
            */}
          <BrandTitle title={t('질문 타로')} />
          <header className={styles.heroHead}>
            <DecorStickers variant="hero" />
            {onlyQuestions && (
              <div className={styles.fan} aria-hidden="true" data-fan-table>
                {[0, 1, 2].map((i) => (
                  <span key={i} className={`play-card ${styles.fanCard}`}>
                    <CardBack />
                  </span>
                ))}
              </div>
            )}
            <p className="t-text-l">{t('무엇이 궁금한가요?')}</p>
            {onlyQuestions && <p className="t-text-xs t-muted">{t('질문을 고르면 카드가 답해 드려요')}</p>}
          </header>
        </>
      ) : (
        <>
          <h1 className="t-title-l screen__title">{t('운세')}</h1>
          <p className="t-text-m screen__lead">{t('무엇이 궁금한가요?')}</p>
        </>
      )}

      {topics.length > 0 && (
      <div className="grid-2">
        {topics.map(({ id, label, desc, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className="surface surface--outlined tile"
            onClick={() => go(`draw/${id}`)}
          >
            <Icon size={24} strokeWidth={1.75} className="icon-accent" aria-hidden="true" />
            <span className="t-text-l">{t(label)}</span>
            <span className="t-text-xs t-muted">{t(desc)}</span>
          </button>
        ))}
      </div>
      )}

      {/* 기본 운세를 다 껐는데 질문도 아직 없다 — 빈 화면 대신 사정을 말한다 */}
      {topics.length === 0 && status !== 'loading' && questions.length === 0 && (
        <p className={`t-text-m t-muted ${styles.empty}`} data-fortune-empty>
          {t('아직 준비 중인 질문이에요. 조금만 기다려 주세요.')}
        </p>
      )}

      {/* 질문은 주최자가 관리하는 원격 데이터 — 불러오는 동안 자리를 잡아둔다 */}
      {(status === 'loading' || questions.length > 0) && (
        <section className={`${styles.questions} ${onlyQuestions ? styles.questionsOnly : ''}`}>
          {/* 질문만 남았으면 「질문 타로」 제목은 로고가 대신한다 */}
          {!onlyQuestions && <h2 className="t-title-s section__head">{t('질문 타로')}</h2>}
          {status === 'loading' ? (
            <ul className="stack" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <li key={i} className={`skeleton ${styles.questionSkeleton}`} />
              ))}
            </ul>
          ) : (
            <ul className="stack">
              {questions.map(({ id, question }, n) => (
                <li key={id}>
                  <button
                    type="button"
                    className="surface surface--outlined list-row"
                    onClick={() => go(`question/${id}`)}
                  >
                    {/* 동화책 느낌에서만 보이는 번호 배지 (look.css) */}
                    <span className="q-badge" aria-hidden="true">
                      Q{n + 1}
                    </span>
                    <span className="t-text-m" data-question-text>
                      {question}
                    </span>
                    <ChevronRight
                      size={20}
                      strokeWidth={2}
                      className="icon-muted"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <Disclaimer />
    </div>
  )
}
