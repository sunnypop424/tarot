/**
 * 영어 사전 — **키는 한국어 원문 그 자체다** (`src/i18n/index.tsx` 머리말).
 *
 * ── 여기 없는 문장은 한국어로 나온다 ──────────────────
 *
 * 그게 이 설계의 핵심이다. 사전을 한 번에 다 채울 수 없으므로(화면에 보이는 한국어가 1,500줄
 * 남짓이다) **빠진 자리가 고장이 아니라 한국어**여야 한다. 채워 넣는 건 이 파일만 고치면 되고,
 * 화면 코드는 다시 안 건드린다.
 *
 * ── 무엇을 일부러 안 넣었나 ──────────────────────────
 *
 * **표본 데이터는 안 넣는다.** 편집기 미리보기에 쓰는 가짜 쪽지("생일 축하해요"), 표본 설문
 * 선택지("청량"), 표본 문항("우리 최애가 데뷔한 해는?") 같은 것들. 그건 화면 문구가 아니라
 * **주최자가 적을 내용의 자리 표시**라, 영어로 바꾸면 오히려 "이 서비스는 영어로 운영되는구나"
 * 로 잘못 읽힌다. 실제 행사에서는 주최자가 쓴 한국어가 그 자리에 온다.
 *
 * 같은 이유로 카드 이름·칭호·상품명도 없다 — 그건 데이터다.
 *
 * **폰트 이름도 안 넣는다** ('나눔손글씨 펜', 'Pretendard (깔끔함 · 기본)' …) — 고유명사고,
 * 그 폰트로 그려져야 뜻이 통한다. **팔레트 색 이름**('첫눈'·'노을' …)과 **편집기 전용 힌트**
 * (`src/data/*` 의 display 설정 설명 — 편집기는 한국어 고정)도 같다. 그래서
 * `i18n-scan --missing` 에 이런 것들이 남는 건 **일부러 안 채운 것**이지 빠뜨린 게 아니다.
 *
 * ── 말투 ─────────────────────────────────────────────
 *
 * 한국어 쪽이 해요체(부드럽고 짧게)라 영어도 같은 결로 간다: 짧은 문장, 명령형 대신 청유형,
 * 느낌표는 한국어가 쓴 자리에만. 화면 폭이 좁으므로 **한국어보다 길어지지 않게** 줄인다.
 */

