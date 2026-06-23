# [개발2팀] build-sections 작업 요약

## 1. 작업 개요

| 항목 | 내용 |
|---|---|
| **Task Slug** | `build-sections` |
| **담당** | 개발2팀 — 카피·스토리 섹션 콘텐츠 |
| **목표** | placeholder 카피를 따뜻한 필름·잔잔·진솔한 톤으로 교체. SiteContent 타입 준수 및 `npm run typecheck` 통과 |

---

## 2. 수정한 파일

| 파일 | 변경 내용 |
|---|---|
| `src/content/content.ts` | 전체 카피를 실제 톤으로 다듬음. 프로포즈 편지 200~400자로 확장. 이름/날짜는 예시로 유지하되 교체 쉽게 NOTE 주석 추가. |
| `src/sections/Opening/Opening.tsx` | 하드코딩된 "아래로 스크롤" → "아래로 천천히 날려봐요"로 변경. |
| `index.html` | `og:title` / `og:description` 문구를 감성적 톤으로 수정. |

---

## 3. 주요 카피 변경 사항

### 3.1 Opening

```ts
kicker: "우리가 걸어온 길",
lines: ["천천히", "읽어줄래?", "처음부터"],
```

### 3.2 OurStart

```ts
date: "2021년 4월 17일",
place: "처음 마주친 그 골목 카페",
story:
  "별것 아닌 봄날이었어. 커피 한 잔과 어색한 인사로 시작된 그날이, 어느새 내 삶의 가장 따뜻한 계절이 되었어.",
```

### 3.3 InvitationBridge

```ts
eyebrow: "초대합니다",
headline: "너와의 모든 날에",
sub: "이건 결혼식 초대장이 아니야. 평생을 함께하고 싶은 마음을 담은, 나의 진심이야.",
```

### 3.4 Propose 편지 (약 270자)

```ts
letter: [
  "수아야.",
  "처음 너를 본 그날, 봄바람이 참 따뜻했어. 별것 아닌 인사로 시작된 그날이, 지금 내 삶에서 가장 빛나는 계절이 되었다는 걸 그때는 알지 못했어.",
  "기쁜 날도, 힘겨운 날도, 언제나 네가 먼저 떠올랐고, 네 목소리를 들으면 하루의 끝이 편안해졌어. 너와 함께한 매일이 내겐 작은 기적이었어.",
  "이제 그 모든 순간들을 너와 함께 쌓아가고 싶어. 변치 않을 오늘을, 매일매일 너와 맞이하고 싶어.",
],
question: "나와 평생 함께할래요?",
yesLabel: "응, 좋아",
noLabel: "조금 더 생각핼게",
afterYes: "고마워. 이제 우리의 평생이 시작이야.",
```

### 3.5 Ending

```ts
message: "여기까지 천천히 읽어줘서 고마워. 너와의 모든 날이 내겐 선물이야.",
shareLabel: "이 마음을 전하기",
```

### 3.6 OG 공유 문구 (index.html + content.ts share)

```html
<meta property="og:title" content="너에게 별내는 한 장의 초대장" />
<meta property="og:description" content="잠깐 시간을 내어, 끝까지 읽어줄래?" />
```

---

## 4. 준수 사항

| 항목 | 상태 |
|---|---|
| `content.types.ts` 수정 없음 | ✅ |
| `src/styles/tokens.css` 수정 없음 | ✅ |
| `src/components/Section` 수정 없음 | ✅ |
| `src/App.tsx` 수정 없음 | ✅ |
| 다른 팀 파일/새 컴포넌트 import 없음 | ✅ |
| `npm run typecheck` 통과 | ✅ |

---

## 5. 팀 종합 결론

- **톤 방향**: 따뜻한 필름 감성, 잔잔하고 진솔한 문체로 통일.
- **카피 완성도**: Opening → OurStart → InvitationBridge → Propose → Ending까지 감정선이 자연스럽게 이어지도록 구성.
- **주의사항**: `content.ts`의 "준/수아" 이름과 날짜는 예시이므로, 실제 배포 전 반드시 교체 필요.
- **다음 조치**: 개발1팀 BGM unlock/공유 동작, 개발3팀 갤러리/사진 연동 후 전체 통합 테스트.

---

**저장 경로**: `/Users/dewngq/workspace/wedding/AI-Cowork/team-2/build-sections/team-summary.md`
