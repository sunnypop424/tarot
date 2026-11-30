import type { ReactNode } from 'react'

import { DecorStickers } from '@/components/DecorStickers'
import { Logo } from '@/components/Logo'
import { useBrandHero } from '@/slot/tabs'
import styles from './BrandTitle.module.css'

/**
 * 화면 제목 자리 — 보통은 글자 제목, **기본 운세를 다 끈 슬롯**(또는 탭이 하나뿐인 슬롯)에선
 * 가운데 로고 (`useBrandHero`). 질문 타로밖에 없는데 「질문 타로」 라고 적으면 가를 게 없고,
 * 행사 로고가 들어갈 자리가 없어진다.
 *
 * 로고로 바꿔도 **제목은 `h1` 으로 남긴다**(화면 읽기용, `sr-only`) — 화면 구조는 그대로다.
 * 넓은 화면에서 상단 네비가 이미 로고를 실으면(탭이 둘 이상) 여기 로고는 CSS 가 숨긴다 —
 * 운세 화면 히어로와 같은 규칙.
 *
 * 리드(`children`)는 로고 아래 가운데로 따라온다 — 로고만 가운데고 글은 왼쪽이면 어긋나 보인다.
 */
export function BrandTitle({ title, children }: { title: string; children?: ReactNode }) {
  const { hero, solo } = useBrandHero()
  if (!hero) {
    return (
      <>
        <h1 className="t-title-l screen__title">{title}</h1>
        {children}
      </>
    )
  }
  return (
    <header className={styles.head} data-brand-title>
      <h1 className="sr-only">{title}</h1>
      <DecorStickers variant="title" />
      {/* 세 화면(질문 목록·뽑기·결과) 같은 크기 — 덱을 밀어내지 않을 만큼 상한 (11/30) */}
      <Logo className={`${styles.logo} ${solo ? styles.always : ''}`} maxHeight={72} />
      {children}
    </header>
  )
}