export const EN: Record<string, string> = {
  // ── 공통 · 셸 ─────────────────────────────────────
  '홈': 'Home',
  '운세': 'Fortune',
  '도감': 'Cards',
  '주요 메뉴': 'Main menu',
  '카드 도감': 'Card index',
  '언어 / Language': '언어 / Language',
  '닫기': 'Close',
  '확인': 'OK',
  '확인 중…': 'Checking…',
  '목록으로': 'Back to list',
  '돌아가기': 'Back',
  '새로고침': 'Refresh',
  '다시 확인': 'Check again',
  '이전 페이지': 'Previous page',
  '다음 페이지': 'Next page',
  '페이지': 'Page',
  '페이지를 찾을 수 없어요': 'Page not found',
  '찾으시는 내용이 없어요.': "We couldn't find that.",
  '행사가 끝났어요': 'This event has ended',
  '없는 운세': 'No such reading',
  '없는 질문': 'No such question',
  '없는 카드': 'No such card',
  '없음': 'None',
  '이름': 'Name',
  '(선택)': '(optional)',
  '미리보기': 'Preview',
  '마감': 'Closed',
  '마감됨': 'Closed',
  '마감됐어요': "It's closed",
  '진행 중': 'Open',
  '개수': 'Count',
  '기간': 'Period',
  '연락처': 'Contact',
  '주소': 'Address',
  '한 개 늘리기': 'Add one',
  '한 개 줄이기': 'Remove one',
  '비밀번호 보기': 'Show password',
  '비밀번호 숨기기': 'Hide password',
  '아이디': 'ID',
  '체험용 화면이에요.': 'This is a demo page.',
  '백엔드가 연결된 배포에서만 동작해요.': 'This only works on a deployment with the backend connected.',
  '이벤트를 확인해 주세요': 'Please check the event',

  // ── 타로 ──────────────────────────────────────────
  '카드 뽑기': 'Draw a card',
  '카드를 눌러 한 장을 골라 주세요': 'Tap a card to pick one',
  '카드 다시 섞기': 'Shuffle again',
  '카드를 섞고 있어요…': 'Shuffling…',
  '섞는 중…': 'Shuffling…',
  '카드를 뽑는 중…': 'Drawing…',
  '카드를 읽고 있어요': 'Reading your cards',
  '잠시만요, 카드들을 이어 읽고 있어요': 'One moment — connecting your cards',
  '수정구슬': 'Crystal ball',
  '다 골랐어요': 'All picked',
  '뽑은 카드': 'Your cards',
  '뽑힌 카드': 'Cards drawn',
  '역방향': 'Reversed',
  '(역방향)': '(reversed)',
  '정방향': 'Upright',
  '종합': 'Overall',
  '애정': 'Love',
  '금전': 'Money',
  '직업': 'Career',
  '조언': 'Advice',
  '상징': 'Symbolism',
  '수트': 'Suit',
  '메이저': 'Major',
  '메이저 아르카나': 'Major Arcana',
  '마이너 아르카나': 'Minor Arcana',
  '메이저 22장': 'Major Arcana (22)',
  '78장': 'All 78',
  '{deck}의 의미를 살펴보세요.': 'Browse the meanings of {deck}.',
  '질문 타로': 'Ask a question',
  '무엇이 궁금한가요?': 'What would you like to ask?',
  '타로는 재미와 성찰을 위한 것이에요.': 'Tarot is for fun and reflection.',
  '좌우로 넘겨 보세요': 'Swipe left and right',
  '저장': 'Save',
  '공유': 'Share',

  // ── 결과 저장·공유 (여러 서비스가 같이 쓴다) ──────
  '사진을 길게 눌러 저장': 'Press and hold the photo to save',
  '새 탭에서 사진을 길게 눌러 저장해 주세요.': 'Open the new tab, then press and hold the photo to save.',
  '사진을 만들지 못했어요.': "We couldn't create the image.",
  '사진을 열지 못했어요.': "We couldn't open the image.",
  '캔버스를 쓸 수 없어요': 'Canvas is unavailable',
  '합성된 인증샷': 'Your framed photo',

  // ── 럭키드로우 ────────────────────────────────────
  '뽑기': 'Draw',
  '몇 개를 뽑을까요?': 'How many draws?',
  '뽑는 중…': 'Drawing…',
  '뽑지 못했어요': "We couldn't draw",
  '경품 미리보기': 'See the prizes',
  '이런 경품들을 준비했어요.': "Here's what you can win.",
  '준비된 경품': 'Prizes',
  '어떤 경품이 있는지 확인해보세요!': 'See what you could win!',
  '긁어서 확인': 'Scratch to reveal',
  '당첨 결과': 'Your prize',
  '전체 결과': 'All results',
  '리허설': 'Rehearsal',
  '연습': 'Practice',
  '재고는 줄지 않았어요': 'Stock was not reduced',
  '상품 정보를 불러오지 못했어요': "We couldn't load the prize list",
  '관리자로 로그인': 'Staff sign in',
  '관리자 페이지로 이동': 'Go to admin',
  '배송 정보 입력': 'Shipping details',
  '배송 대상 상품': 'Items to be shipped',
  '당첨 상품 수령을 위해 아래 정보를 입력해주세요.': 'Please fill in the details below so we can send your prize.',
  '받는 분': 'Recipient',
  '연락 받으실 번호': 'Phone number',
  '받으실 주소': 'Delivery address',
  '개인정보 수집·이용 동의': 'Consent to collection and use of personal data',
  '개인정보 수집·이용 안내': 'About collecting your personal data',
  '보내기': 'Send',
  '보내는 중…': 'Sending…',
  '보냈어요': 'Sent',
  '보내지 못했어요': "We couldn't send it",
  '보내지 못했어요. 스태프에게 알려주세요.': "We couldn't send it. Please let a staff member know.",
  '배송 정보가 스태프에게 전달됐어요.': 'Your shipping details were sent to the staff.',
  '참여해 주셔서 고마워요': 'Thanks for joining',

  // ── 롤링페이퍼 · 소원나무 · 영상회 ─────────────────
  '벽': 'Wall',
  '나무': 'Tree',
  '한마디': 'Message',
  '메시지': 'Message',
  '메시지 남기기': 'Leave a message',
  '한마디를 남겨 주세요': 'Leave a message',
  '남기면 바로 벽에 붙어요.': 'It goes up on the wall right away.',
  '남길 이름': 'Your name',
  '닉네임': 'Nickname',
  '쪽지 색': 'Note colour',
  '등불 색': 'Lantern colour',
  '글씨체': 'Handwriting',
  '기본 글씨체': 'Default handwriting',
  '스티커': 'Sticker',
  '장식': 'Charm',
  '여기에 메시지가 보여요': 'Your message appears here',
  '적은 소원이 여기에 보여요': 'Your wish appears here',
  '내 등불 미리보기': 'Preview your lantern',
  '남기는 중…': 'Posting…',
  '거는 중…': 'Hanging…',
  '남기지 못했어요. 잠시 뒤 다시 시도해 주세요.': "We couldn't post it. Please try again in a moment.",
  '걸지 못했어요. 잠시 뒤 다시 시도해 주세요.': "We couldn't hang it. Please try again in a moment.",
  '이 표현은 남길 수 없어요': "That wording isn't allowed",
  '첫 메시지를 남겨 보세요': 'Be the first to leave a message',
  '아직 걸린 소원이 없어요': 'No wishes yet',
  '{name} 교환권': '{name} voucher',
  '{name} 응모하기': 'Enter for {name}',
  '지금까지 걸린 소원 {n}': '{n} wishes so far',
  '첫 소원을 걸어 보세요.': 'Be the first to hang one.',
  '아직 한마디가 없어요': 'No messages yet',
  '아직 한마디가 없어요 — QR 로 들어와 남기면 여기에 떠요':
    'No messages yet — scan the QR code and yours will appear here',
  '지금은 한마디를 받지 않아요': "We're not taking messages right now",
  '이 기기에서 남길 수 있는 만큼 다 남기셨어요': "You've left all the messages this device can",
  '체험용 페이지라 남긴 한마디는 저장되지 않아요': "This is a demo page, so messages aren't saved",
  '상영 전': 'Before the screening',
  '상영 제어': 'Screening controls',
  '상영 제어는 주최자만 써요': 'Only the organiser uses the screening controls',
  '엔딩크레딧': 'End credits',
  '말풍선 뜨는 중': 'Messages are showing',
  '잠시 감춤': 'Hide for now',
  '끝나면 크레딧이 자동으로': 'Credits roll automatically at the end',
  '크레딧 시점이 지났어요': 'The credits time has passed',
  '관리 화면에서 영상 길이를 적어두시면 크레딧이 자동으로 떠요.':
    'Set the running time in the admin screen and the credits will roll automatically.',

  // ── 포토존 ────────────────────────────────────────
  '촬영': 'Take a photo',
  '프레임 고르기': 'Choose a frame',
  '프레임 바꾸기': 'Change frame',
  '카메라 전환': 'Switch camera',
  '카메라 프리뷰': 'Camera preview',
  '카메라를 켜는 중…': 'Starting the camera…',
  '카메라를 열 수 없어요': "We can't open the camera",
  '아직 카메라가 준비되지 않았어요.': 'The camera is not ready yet.',
  '카메라 권한이 꺼져 있어요. 허용하거나, 사진을 올려서 만들 수 있어요.':
    'Camera access is off. Allow it, or upload a photo instead.',
  '이 기기에 쓸 수 있는 카메라가 없어요. 사진을 올려 주세요.':
    'No camera is available on this device. Please upload a photo.',
  '이 주소에서는 카메라를 쓸 수 없어요. 사진을 올려서 만들어 주세요.':
    'The camera is unavailable on this address. Please upload a photo instead.',
  '카메라를 열지 못했어요. 다른 앱에서 쓰고 있는지 확인하거나, 사진을 올려 주세요.':
    "We couldn't open the camera. Check whether another app is using it, or upload a photo.",

  // ── 실시간 투표 ───────────────────────────────────
  '하나만 고르기': 'Pick one',
  '하나만 고를 수 있어요': 'You can pick only one',
  '내 선택': 'Your pick',
  '참여함 · 결과 보기': 'Voted · see results',
  '이미 참여한 설문이에요': "You've already voted in this poll",
  '투표하지 못했어요.': "We couldn't record your vote.",
  '표 수는 공개하지 않아요': 'Vote counts are hidden',

  // ── 방문 스탬프 ───────────────────────────────────
  '암호': 'Code',
  '암호가 맞지 않아요': "That code doesn't match",
  '참여하고 받은 암호를 입력해 주세요': 'Enter the code you were given',
  '모은 도장': 'Stamps collected',
  '도장을 찍었어요': 'Stamp added',
  '판을 다 채웠어요': 'Your card is full',
  '판을 다 채웠어요!': 'Your card is full!',
  '오늘의 판이에요 · 자정에 초기화돼요.': "Today's card · it resets at midnight.",
  '지금은 스탬프를 쓸 수 없어요.': 'Stamps are unavailable right now.',

  // ── 선물 · 교환 (스탬프 · 모의고사 공용) ───────────
  '교환권 번호': 'Voucher number',
  '교환권 보기': 'See your voucher',
  '내 선물 보기': 'See your gift',
  '받는 선물': 'Your gift',
  '실물을 받아 가세요': 'Collect it in person',
  '카운터에서 이 코드를 보여 주세요': 'Show this code at the counter',
  '카운터에 이 번호를 보여 주세요': 'Show this number at the counter',
  '선물 응모하기': 'Enter the draw',
  '응모하기': 'Enter',
  '응모했어요': "You're entered",
  '응모하지 못했어요': "We couldn't enter you",
  '응모 확인': 'Entry confirmed',
  '발표 때 쓸 닉네임': 'Nickname for the announcement',
  '당첨자 발표에 이 닉네임이 그대로 올라가요.': 'This nickname will appear exactly as written in the announcement.',
  '당첨자는 이벤트가 끝난 뒤 주최자가 따로 발표해요.': 'The organiser announces winners after the event.',
  '트위터 아이디': 'Twitter handle',
  '수령 완료': 'Collected',
  '수령 처리했어요': 'Marked as collected',
  '이미 받아가셨어요': "You've already collected this",
  '이미 사용한 코드예요': 'That code has already been used',
  '없는 번호예요': "That number doesn't exist",
  '확인하지 못했어요': "We couldn't check it",
  '받는 중…': 'Loading…',
  '지금은 교환 확인을 쓸 수 없어요': 'Voucher checking is unavailable right now',
  '이 기기에만 저장돼요': 'Saved on this device only',
  '이 기기에만 저장돼요.': 'Saved on this device only.',
  '이 기기에만 저장돼요. 브라우저 기록을 지우면 교환권도 사라져요.':
    'Saved on this device only. Clearing your browser data removes the voucher too.',
  '이 기기에만 저장돼요. 브라우저 기록을 지우면 보관함도 사라져요.':
    'Saved on this device only. Clearing your browser data removes your collection too.',

  // ── 최애 모의고사 ─────────────────────────────────
  '문항 수': 'Questions',
  '제한시간': 'Time limit',
  '문제 사진': 'Question image',
  '답': 'Answer',
  '내 답': 'Your answer',
  '정답': 'Correct answer',
  '답을 적어 주세요': 'Type your answer',
  '대소문자는 구분하지 않아요': 'Not case sensitive',
  '띄어쓰기는 채점에 영향을 주지 않아요': 'Spacing does not affect marking',
  '채점하는 중…': 'Marking…',
  '제출하지 못했어요': "We couldn't submit it",
  '틀린 문제 다시보기': 'Review what you missed',
  '기준 점수를 넘었어요': 'You passed the mark',
  '한 번만': 'One attempt only',
  '지금은 모의고사를 쓸 수 없어요.': 'The quiz is unavailable right now.',

  // ── 포토카드 뽑기 ─────────────────────────────────
  '포토카드': 'Photocard',
  '카드': 'Card',
  '몇 장을 뽑을까요?': 'How many cards?',
  '뽑기권 번호': 'Ticket number',
  '뽑기권을 받지 못했어요': "We couldn't issue your ticket",
  '뽑을 수 있는 횟수를 다 쓰셨어요': "You've used all your draws",
  '모은 카드는 보관함에서 볼 수 있어요': 'Your cards are kept in the collection',
  '포토카드 미리보기': 'See the cards',
  '어떤 포토카드가 있는지 확인해보세요!': 'See which cards you could get!',
  '흐린 카드는 소진됐어요': 'Faded cards are sold out',
  '럭키 카드': 'Lucky card',
  '저장용': 'Save only',
  '스태프가 뽑기를 기다리는 중': 'Waiting for a staff member to draw',
  '이 이벤트는 방문자가 직접 뽑아요': 'In this event visitors draw for themselves',
  '이 번호는 다시 받을 수 없어요. 화면을 닫아도 이 기기에서 다시 볼 수 있어요.':
    "This number can't be reissued. You can reopen it on this device even after closing the screen.",
  '번호를 다시 확인해 주세요. 이 행사에서 발급한 번호가 아니에요.':
    "Please check the number — it wasn't issued at this event.",
  '지금은 포토카드 뽑기를 쓸 수 없어요.': 'Photocard draws are unavailable right now.',

  // ── 스태프 기기 ───────────────────────────────────
  '스태프만 쓰는 화면이에요': 'This screen is for staff only',
  '이 이벤트에는 스태프 화면이 없어요': 'This event has no staff screen',
  '포토카드 뽑기 이벤트에서만 쓰는 화면이에요.': 'This screen is only used for photocard draw events.',
  '방문자 폰에 뜬 네 자리를 그대로 입력해 주세요.': "Type the four digits shown on the visitor's phone.",
  '방문자 폰에 뜬 번호를 그대로 입력해 주세요.': "Type the number shown on the visitor's phone.",
  '행사 계정으로 한 번만 로그인해 두시면 이 기기에서 계속 쓸 수 있어요.':
    'Sign in once with the event account and this device stays ready.',
  '연결이 끊겼어요.': 'Connection lost.',
  '연결이 끊겼어요 — 와이파이를 확인하고 다시 눌러 주세요':
    'Connection lost — check the Wi-Fi and tap again',

  // ── 운세 카테고리 · 스프레드 ─────────────────────
  '타로': 'Tarot',
  '주간': 'This week',
  '월간': 'This month',
  '애정운': 'Love',
  '금전운': 'Money',
  '직업·학업운': 'Career & study',
  '예 / 아니오': 'Yes / No',
  '하루 한 장의 메시지': 'One card, one message a day',
  '이번 주의 흐름': "This week's current",
  '이달의 키워드': "This month's keyword",
  '그 사람의 마음이 궁금할 때': "When you wonder how they feel",
  '돈의 흐름 살펴보기': 'A look at the flow of money',
  '지금 이 길이 맞을까': 'Is this the right path?',
  '가장 단순한 답': 'The simplest answer',
  '오늘 하루를 떠올리며 카드를 골라보세요.': 'Think of your day and choose a card.',
  '이번 주를 떠올리며 카드를 골라보세요.': 'Think of your week and choose a card.',
  '이번 달을 떠올리며 카드를 골라보세요.': 'Think of your month and choose a card.',
  '마음속 상대를 떠올려 보세요.': 'Picture the person on your mind.',
  '돈에 관한 고민을 떠올려 보세요.': 'Bring to mind a worry about money.',
  '지금 걷고 있는 길을 떠올려 보세요.': "Picture the path you're walking now.",
  '예 또는 아니오로 답할 수 있는 질문을 떠올려 보세요.': 'Think of a question that can be answered yes or no.',
  '매일 자정에 새로워져요': 'Renews at midnight',
  '매주 월요일에 새로워져요': 'Renews every Monday',
  '매월 1일에 새로워져요': 'Renews on the 1st',
  '내일 다시 만나요': 'See you tomorrow',
  '다음 주에 다시 만나요': 'See you next week',
  '다음 달에 다시 만나요': 'See you next month',
  '나의 마음': 'My heart',
  '상대의 마음': 'Their heart',
  '관계의 흐름': 'Where things flow',
  '현재 상황': 'The situation',
  '장애물': 'The obstacle',
  '현재 위치': 'Where you stand',
  '다가올 가능성': "What's ahead",
  '돈의 흐름': 'The flow of money',
  '지금 이 길': 'This path',
  '예': 'Yes',
  '아니오': 'No',
  '글쎄요': 'Hard to say',
  '지금 흐름은 긍정 쪽으로 기울어 있어요.': 'The current is leaning toward yes.',
  '지금은 흐름이 받쳐주지 않는 편이에요.': "The current isn't quite with you right now.",
  '아직 어느 쪽으로도 기울지 않았어요.': "It hasn't tipped either way yet.",
  '소드': 'Swords',
  '완드': 'Wands',
  '컵': 'Cups',
  '펜타클': 'Pentacles',
  '{category} 카드 뽑기': 'Draw a {category} card',
  '{category} 카드가 당신을 기다리고 있어요': 'A {category} card is waiting for you',
  '{category} 결과': '{category} result',
  '{position} 카드 다시 고르기': 'Pick the {position} card again',
  '{n}번째 {label}': '{label} {n}',
  '마음이 가는 카드를 한 장 골라 주세요': 'Choose the card your heart goes to',
  '오늘 하루를 떠올리며 카드를 골라보세요': 'Think of your day and choose a card',

  // ── 럭키드로우 ───────────────────────────────────
  '럭키드로우': 'Lucky draw',
  '럭키드로우가 마감됐어요': 'The lucky draw has closed',
  '뽑기권 받기': 'Get a ticket',
  '뽑기권을 받아 주세요': 'Please get a ticket',
  '뽑기권을 받아 카운터에 보여 주시면 스태프가 대신 뽑아 드려요.':
    'Get a ticket and show it at the counter — a staff member will draw for you.',
  '카운터에서 뽑을 수 있어요': 'You can draw at the counter',
  '✦ 두근두근': '✦ Here we go',
  '전체 결과 보기': 'See all results',
  '처음으로': 'Back to start',
  '{n}등': 'Rank {n}',
  '{n}개': '{n}',
  '리허설이라 재고는 줄지 않았어요.': 'This was a rehearsal — stock was not reduced.',
  '지금은 리허설이에요. 뽑아도 실제 재고는 줄지 않아요.': 'This is a rehearsal — drawing will not reduce real stock.',
  '{name}{josa} 종료됐어요. 찾아와 주셔서 고마워요!': '{name} has ended. Thank you for stopping by!',

  // ── 포토카드 ─────────────────────────────────────
  '포토카드 뽑기': 'Photocard draw',
  '포토카드 뽑기는 현장 스태프 기기에서 진행돼요. 카운터에 방문해 주세요.':
    'Photocard draws happen on the staff device. Please visit the counter.',
  '보관함': 'Collection',
  '기본': 'Common',
  '레어': 'Rare',
  '스페셜': 'Special',
  '시크릿': 'Secret',
  '전설': 'Legendary',
  '로그인하러 가기': 'Go to sign in',
  '관리 화면 열기': 'Open the admin screen',
  '운영 방식이 저장용이라 스태프가 뽑을 일이 없어요. 방식은 관리 화면의 카드에서 바꿀 수 있어요.':
    'The mode is save-only, so staff never draw. You can change it under Cards in the admin screen.',
  '뽑기권은 한 번만 받을 수 있어요. 받은 뒤에는 다시 받을 수 없어요.':
    'You can get a ticket only once. It cannot be issued again.',

  // ── 포토존 ───────────────────────────────────────
  '포토존': 'Photo zone',
  '프레임을 골라 인증샷을 남겨 보세요': 'Pick a frame and take a photo to remember',
  '프레임에 맞춰 찍어 주세요': 'Line up with the frame',
  '바로 찍기': 'Take a photo',
  '다시 찍기': 'Retake',
  '사진 올리기': 'Upload a photo',
  '시작하기': 'Start',

  // ── 소원나무 ─────────────────────────────────────
  '소원 나무': 'Wish tree',
  '소원나무': 'Wish tree',
  '소원 걸기': 'Hang a wish',
  '소원을 적어 나무에 걸어 주세요': 'Write a wish and hang it on the tree',
  '이루고 싶은 소원을 적어 주세요': 'Write the wish you want to come true',
  '이름 (선택)': 'Name (optional)',
  '남기기': 'Leave it',

  // ── 롤링페이퍼 · 영상회 응원 ─────────────────────
  '롤링페이퍼': 'Rolling paper',
  '영상회 응원': 'Screening cheers',
  '한마디 남기기': 'Leave a message',
  '오늘 하고 싶은 말을 적어 주세요': 'Write what you want to say today',
  '따뜻한 한마디를 남겨 주세요': 'Leave a warm message',
  '축하하는 마음을 자유롭게 적어 주세요': 'Write your congratulations, any way you like',
  '남긴 한마디가 상영 화면에 떠요': 'Your message appears on the screening view',
  '하루 한 장의 메시지를 남겨 보세요': 'Leave a message today',

  // ── 설문 ─────────────────────────────────────────
  '실시간 투표': 'Live poll',
  '투표하기': 'Vote',
  '참여하고 싶은 설문을 골라 주세요': "Choose a poll you'd like to join",

  // ── 스탬프 ───────────────────────────────────────
  '방문 스탬프': 'Visit stamps',
  '암호 입력': 'Enter the code',
  '이벤트에 참여하고 받은 암호를 입력하면 도장이 찍혀요': 'Join an event, enter the code you receive, and get a stamp',
  '각 이벤트를 마치면 암호를 알려드려요.': "You'll be given a code after each event.",
  '오늘은 마감됐어요': 'Closed for today',

  // ── 모의고사 ─────────────────────────────────────
  '최애 모의고사': 'Bias mock exam',
  '문제를 풀고 나만의 칭호를 받아 가세요': 'Answer the questions and earn your own title',
  '제출하기': 'Submit',
  '다음': 'Next',
  '{total}문항 중': 'Out of {total}',
  '{n}문항': '{n}',
  '제목': 'Title',
  '다시 뽑기': 'Draw again',
  '다른 질문 보기': 'See other questions',
  '홈으로': 'Home',
  '배송지 입력': 'Enter shipping details',
  '입력 완료': 'Submitted',
  '배송지를 입력하면 처음으로 돌아갈 수 있어요.': 'Enter your shipping details to go back to the start.',
  '바꾸지 못했어요': "We couldn't change it",
  '오늘 함께해 주신 분들': 'Everyone who joined us today',
  '화면에서 만나요!': 'See you on screen!',

  // ── 배송 폼 ──────────────────────────────────────
  '취소': 'Cancel',
  '{n}등 · {name}': 'Rank {n} · {name}',
  '목적: 경품 배송 · 이벤트가 끝나면 즉시 폐기돼요.': 'Purpose: shipping your prize · Deleted as soon as the event ends.',

  // ── 도감 · 없는 페이지 ──────────────────────────
  '도감으로': 'Back to the index',
  '주소를 다시 확인해 주세요. 카페에 비치된 QR로 들어오시면 돼요.': 'Please check the address again. Scanning the QR code at the cafe will get you there.',

  // ── 남은 자리 ───────────────────────────────────
  '섞기': 'Shuffle',
  '실시간 갱신 중': 'Updating live',
  '관리자': 'Admin',
  '남은 기회 {n}회': '{n} draws left',
  '아직 스탬프 칸이 준비되지 않았어요.': 'No stamp slots have been set up yet.',

  // ── 조각을 통문장으로 바꾼 자리 ────────────────────
  '결과 보기':
    'See results',
  '{total}장 중 {n}장 골랐어요':
    'Picked {n} of {total}',
  '구매자 전용 QR':
    'Buyer-only QR',
  '구매자 전용 선물이 있어요':
    'A gift just for you, the buyer',
  '본인 휴대폰 카메라로 QR을 찍어 주세요. 처음 찍은 휴대폰에서만 열려요.':
    'Scan this QR with your own phone camera. It opens only on the first phone that scans it.',
  '이미 다른 휴대폰에서 열린 QR이에요':
    'This QR was already opened on another phone',
  '열 수 없는 주소예요':
    'This link can\'t be opened',
  '구매자 전용 페이지는 처음 QR을 찍은 휴대폰에서만 열려요. 그 휴대폰으로 다시 열어 주세요.':
    'The buyer-only page opens only on the phone that first scanned the QR. Please open it on that phone.',
  '주소가 정확한지 확인해 주세요. 문제가 계속되면 현장 스태프에게 말씀해 주세요.':
    'Please check the address. If the problem continues, ask the staff on site.',
  '구매자 전용':
    'Buyers only',
  '구매자 전용 페이지':
    'Buyer-only page',
  'QR 저장':
    'Save QR',
  '카톡으로 링크 보내두기':
    'Send the link to yourself (KakaoTalk, etc.)',
  '링크를 복사했어요. 카톡 나와의 채팅에 붙여 넣어 두세요.':
    'Link copied. Paste it into a chat with yourself to keep it.',
  '이 페이지는 처음 연 이 휴대폰에서만 다시 열 수 있어요.':
    'This page can be reopened only on this phone.',
  // 특별 카드 · 메뉴 구성 · 질문 결과 저장
  '특별 카드': 'Special card',
  '특별': 'Special',
  '없는 페이지': 'Page not found',
  '질문을 고르면 카드가 답해 드려요': 'Pick a question and the cards will answer',
  '아직 준비 중인 질문이에요. 조금만 기다려 주세요.': 'Questions are being prepared. Please check back soon.',
  '이미지로 저장': 'Save as image',
  '질문 타로 결과': 'Question tarot result',
  '이 슬롯에는 특별 카드가 없어요.': 'This slot has no special cards.',
  '카드 문구': 'Card message',
  '주제별 문구 (선택)': 'Message by topic (optional)',
  '{name} 포스터': '{name} poster',
}
