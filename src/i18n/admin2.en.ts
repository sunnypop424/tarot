/**
 * 주최자 화면 영어 사전 **2편** — 각 서비스의 설정 화면·확인 창·표 머리말.
 *
 * `admin.en.ts` 는 셸·메뉴·대시보드·공통 버튼(어느 서비스에서도 보이는 것)이고,
 * 여기는 **그 서비스를 산 사람만 보는 문구**다. 파일을 나눈 이유는 1편 머리말과 같다 —
 * 한 파일이 700줄을 넘으면 한 줄 고치러 스크롤을 한참 한다.
 *
 * 여기 없는 문장은 한국어로 나온다 (`src/i18n/index.tsx` 머리말).
 */

export const ADMIN2_EN: Record<string, string> = {
  // ── 럭키드로우 ────────────────────────────────────
  '경품': 'Prize',
  '상품': 'Prize',
  '상품 이름': 'Prize name',
  '이름 없는 상품': 'Unnamed prize',
  '예: 아크릴 스탠드': 'e.g. Acrylic stand',
  '등수': 'Rank',
  '등수 · 상품명': 'Rank · prize',
  '등수만': 'Rank only',
  '상품명만': 'Prize name only',
  '등수와 상품명': 'Rank and prize name',
  '당첨 결과 표시': 'What winners see',
  '뽑은 방문자 화면에 무엇으로 보일지 정해요.': 'Choose what appears on the screen after a draw.',
  '남은 수량': 'Stock left',
  '남은수량': 'Left',
  '남은재고': 'Stock',
  '오늘 나감': 'Today',
  '오늘나감': 'Today',
  '전체나감': 'Total',
  '나간수': 'Given',
  '오늘 나간 수량': 'Given today',
  '뽑기 전에 경품 목록 보여주기': 'Show the prize list before drawing',
  '남은 수량까지 보여주기': 'Also show how many are left',
  '경품 목록을 보여줄 때만 고를 수 있어요.': 'Only available when the prize list is shown.',
  '경품 미리보기를 먼저 켜 주세요': 'Turn on the prize preview first',
  '상품명이 스포일러가 되는 행사면 꺼 주세요.': 'Turn this off if prize names spoil the surprise.',
  '설정 잠금': 'Lock settings',
  '설정 잠금을 먼저 풀어 주세요': 'Unlock the settings first',
  '설정이 잠겨 있어요. 상품과 수량을 고치려면 아래에서 잠금을 풀어 주세요.':
    'Settings are locked. Unlock below to edit prizes and stock.',
  '리허설': 'Rehearsal',
  '실제 운영': 'Live',
  '실제 운영으로': 'Switch to live',
  '실제 운영으로 바꿀까요?': 'Switch to live?',
  '지금 운영 상태': 'Current mode',
  '지금은 리허설이에요. 행사 시작 전에 실제 운영으로 바꿔 주세요.':
    "You're in rehearsal. Switch to live before the event starts.",
  '지금부터 뽑을 때마다 재고가 실제로 줄어들어요. 리허설에서 뽑은 기록은 재고에 반영되지 않아요.':
    'From now on every draw reduces stock for real. Rehearsal draws are not counted.',
  '끄면 리허설이에요. 뽑아도 재고가 줄지 않아요.': 'When off it is a rehearsal — draws do not reduce stock.',
  '뽑을 때마다 재고가 줄어요': 'Every draw reduces stock',
  '행사 마감': 'Close the event',
  '행사를 마감할까요?': 'Close the event?',
  '행사가 마감됐어요. 다시 열면 방문자가 이어서 뽑을 수 있어요.':
    'The event is closed. Reopen it and visitors can carry on drawing.',
  '방문자가 더 뽑을 수 없어요': 'Visitors can no longer draw',
  '방문자가 더 이상 뽑을 수 없게 돼요. 다시 열 수 있지만, 마감 안내가 방문자 화면에 바로 떠요.':
    'Visitors will no longer be able to draw. You can reopen it, but the closing notice appears immediately.',
  '묶음 뽑기 제한': 'Batch limit',
  '묶음 뽑기 제한을 켤까요?': 'Turn on the batch limit?',
  '묶음 상한': 'Batch cap',
  '5개당 최대': 'Max per 5',
  '한 번에 5개 뽑을 때 상품마다 최대 개수를 정하기': 'Cap how many of each prize can appear in one batch of 5',
  '흔한 상품이 덜 나오는 만큼 비싼 상품이 더 빨리 소진돼요. 상품 표에 “5개당 최대” 열이 생겨요.':
    'Common prizes appear less, so the expensive ones run out faster. A "Max per 5" column appears in the prize table.',
  '한 번에 최대': 'Max at once',
  '이 상품을 지울까요?': 'Delete this prize?',
  '당첨 상품': 'Prize won',
  '당첨': 'Won',
  '당첨자': 'Winner',
  '당첨회차': 'Round',
  '배송': 'Shipping',
  '배송필요': 'Ship',
  '배송이 필요한 선물일 때만': 'Only for gifts that need shipping',
  '배송 정보를 모두 지웠어요': 'All shipping details deleted',
  '배송이 끝나면 반드시 지워 주세요': 'Delete these once shipping is done',
  '연락처·주소가 들어 있어요. 선물을 다 보내고 나면 지워 주세요 —':
    'These contain phone numbers and addresses. Delete them once every gift has been sent —',
  '개인정보가 들어 있는 명단이에요': 'This list contains personal data',
  '다른 곳에 사본이 없어요. 방문자도 자기가 넣은 내용을 다시 볼 수 없어요. 먼저 CSV로 내려받으셨나요?':
    'There is no other copy. Visitors cannot see what they submitted either. Have you downloaded the CSV first?',
  '아직 배송 정보를 낸 사람이 없어요': 'Nobody has submitted shipping details yet',
  '찾는 배송 정보가 없어요': 'No matching shipping details',
  '이름·연락처·주소로 찾기': 'Search by name, phone or address',
  '방문자에게 보일 문구': 'Text shown to visitors',

  // ── 포토카드 ──────────────────────────────────────
  '레어도': 'Rarity',
  '레어도 숫자가': 'A higher rarity number means it',
  '클수록 덜': 'appears less often',
  '나와요 — 전설(5)이 가장 귀해요.': ' — Legendary (5) is the rarest.',
  '나올 확률': 'Chance',
  '한 번 뽑을 때': 'per single draw',
  '럭키': 'Lucky',
  '✓ 럭키': '✓ Lucky',
  '재고': 'Stock',
  '뽑힌 수': 'Drawn',
  '뽑힌카드': 'Card',
  '뽑은시각': 'Drawn at',
  '재고를 고쳤어요': 'Stock updated',
  '재고를 비우면 무제한이에요.': 'Leave the stock empty for unlimited.',
  '0이면 그 카드는 더 나오지 않아요.': 'Set it to 0 and that card stops appearing.',
  '재고는 나올지 말지만 정하고 확률은 건드리지 않아요.': 'Stock decides whether a card can appear, not how often.',
  '이 목록에 걸리는 규칙': 'Rules for this list',
  '이 목록의 규칙': 'Rules for this list',
  '운영 방식': 'Mode',
  '운영 방식을 바꿀까요?': 'Change the mode?',
  '1장 증정': 'One free card',
  '판매': 'Sale',
  '실물 없이 이미지만 가져가는 방식이에요.': 'Visitors take home an image only, no physical card.',
  '실물이 걸려 있어서 뽑기는 항상 스태프 기기에서 일어나요.':
    'Because a physical card is at stake, draws always happen on the staff device.',
  '한 사람이 뽑는 횟수': 'Draws per visitor',
  '뽑을 인원': 'People to pick',
  '방문자가 이미지를 저장할 수 있게 하기': 'Let visitors save the image',
  '연습 모드': 'Practice mode',
  '연습 모드가 켜져 있어요': 'Practice mode is on',
  '뽑아도 재고가 줄지 않아요': 'Draws do not reduce stock',
  '카드 관리': 'Manage cards',
  '아직 카드가 없어요': 'No cards yet',
  '수량 무제한': 'Unlimited stock',
  '발급된 번호와 뽑힌 카드를 봐요.': 'See the numbers issued and the cards drawn.',
  '아직 발급된 뽑기권이 없어요': 'No tickets issued yet',
  '이 운영 방식에서는 뽑기권을 쓰지 않아요': 'This mode does not use tickets',
  '이 번호를 지울까요?': 'Delete this number?',
  '번호를 지웠어요': 'Number deleted',
  '찾는 번호가 없어요': 'No matching number',
  '번호·카드 이름으로 찾기': 'Search by number or card name',
  '발급': 'Issued',
  '발급시각': 'Issued at',
  '뽑음': 'Drawn',
  '대기': 'Waiting',
  '지금 빌드에서는 뽑기권을 쓸 수 없어요': 'Tickets are unavailable in this build',
  '지금 빌드에서는 포토카드를 쓸 수 없어요': 'Photocards are unavailable in this build',

  // ── 모의고사 ──────────────────────────────────────
  '문항': 'Question',
  '문항 관리': 'Manage questions',
  '문제': 'Question',
  '문제 문구': 'Question text',
  '문제 문구가 비어 있어요': 'The question text is empty',
  '보기': 'Choices',
  '보기 · 정답 하나 고르기': 'Choices · pick one correct answer',
  '보기 삭제': 'Delete choice',
  '선택지': 'Option',
  '선택지 문구': 'Option text',
  '객관식': 'Multiple choice',
  '주관식': 'Short answer',
  '배점': 'Points',
  '정답': 'Correct answer',
  '정답 공개': 'Show answers',
  '정답률': 'Accuracy',
  '정답으로 고른 보기가 없어요': 'No choice is marked correct',
  '정답이 비어 있어 공개할 수 없어요': "This can't be published — the answer is empty",
  '인정할 답': 'Accepted answers',
  '인정할 답이 하나도 없어요': 'No accepted answers yet',
  '인정할 표현을 적고 추가': 'Type a wording to accept, then add',
  '다 보여줘요': 'Show all',
  '틀린 문제만': 'Only what they missed',
  '안 보여줘요': "Don't show",
  '카페에서 앞사람이 답을 알려주는 게 걱정되면 ‘안 보여줘요’ 로 두세요.':
    "If you're worried people will pass answers along in the cafe, choose \"Don't show\".",
  '기준 점수': 'Pass mark',
  '기준 점수 이상 확정 선물': 'Guaranteed gift at or above the pass mark',
  '점 이상': ' pts or more',
  '다시 풀기': 'Retake',
  '여러 번 풀 수 있어요': 'Can retake',
  '한 번만 (계속 모아요)': 'Once only',
  '선물이 있으면 다시 풀기를 켤 수 없어요': "You can't allow retakes when a gift is at stake",
  '선물이 있으면 켤 수 없어요. 될 때까지 풀면 모두가 당첨돼요.':
    "You can't turn this on with a gift — retaking until you pass means everyone wins.",
  '다시 채점': 'Re-mark',
  '다시 채점할까요?': 'Re-mark everything?',
  '다시 채점하지 못했어요': "Couldn't re-mark",
  '바뀐 점수가 없어요': 'No scores changed',
  '이미 응시한 분들의 점수도 함께 고쳐져요. 인정할 답을 더한 뒤에 눌러 주세요.':
    'Scores of people who already took it will be updated too. Add your accepted answers first.',
  '이미 응시한 분들의 점수는 그대로 남아요. 문항만 사라져요.':
    'Scores already recorded stay as they are — only the question is removed.',
  '이 문항을 지울까요?': 'Delete this question?',
  '문항을 지웠어요': 'Question deleted',
  '아직 문항이 없어요': 'No questions yet',
  '문항을 만들고 정답을 채운 뒤 공개해 주세요.': 'Create your questions, fill in the answers, then publish.',
  '문항과 운영 방식을 관리해요.': 'Manage questions and settings.',
  '문항별 정답률': 'Accuracy per question',
  '문항통계': 'Question',
  '가장 어려운 문항': 'Hardest question',
  '맞힌 사람': 'Got it right',
  '푼 사람': 'Attempts',
  '점수': 'Score',
  '점수순': 'By score',
  '평균': 'Average',
  '제출': 'Submitted',
  '제출시각': 'Submitted at',
  '날짜별 참여': 'Attempts by day',
  '문제 | 보기1 | 보기2 | … | 정답번호': 'Question | choice 1 | choice 2 | … | answer number',
  '문제 | 정답': 'Question | answer',
  '지금 빌드에서는 모의고사를 쓸 수 없어요': 'The quiz is unavailable in this build',
  '지금 빌드에서는 통계를 쓸 수 없어요': 'Statistics are unavailable in this build',
  '문항을 읽지 못했어요': "Couldn't load the questions",

  // ── 질문 타로 ─────────────────────────────────────
  '질문': 'Question',
  '질문 관리': 'Manage questions',
  '질문 편집': 'Edit question',
  '아직 질문이 없어요': 'No questions yet',
  '질문을 지웠어요': 'Question deleted',
  '이 질문을 지울까요?': 'Delete this question?',
  '질문을 찾을 수 없어요.': "Couldn't find that question.",
  '카드별 답변': 'Answers per card',
  '답변을 안 채웠을 때 쓸 관점': 'Aspect to use when an answer is empty',
  '펼치는 카드 수': 'Cards spread out',
  '역방향 사용': 'Use reversed cards',
  '켜면 카드마다 답변을 두 배로 써야 해요.': 'When on, every card needs twice the answers.',
  'AI로 전체 생성': 'Generate all with AI',
  '생성하지 못했어요': "Couldn't generate",
  '생성한 답변을 저장할까요?': 'Save the generated answers?',
  '생성한 답변을 버렸어요': 'Generated answers discarded',
  '검수한 내용 그대로 방문자에게 나가요.': 'Exactly what you approve here goes out to visitors.',
  '전체 78장': 'All 78 cards',
  'N연차의 상한이에요 (최대 50장).': 'The cap for N cards in a row (up to 50).',
  '폴백 사용 중': 'Using the fallback',
  '직접 입력': 'Type it yourself',

  // ── 설문 ─────────────────────────────────────────
  '설문 관리': 'Manage polls',
  '설문 제목': 'Poll title',
  '설문 지우기': 'Delete poll',
  '이 설문을 지울까요?': 'Delete this poll?',
  '아직 설문이 없어요': 'No polls yet',
  '공개된 설문이 없어요': 'No published polls',
  '새 설문은 준비 중으로 시작해요': 'New polls start as drafts',
  '아직 받은 표가 없어요.': 'No votes yet.',
  '투표결과': 'Results',
  '하나만': 'One only',
  '여러 개': 'Several',
  '최대 개수': 'Maximum',
  '지금 빌드에서는 투표를 쓸 수 없어요': 'Polls are unavailable in this build',

  // ── 스탬프 ────────────────────────────────────────
  '스탬프 설정': 'Stamp settings',
  '아직 스탬프 칸이 없어요': 'No stamp spots yet',
  '도장': 'Stamp',
  '찍힌수': 'Stamped',
  '다 모으면': 'When complete',
  '현장 암호': 'On-site code',
  '새 암호를 만들었어요': 'New code created',
  '마감 (도장을 못 찍어요)': 'Closed (no more stamps)',
  '지금 빌드에서는 스탬프를 쓸 수 없어요': 'Stamps are unavailable in this build',
  '매일 새로 (자정에 초기화)': 'Fresh daily (resets at midnight)',
  '매일 새로면 하루 안에 다 모아야 해요. 여러 카페를 도는 랠리면 ‘한 번만’ 이 맞아요.':
    'Fresh daily means collecting everything within one day. For a rally across cafes, choose "Once only".',

  // ── 선물 · 응모 · 추첨 · 수령 ────────────────────
  '선물 없음 (축하 화면만)': 'No gift (congratulations screen only)',
  '없음 (점수·칭호만)': 'None (score and title only)',
  '확정': 'Guaranteed',
  '확정 선물 (교환권 발급)': 'Guaranteed gift (voucher issued)',
  '선물 이름': 'Gift name',
  '응모': 'Entry',
  '응모 (나중에 추첨)': 'Entry (draw winners later)',
  '응모 완료': 'Entered',
  '응모 때 받을 정보': 'What to collect on entry',
  '응모로 정하면 응모 때 받을 정보를 고를 수 있어요.': 'With entries you choose what information to collect.',
  '응모자 명단': 'Entrants',
  '응모시각': 'Entered at',
  '아직 응모한 사람이 없어요': 'No entries yet',
  '찾는 응모자가 없어요': 'No matching entrant',
  '지금은 응모를 받지 않아요': 'Entries are closed right now',
  '자격을 얻은 분': 'Qualified',
  '자격을 얻은 분이 응모 폼을 내면 여기 한 줄씩 쌓여요.': 'When a qualified visitor submits the entry form, a row appears here.',
  '보상을 받을 자격을 얻고 응모까지 마친 방문자 명단이에요.': 'Visitors who qualified for a gift and completed their entry.',
  '보상 방식을 ‘응모’ 로 바꾸시면 방문자가 응모하고 여기 명단이 쌓여요. 지난 응모 기록이 있으면 방식과 상관없이 여기 그대로 남아요.':
    'Switch the gift mode to "Entry" and visitors can enter, building this list. Past entries stay here whatever the mode.',
  '지금 빌드에서는 응모자 목록을 쓸 수 없어요': 'The entrant list is unavailable in this build',
  '닉네임·트위터로 찾기': 'Search by nickname or Twitter',
  '트위터': 'Twitter',
  '트위터에 붙여넣으세요': 'Paste into Twitter',
  '당첨 안내용 · 선택': 'For winner announcements · optional',
  '꼭 필요할 때만 받아 주세요': 'Only collect this when you really need it',
  '추첨하기': 'Draw winners',
  '추첨하지 못했어요': "Couldn't draw",
  '아직 추첨한 회차가 없어요': 'No rounds drawn yet',
  '지난 회차': 'Past rounds',
  '한 명 늘리기': 'One more',
  '한 명 줄이기': 'One fewer',
  '남은 후보': 'Remaining candidates',
  '남은 후보가 없어요': 'No candidates left',
  '남은 후보 중에서 무작위로 뽑아요.': 'Winners are drawn at random from the remaining candidates.',
  '무작위': 'Random',
  '점수가 높은 순으로 뽑고, 커트라인 동점자 안에서만 무작위로 갈려요 — 정원은 정확히 맞아요.':
    'Picked by highest score; randomness only breaks ties at the cut-off — the count comes out exact.',
  '추첨 후보에 안 들어가요': 'Not included in the draw',
  '조건을 만족해요': 'Meets the requirements',
  '지금 빌드에서는 추첨을 쓸 수 없어요': 'Draws are unavailable in this build',
  '교환권': 'Voucher',
  '교환권 수령 확인': 'Voucher check-in',
  '발급된 교환권': 'Vouchers issued',
  '아직 발급된 교환권이 없어요': 'No vouchers issued yet',
  '찾는 교환권이 없어요': 'No matching voucher',
  '교환코드': 'Code',
  '코드·내용으로 찾기': 'Search by code or contents',
  '코드 확인하고 수령 처리': 'Check the code and mark as collected',
  '이 코드를 수령 처리할까요?': 'Mark this code as collected?',
  '수령': 'Collected',
  '수령 처리': 'Mark collected',
  '수령시각': 'Collected at',
  '수령 처리했어요': 'Marked as collected',
  '없는 코드예요': 'No such code',
  '이미 수령한 코드예요': 'Already collected',
  '처리하지 못했어요': "Couldn't process that",
  '이전': 'earlier',
  '예: XK4T-9P2M': 'e.g. XK4T-9P2M',
  '방문자가 보여준 코드를 입력해 실물 수령을 처리해요.': "Type in the visitor's code to hand over the real thing.",
  '아직 안 냄': 'Not yet',
  '아직 안 받음': 'Not collected',
  '아직 안 뽑음': 'Not drawn',
  '발급 목록': 'Issued list',
  '재발급': 'Reissue',
  '재발급하지 못했어요': "Couldn't reissue",
  '{what} 을 전달한 것으로 기록했어요. 아래 목록에서 표시를 확인할 수 있어요.':
    '{what} recorded as handed over. You can see the mark in the list below.',
  '{code} 는 {when} 에 이미 처리됐어요. 같은 코드를 두 번 쓸 수 없어요.':
    '{code} was already processed at {when}. A code cannot be used twice.',
  '“{code}” 로 발급된 교환권이 없어요. 방문자 화면의 코드를 다시 확인해 주세요.':
    'No voucher was issued as "{code}". Please check the code on the visitor\'s screen again.',

  // ── 검수 (쪽지 · 소원 · 한마디) ──────────────────
  '쪽지': 'Note',
  '쪽지 검수': 'Review notes',
  '소원': 'Wish',
  '소원 검수': 'Review wishes',
  '한마디 검수': 'Review messages',
  '아직 아무도 남기지 않았어요': 'Nobody has left one yet',
  '방문자가 남기면 여기에 바로 올라와요.': 'It appears here the moment a visitor posts one.',
  '숨기기만 해도 방문자에겐 보이지 않아요.': 'Hiding it is enough — visitors will not see it.',
  '작성시각': 'Written at',
  '삭제': 'Delete',
  '금칙어': 'Banned words',
  '막을 말': 'Word to block',
  '이미 막고 있어요.': 'Already blocked.',
  '이미 넣은 말이에요': 'That word is already in',
  '이제 이 말이 든 글은 안 올라와요': 'Posts containing this word will no longer appear',
  '아직 넣은 말이 없어요. 기본 목록만 걸려 있어요.': 'No words added yet — only the default list applies.',
  '붙여 쓴 형태': 'Joined spelling',

  // ── 영상회 응원 ──────────────────────────────────
  '상영 화면': 'Screening view',
  '상영 화면 열기': 'Open the screening view',
  '오버레이 열기': 'Open the overlay',
  '말풍선': 'Speech bubbles',
  '한 화면에 몇 개': 'Bubbles per screen',
  '교체 간격': 'Rotation interval',
  '1인 입력 수': 'Messages per person',
  '글자 수': 'Message length',
  '영상 비율': 'Video ratio',
  '6~8개가 가장 보기 좋아요. 10개면 영상이 가려질 수 있어요.': '6–8 looks best. At 10 the video may get covered.',
  '말풍선마다 이 값의 ±30% 로 흩어져 하나씩 바뀌어요 (한꺼번에 안 바뀌어요).':
    'Each bubble rotates on its own, spread ±30% around this value (never all at once).',
  '3개면 대부분 만족하고, 10개면 한 사람 글이 화면을 채워요.':
    "3 satisfies most people; at 10 one person's messages can fill the screen.",
  '40자가 말풍선에 예쁘게 들어가요. 60자는 글씨가 작아져요.':
    '40 characters fit a bubble nicely. At 60 the text gets small.',
  '가운데를 이 비율만큼 비워 둬요 — 영상이 뜨는 자리예요.': 'The middle is kept clear at this ratio — that is where the video goes.',

  // ── QR ───────────────────────────────────────────
  'QR 코드': 'QR code',
  '현장에 붙일 QR을 만들어 내려받아요.': 'Create and download QR codes to put up at the venue.',
  '어떤 주소의 QR인가요': 'Which address is this QR for',
  '방문자용 주소': 'Visitor address',
  '스태프·관리용 주소': 'Staff and admin address',
  '포스터·테이블에 붙이는 QR': 'The QR for posters and tables',
  '카운터 기기에서만 쓰는 QR': 'The QR for counter devices only',
  '인쇄 크기': 'Print size',
  '인쇄 전에 확인해 주세요': 'Check before printing',
  '가로 5cm보다 작게 인쇄하면 잘 안 읽혀요.': 'Printed smaller than 5 cm across, it scans poorly.',
  '스티커·명함 크기': 'Sticker or business-card size',
  'A4 포스터에 붙일 크기': 'For an A4 poster',
  'A5 안내판 정도': 'About an A5 sign',
  '작게': 'Small',
  '보통': 'Medium',
  '크게 (인쇄용)': 'Large (for print)',

  // ── 계정 · 스태프 ────────────────────────────────
  '비밀번호 바꾸기': 'Change password',
  '이 행사에서 쓰는 내 비밀번호를 바꿔요.': 'Change the password you use for this event.',
  '새 비밀번호': 'New password',
  '같은 비밀번호': 'Same password',
  '한 번 더': 'Once more',
  '위와 같은 비밀번호를 한 번 더 입력해 주세요': 'Type the same password again',
  '두 값이 서로 달라요': "They don't match",
  '일치해요': 'They match',
  '바꾸면 다음 로그인부터 새 비밀번호를 써요.': 'From your next sign-in, use the new password.',
  '받은 비밀번호를 그대로 쓰고 있다면 지금 바꿔 주세요': 'If you are still using the password you were given, change it now',
  '비밀번호를 바꾸지 못했어요': "Couldn't change the password",
  '로그인하지 못했어요.': "Couldn't sign in.",
  '로그인하지 못했어요. 잠시 후 다시 시도해 주세요.': "Couldn't sign in. Please try again shortly.",
  '이메일이나 비밀번호가 맞지 않아요.': 'The email or password is incorrect.',
  '이 슬롯의 관리자 계정이 아니에요.': 'This account does not manage this event.',
  '아직 확인되지 않은 계정이에요.': 'This account has not been confirmed yet.',
  '스태프 이메일': 'Staff email',
  '아직 계정이 없어요': 'No accounts yet',
  '계정을 불러오지 못했어요': "Couldn't load the accounts",
  '계정을 만들지 못했어요': "Couldn't create the account",
  '계정은 사람마다 따로 만들어 주세요': 'Create a separate account per person',
  '나는 뺄 수 없어요': "You can't remove yourself",
  '현장에서 이 도구를 쓸 계정을 사람마다 따로 만들어요.': 'Create one account per person using this tool on site.',
  '이 이벤트 관리 화면에 못 들어오게 돼요. 이 계정이 남긴 처리 기록은 그대로 남아요.':
    'They lose access to this admin screen. Records they created stay.',
  '이미 있는 계정을 이 이벤트에 연결했어요 (비밀번호는 그대로예요)':
    'Linked an existing account to this event (its password is unchanged)',
  '임시 비밀번호가 만들어졌어요': 'A temporary password was created',
  '지금 쓰던 비밀번호는 바로 못 쓰게 돼요. 새 비밀번호는 이 화면에 한 번만 보여요.':
    'The old password stops working immediately. The new one is shown here once only.',
  '지금 빌드에서는 계정을 만들 수 없어요': 'Accounts cannot be created in this build',
  '나머지는 실패했어요': 'The rest failed',

  // ── 대시보드 · 공통 조각 ─────────────────────────
  '자료는 {date}까지 꺼낼 수 있어요': 'Data can be exported until {date}',
  '종료 +{n}일': 'end +{n} days',
  '{period} 에 열려요': 'Opens {period}',
  '종료까지 {n}일': '{n} days to the end',
  '기간이 끝났어요': 'The period has ended',
  '포토존 안내': 'Photo zone guide',
  '뽑기 설정': 'Draw settings',
  '이름, 수량': 'Name, quantity',
  '지금 목록 아래에 덧붙어요 — 있는 걸 지우지 않아요.': 'Appended below the current list — nothing is deleted.',
  '켜면 방문자가 더 못 뽑아요. 언제든 다시 열 수 있어요.': 'When on, visitors can no longer draw. You can reopen any time.',
  '켜면 방문자가 더 뽑을 수 없어요.': 'When on, visitors can no longer draw.',
  '서버가 붙어야 집계가 정확해요. 담당자에게 문의해 주세요.': 'Counts are only exact with the server attached. Please contact your manager.',
  '응모자 중에서 당첨자를 뽑고, 회차별로 관리해요.': 'Draw winners from the entrants and manage them by round.',
  '10분': '10 min',
  '5분': '5 min',
  '3분': '3 min',
  '필요': 'Required',

  // ── QR 만들기 ────────────────────────────────────
  '복사': 'Copy',
  'PNG 내려받기': 'Download PNG',
  'CSV 내려받기': 'Download CSV',
  '{note} · 실제 QR은 내려받은 PNG에 들어 있어요':
    '{note} · The real QR code is in the PNG you download',
  '인쇄 전에 화면의 QR을 폰으로 한 번 찍어 주소가 맞는지 확인해 주세요.':
    'Before printing, scan the QR on screen with your phone once to confirm the address is right.',
  '방문자용과 스태프·관리용을 같이 붙이면 방문자가 관리 화면으로 들어와요.':
    'If you post the visitor and staff QR codes together, visitors will end up on the admin screen.',
  '스태프 기기는 QR 대신 주소를 직접 열어 로그인해 두시는 게 편해요.':
    'For staff devices, it is easier to open the address directly and stay signed in rather than scanning.',

  // ── 수량이 든 문장 (조각내지 않는다) ──────────────
  '상품 {n}종': '{n} prizes',
  '배송 {n}건': '{n} shipments',
  '배송 정보 {n}건을 전부 지울까요?': 'Delete all {n} shipping records?',
  '{a} / {b}건': '{a} / {b}',
  '{n}표': '{n} votes',
  '지금까지 {n}표': '{n} votes so far',
  '받은 {n}표도 함께 사라져요.': 'The {n} votes it received will go too.',
  '전체 {total} · 공개 {open}': 'All {total} · Public {open}',
  '{n}개 답변 입력됨': '{n} answers filled in',
  '공개 {open}문항 · 만점 {score}점 · 전체 {total}문항': 'Public {open} · Max {score} pts · All {total}',
  '발급 {a}건 · 수령 {b}건': 'Issued {a} · Collected {b}',
  '칸 {n}개': '{n} slots',
  '발급 {time}': 'Issued at {time}',
  '오늘 이 기기 {n}건': '{n} on this device today',

  // ── 주최자 다국어 입력 · 설문 ────────────────────
  '다른 언어': 'Other languages',
  '{a}/{b}': '{a}/{b}',
  '비워 두면 한국어가 그대로 보여요.': 'Leave it blank and the Korean text is shown as is.',
  '{n}등': 'Rank {n}',
  '{n}개': '{n}',
  '설문 {n}개': '{n} polls',
  '+ 설문 추가': '+ Add a poll',
  '고르는 방식': 'How to choose',
  '공개하면 방문자 화면에 바로 나오고 표는 실시간으로 쌓여요.': 'Once public, it appears on the visitor screen right away and votes come in live.',
  '공개하면 방문자 화면에 바로 나오고 표는 실시간으로 쌓여요. 여러 줄을 고치는 동안 방문자가 중간 상태를 보지 않도록, 이 화면은 저장을 눌러야 반영돼요.': 'Once public, it appears on the visitor screen right away and votes come in live. So visitors do not see a half-edited state, this screen only applies when you press Save.',
  '새 설문은 준비 중으로 시작해요. 선택지를 채운 뒤 공개해 주세요.': 'New polls start as drafts. Fill in the options, then make it public.',
  '한 줄에 하나씩 적어 주세요. 한 줄 안에 쉼표·세로줄로 여러 개를 적어도 나눠서 들어가요.': 'One per line. If you put several on one line separated by commas or bars, they get split too.',

  // ── 목록 · 안내 ─────────────────────────────────
  '+ 질문 추가': '+ Add a question',
  '+ 선택지 추가': '+ Add an option',
  '여러 개 붙여넣기': 'Paste several at once',
  '방문자가 고를 질문과, 카드가 나왔을 때 보여줄 답변을 관리해요.': 'Manage the questions visitors pick from and the answers shown for each card.',
  '당첨자가 직접 남긴 배송지예요. 방문자 개인정보가 나오는 유일한 화면이에요.': 'These are the addresses winners entered themselves. This is the only screen that shows visitors’ personal data.',
  '배송이 필요한 상품에 당첨된 방문자가 주소를 넣으면 여기에 쌓여요.': 'When a winner of a prize that needs shipping enters an address, it appears here.',
  '방문자가 조건을 채우면 교환코드가 발급되고 여기 한 줄씩 쌓여요.': 'When a visitor meets the conditions, a code is issued and appears here as a row.',
  '한 번 처리한 코드는 다시 쓸 수 없어요.': 'A code that has been processed cannot be used again.',

  // ── 남은 자리 ───────────────────────────────────
  '남긴 쪽지': 'Notes left',
  '남긴 소원': 'Wishes left',
  '남긴 한마디': 'Messages left',
  '실시간': 'Live',
  '전체 지우기': 'Delete all',
  '{what} 여러 개 붙여넣기': 'Paste several {what} at once',
  '방문자 폰에 뜬 코드를 그대로 입력하세요. 소문자·하이픈·공백은 알아서 맞춰져요.': 'Type the code shown on the visitor’s phone. Lower case, hyphens and spaces are handled for you.',
  '방문자 이름은 여기 안 나와요 — 카운터 화면은 계속 켜져 있으니까요. 응모하신 분들의 정보는 ‘응모자’ 화면에서 보실 수 있어요.': 'Visitor names are not shown here — this counter screen stays on all day. You can see entrants’ details on the Entrants screen.',
  '이름·연락처·주소가 그대로 들어 있는 화면이에요. 마감 +14일까지만 열람할 수 있고, +15일이 지나면 저절로 지워져요.': 'This screen holds names, phone numbers and addresses as entered. You can view it until 14 days after the event ends; on day 15 it is deleted automatically.',
  '{n}종': '{n} kinds',
  '남은 수량 {n}장': '{n} left',

  // ── 관리 화면 (넓힌 경로에서 드러난 자리) ──────────
  '+ 상품 추가': '+ Add a prize',
  '레어도 간격': 'Rarity spread',
  '완만': 'Gentle',
  '가파름': 'Steep',
  '전설이 기본보다 5배 귀해요': 'Legendary is 5× rarer than Basic',
  '운영': 'Operation',
  '프레임': 'Frames',
  '한 화면': 'Per screen',
  '새로 만들기': 'Regenerate',
  '내 페이지 보기 ↗': 'View my page ↗',
  '오버레이 열기 ↗': 'Open the overlay ↗',
  '엔딩크레딧 열기 ↗': 'Open the end credits ↗',
  '남긴 즉시': 'Right away',
  '{n}종이 올라가 있어요': '{n} kinds are listed',
  '{a}개 · 숨김 {b}개': '{a} shown · {b} hidden',
  '{n}명 · 남은 후보 {left}명': '{n} people · {left} still eligible',
  '확률은 {per} 기준이에요. 여러 장 뽑기의 묶음 상한과 뽑는 도중 재고가 떨어지는 건 안 셈에 넣었어요.': 'The odds are per {per}. Batch caps for multi-draws and stock running out mid-draw are not counted in.',
  '오늘 이 기기 {n}회': '{n} on this device today',

  // ── 관리 화면 안내문 (넓힌 경로에서 드러난 자리) ────
  '각 칸의 현장 암호와 운영 방식을 정해요. 칸 구성은 담당자가 만들어 드려요.':
    'Set the on-site code and how each slot works. The slot layout is built for you by your manager.',
  '암호를 비워 두면 그 칸은 방문자에게 잠긴 채로 보여요. 암호가 새면 새로 만들기로 바꾸세요 — 바꾸면 예전 암호는 바로 안 먹어요. 칸 이름과 순서는 담당자가 정해요.':
    'Leave a code blank and that slot shows as locked to visitors. If a code leaks, press Regenerate — the old one stops working immediately. Slot names and order are set by your manager.',
  '검수는 왼쪽 ‘한마디’ 메뉴에서 해요.':
    'Moderation is in the ‘Messages’ menu on the left.',
  '고치면 바로 저장돼요 · 상영 중에 바꿔도 그 자리에서 반영돼요':
    'Changes save instantly · edits during a screening take effect on the spot',
  '상영 중에 바꿔도 그 자리에서 반영돼요. 고치면 바로 저장돼요.':
    'Edits during a screening take effect on the spot. Changes save instantly.',
  '기기 기준이에요 — 브라우저 기록을 지우면 다시 뽑을 수 있어요.':
    'Counted per device — clearing browser data lets someone draw again.',
  '남긴 즉시 방문자 화면에 보여요. 부적절한 것만 숨기거나 지워 주세요.':
    'It appears on the visitor screen the moment it is posted. Hide or delete only what is inappropriate.',
  '등수는 줄 순서예요 · 남은 수량에 적은 만큼만 뽑을 수 있어요 · 다음 날 물량을 더할 땐 지금 남은 수량에 더해서 적어 주세요 · 오늘 나감과 누적은 뽑힌 기록에서 센 값이라 고칠 수 없어요.':
    'Rank follows row order · Only as many as the stock figure can be drawn · To add stock the next day, add to the current figure · Given today and total are counted from draw records and cannot be edited.',
  '따로 설정할 것이 없는 서비스예요. 방문자는 프레임을 골라 사진을 찍고 저장하면 끝이에요.':
    'This service has nothing to configure. Visitors pick a frame, take a photo, save it — done.',
  '럭키는 스태프 화면 라인업에 별이 붙는 표시일 뿐, 확률이 아니에요.':
    'Lucky only puts a star on the staff line-up — it is not a probability.',
  '말풍선에 닉네임을 같이 띄워요. 끄면 한마디만 떠요.':
    'Show the nickname in the speech bubble too. Turn it off and only the message shows.',
  '문항과 정답은 로그인한 주최자만 볼 수 있어요. 로그인하고 다시 열어 주세요.':
    'Questions and answers are visible only to a signed-in organiser. Please sign in and open this again.',
  '바꾸면 방문자 화면이 통째로 달라져요. 행사 중에는 바꾸지 마세요.':
    'Changing this replaces the visitor screen entirely. Do not change it during the event.',
  '뽑은 결과는 되돌릴 수 있지만, 회차 단위로만 되돌려요. 후보가 남아 있지 않으면 추첨할 수 없어요.':
    'A draw can be undone, but only a whole round at a time. With no eligible entrants left, you cannot draw.',
  '뽑을 후보가 없어요. 응모를 낸 사람만 후보가 돼요.':
    'There is nobody to draw from. Only people who entered become candidates.',
  '상품과 수량만 못 고치게 잠가요. 뽑기는 그대로 돼요.':
    'Locks only the prizes and quantities. Drawing still works.',
  '실제로는 스태프가 로그인한 기기에서만 열려요.':
    'In a real event this opens only on a device where staff are signed in.',
  '오버레이는 배경이 투명해요. OBS·프리즘의 브라우저 소스로 얹거나, 전체화면으로 영상 위에 겹쳐 주세요.':
    'The overlay has a transparent background. Add it as a browser source in OBS or PRISM, or lay it full-screen over the video.',
  '위에서 인원과 방식을 정하고 추첨하면 회차가 여기에 쌓여요.':
    'Set the number and method above and draw — each round stacks up here.',
  '이미 받은 한마디는 그대로 상영되고, 새로 받는 것만 막혀요.':
    'Messages already received keep showing; only new ones are blocked.',
  '이벤트가 끝나고 14일이 지나면 이 화면이 잠기고, 슬롯을 지우면 함께 삭제돼요. 화면을 켜 둔 채 자리를 비우지 말아 주세요.':
    'This screen locks 14 days after the event ends, and is deleted along with the slot. Please do not leave it open and walk away.',
  '재고와 운영 방식을 함께 봐요. 이 화면만 아래 저장을 눌러야 반영돼요.':
    'Stock and settings in one place. This screen alone needs the Save button below.',
  '줄 안에서 바로 고칠 수 있어요. 고르면 바로 저장돼요. 카드 이름과 이미지는 담당자가 올려 드려요.':
    'Edit right in the row. Selections save instantly. Card names and images are uploaded for you by your manager.',
  '카드마다 레어도와 재고를 정해요. 줄 안에서 바로 고칠 수 있어요.':
    'Set rarity and stock for each card. You can edit right in the row.',
  '켜면 상품 표에 열이 하나 늘어요. 비워 두면 그 상품은 제한이 없어요.':
    'Turning this on adds a column to the prize table. Leave it blank and that prize has no cap.',
  '켜면 한 묶음에 같은 카드가 몰리는 걸 막아요 — “10연차에 스페셜 5장” 같은 사고를 막아요.':
    'Turning this on stops the same card piling up in one batch — it prevents accidents like “five specials in a ten-pull”.',
  '켜져 있으면 뽑아도 재고가 줄지 않아요. 행사 전에 꺼 주세요.':
    'While this is on, draws do not reduce stock. Please turn it off before the event.',
  '프레임을 바꾸고 싶으면 담당자에게 말씀해 주세요. 원본 이미지를 보내 주시면 교체해 드려요.':
    'To change the frames, just tell your manager. Send the original images and they will be swapped in.',
  '합성은 방문자 폰 안에서 끝나고, 결과 이미지도 그 기기에만 남아요. 그래서 주최자가 볼 사진도, 지울 사진도 없어요. 방문자가 물어보면 이대로 답해 주시면 돼요.':
    'Compositing finishes on the visitor’s phone and the result stays on that device. So there is no photo for the organiser to view or delete. If a visitor asks, this is the answer.',
  '확정이면 방문자 폰에 교환코드가 뜨고, 스태프가 ‘수령 확인’ 에서 처리해요.':
    'With a guaranteed gift, a code appears on the visitor’s phone and staff process it under Check-in.',
  '레어도 숫자가 {em} 나와요 — 전설(5)이 가장 귀해요.':
    'A higher rarity number means it {em} — Legendary (5) is the rarest.',
  '확률은 {em} 기준이에요. 여러 장 뽑기의 묶음 상한과 뽑는 도중 재고가 떨어지는 건 안 셈에 넣었어요.':
    'The odds are {em}. Batch caps for multi-draws and stock running out mid-draw are not counted in.',

  // ── 조각을 통문장으로 바꾼 자리 ────────────────────
  '남긴 즉시 {place}에 보여요. 부적절한 것만 숨기거나 지워 주세요.':
    'It appears on the {place} the moment it is posted. Hide or delete only what is inappropriate.',
  '응모자 {n}명 · 남은 후보 {left}명':
    '{n} entrants · {left} still eligible',
  '남은 후보 {pool}명 중에서 {n}명을 뽑아요. 뽑힌 사람은 후보에서 빠지고, 회차 단위로만 되돌릴 수 있어요.':
    'Draw {n} from the {pool} still eligible. Those drawn leave the pool, and it can only be undone a whole round at a time.',
  '한 화면 {n}개 · {sec}초':
    '{n} per screen · {sec}s',
  '보기 {a}개 · 정답 {b}개':
    '{a} options · {b} answers',
  '누적 {n}개': '{n} in total',
  '{name} · {n}개': '{name} · {n}',
  '응모 {n}명': '{n} entrants',
  '자격은 얻었는데 아직 응모 폼을 안 내신 분이 {n}명 있어요':
    '{n} people qualified but have not submitted the entry form yet',
  '{a} / {b}명':
    '{a} / {b}',
  '{n}회차를 되돌릴까요?':
    'Undo round {n}?',
  '{n}회차':
    'Round {n}',
  '{n}회':
    '{n} rounds',
  '이 슬롯에서는 쓰지 않는 기능이에요.':
    'This feature isn\'t used in this slot.',
  '발급 {a} · 열림 {b}':
    'Issued {a} · Opened {b}',
  '아직 QR이 뜨지 않아요':
    'The QR won\'t appear yet',
  '링크 주소':
    'Link address',
  'https:// 로 시작하는 주소를 적어 주세요.':
    'Enter an address starting with https://',
  '연결할 주소':
    'Address to link',
  '주소를 적고 저장하면 결과 화면에 QR이 떠요.':
    'Enter an address and save to show the QR on the results screen.',
  '구매자 페이지에 이 주소로 가는 버튼과 QR이 함께 떠요. QR은 자동으로 만들어져요.':
    'The buyer page shows a button and a QR for this address. The QR is made automatically.',
  '추첨이 끝나면 전체 결과 화면에 일회용 QR이 떠요. 구매자가 자기 휴대폰으로 찍으면 아래 주소로 가는 페이지가 열려요. 처음 찍은 휴대폰에서만 열려요.':
    'After each draw, a one-time QR appears on the full results screen. When the buyer scans it with their phone, a page leading to the address below opens. It opens only on the first phone that scans it.',
}
