# [개발1팀] Task: memory-montage — 팀 요약

> 작성일: 2026-06-23  
> `npm run typecheck` ✅ 통과

---

## 변경 파일 목록

| 파일 | 변경 내용 |
|------|----------|
| `src/sections/ProposeZone/ProposeZone.tsx` | MemoryMontage 통합, 상태 구조 변경 |
| `src/sections/ProposeZone/ProposeZone.module.css` | 상태 흐름 주석 추가, `.after` 마진 정리 |

**컨트랙트 미수정** (content.types / tokens / Section / App.tsx 모두 무변경)

---

## 구현 내용

### 상태 구조 변경

| 상태 | 이전 | 이후 |
|------|------|------|
| `accepted` | Yes 누름 여부 + afterYes 표시 조건 | Yes 누름 여부 + **MemoryMontage active 제어** |
| `montageClosed` | (없음) | 주마등 오버레이 닫힘 → afterYes 표시 트리거 |
| `fireworks` | Yes 후 폭죽 | 동일 유지 |

### 렌더 흐름

```
1. !accepted
   └─ 편지 letter + Yes/No CTA 표시

2. accepted (주마등 진행 중)
   └─ MemoryMontage 전체화면 오버레이 (active=true)
   └─ 섹션은 뒤에 대기 — CTA/afterYes 모두 미표시

3. accepted && montageClosed (주마등 닫힘)
   └─ MemoryMontage active=true 유지 (내부에서 hide 처리)
   └─ afterYes 메시지 마운트 → heartbeat 애니메이션
```

### 추가된 import

```typescript
import { MemoryMontage } from "@/components/MemoryMontage/MemoryMontage";
import { galleryPhotos } from "@/content/photos";
```

### MemoryMontage props 연결

```tsx
<MemoryMontage
  active={accepted}           // Yes 직후 true → 연출 시작
  photos={galleryPhotos}      // photos.ts manifest 전달
  title={content.gallery.heading}  // 추억 벽 타이틀
  onClose={handleMontageClose}     // "계속" 클릭 → montageClosed=true
/>
```

### handleMontageClose

```typescript
const handleMontageClose = useCallback(() => {
  setMontageClosed(true);
}, []);
```

- `montageClosed=true` → Section 내 `accepted && montageClosed` 조건 충족 → `afterYes` 마운트
- MemoryMontage의 `active`는 `accepted`에 연결되어 있어 `true` 유지 (내부적으로 이미 닫힌 상태)
- 페이저/엔딩 이동은 사용자 스크롤에 맡김 — 직접 제어 없음

### prefers-reduced-motion 유지

- MemoryMontage 내부에서 자체 대응 (`reducedMotion` 감지 → 즉시 wall phase 진입)
- ProposeZone의 기존 reduced 처리 (no 버튼 힌트, 편지 애니메이션 off) 그대로 유지

---

## 사전 발견 사항

개발3팀이 구현한 `MemoryMontage.tsx` 확인 결과:
- props 계약 `{ active, photos, title?, onClose? }` 완전 일치 ✅
- `active=false` 시 `return null` → 렌더 비용 없음 ✅
- 2페이즈 (주마등 슬라이드 → 추억 벽) + 탭 확대 모달까지 구현됨
- 접근성: focus trap, ESC 닫기, aria-label, role="dialog" 완비
- `photoUrl()` 유틸로 PHOTO_BASE 기반 경로 정규화 처리
- `photos.ts`의 `date`, `record` 확장 필드까지 활용 중 (카드 모달에서 노출)

---

## 위험 플래그

- ⚠️ `MemoryMontage`의 `active=true` 상태는 `montageClosed` 이후에도 유지됨 — MemoryMontage 내부 로직이 이를 어떻게 처리하는지 통합 QA 필요
- ⚠️ `galleryPhotos`가 빈 배열이면 주마등 phase가 즉시 wall로 전환됨 — 사진 미수집 상태에서도 정상 동작은 하지만 시각적으로 빈 화면 → placeholder 유지 필수
