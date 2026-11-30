/**
 * 무대 휘장 — 포스터(「Chani's TAROT」) 맨 위의 분홍 물결 커튼 장식을 화면 맨 위에 건다.
 * 동화책 테두리 느낌(`look: storybook`)에서만 셸이 그린다 (`App.tsx`). 색은 테마 토큰 —
 * 휘장 = wash, 선 = 글자색, 술 = 띠색(border). 장식이라 누를 수 없고 화면 읽기에서도 빠진다.
 */
export function StageValance() {
  return (
    <svg className="stage-valance" aria-hidden="true" width="100%" height="34" preserveAspectRatio="none">
      <defs>
        <pattern id="valance-scallop" width="44" height="34" patternUnits="userSpaceOnUse">
          <path
            d="M0 0 H44 V8 Q22 34 0 8 Z"
            fill="var(--color-wash)"
            stroke="var(--look-ink)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="24" r="3" fill="var(--color-border)" stroke="var(--look-ink)" strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect width="100%" height="34" fill="url(#valance-scallop)" />
      <rect width="100%" height="8" fill="var(--color-wash)" />
      <line x1="0" y1="8" x2="100%" y2="8" stroke="var(--look-ink)" strokeWidth="2" />
    </svg>
  )
}
