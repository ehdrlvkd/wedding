# [개발1팀] Task: build-sections — 팀 요약

> 작성일: 2026-06-23  
> 빌드: ✅ `npm run typecheck` 통과 · `npm run build` 통과 (JS 51 KB gzip)

---

## 변경 파일 목록

| 파일 | 상태 | 요약 |
|------|------|------|
| `src/hooks/useRunawayButton.ts` | ✅ 구현 완료 | 스텁 → 전체 구현 |
| `src/hooks/useBGM.ts` | ✅ 구현 완료 | 스텁 → 전체 구현 |
| `src/components/Fireworks/Fireworks.tsx` | ✅ 신규 생성 | Canvas 폭죽 · reduced-motion 대응 |
| `src/components/Fireworks/Fireworks.module.css` | ✅ 신규 생성 | canvas fixed overlay · reduced pop 애니메이션 |
| `src/components/MuteToggle/MuteToggle.tsx` | ✅ 신규 생성 | BGM 음소거 토글, fixed 위치 |
| `src/components/MuteToggle/MuteToggle.module.css` | ✅ 신규 생성 | 반투명 pill, backdrop-blur |
| `src/components/ShareButton/ShareButton.tsx` | ✅ 신규 생성 | navigator.share → clipboard fallback |
| `src/components/ShareButton/ShareButton.module.css` | ✅ 신규 생성 | accent 필 버튼 |
| `src/sections/ProposeZone/ProposeZone.tsx` | ✅ 구현 완료 | 스텁 → 전체 연출 완성 |
| `src/sections/ProposeZone/ProposeZone.module.css` | ✅ 구현 완료 | 편지 stagger · heartbeat · reduced-motion |

**컨트랙트 파일 변경 없음** (content.types.ts / tokens.css / Section / App.tsx — 모두 미수정)

---

## 구현 상세

### `useRunawayButton`
- **모바일:** `touchstart` 이벤트 순간 버튼이 transform offset으로 점프 → 손가락 위치에 버튼 없음 → 탭 미등록
- **데스크톱:** `pointermove`로 포인터와 버튼 중심 간 거리 계산, 80px 이내 접근 시 dodge
- **escape 위치:** 8개 사전 정의 offset (±115px, ±135px 등), 연속 같은 위치 금지
- **reduced-motion:** 이동 없음, `dodge()` no-op. 컴포넌트 측에서 힌트 텍스트 표시
- **반환값:** `{ ref, style: {transform, transition, willChange}, reduced }`

### `useBGM`
- `new Audio(src)` preload → `canplaythrough` 이벤트 감지 + **3초 타임아웃 안전장치**
- `unlock()`: 첫 사용자 제스처(오프닝 터치)에서 호출. iOS/Android 자동재생 잠금 해제.
- `play()` 실패(차단·파일 없음) 시 `.catch(() => {})` → 페이지 동작 무중단
- mute 상태 변경 시 `audio.muted` 즉시 동기화

### `Fireworks`
- **Canvas 파티클 시스템:** 즉시 3발 + 지연 5발(450ms~2400ms 간격), 총 ~500개 파티클
- 웜 팔레트 색상(accent/stamp 계열 6종) + 중앙 화이트 스파크
- 중력(vy += 0.1) + 공기저항(vx *= 0.99) + alpha 감소(0.011/frame)
- **reduced-motion:** canvas 없이 `🎉❤️🎊` emoji 3종 정적 표시 (CSS pop 애니메이션도 제거)
- `onDoneRef` 패턴으로 콜백 안정화 (effect 재실행 방지)

### `ProposeZone`
- 편지 문단: CSS `--i` 커스텀 프로퍼티로 `animation-delay` 순차 페이드인 (0.18s 간격)
- Yes 클릭 → `setAccepted(true)` + `setFireworks(true)` 동시 → Fireworks overlay + afterYes 메시지
- afterYes: heartbeat 키프레임 (scale 0.85 → 1.06 → 1.0)
- No 버튼: `useRunawayButton` ref+style 주입. `reduced=true` 시 onClick → scrollTo top
- `role="article"` (편지), `role="group"` (버튼 그룹), `aria-live="polite"` (상태 변화 알림)
- 배경: `color-mix(in srgb, --ground 92%, #3b322a 8%)` — 약간 어두운 시네마틱 분위기

---

## QA 체크리스트

| 항목 | 상태 |
|------|------|
| `npm run typecheck` 통과 | ✅ |
| `npm run build` 통과 (gzip 51KB) | ✅ |
| `color-scheme: only light` 토큰에서 선언됨 | ✅ (tokens.css) |
| `calc(var(--vh) * 100)` 사용 (Section.module.css `full`) | ✅ |
| `prefers-reduced-motion` 대응 — 모든 애니메이션 | ✅ |
| No 버튼 `overflow: visible` 설정 | ✅ (buttons 컨테이너) |
| Fireworks `pointer-events: none` | ✅ |
| MuteToggle `safe-area-inset-top` 대응 | ✅ |
| audio 파일 없을 때 no-op | ✅ |

---

## 메인 통합 시 연결 필요 사항 (개발1팀 범위 외)

| 항목 | 담당 | 방법 |
|------|------|------|
| `useBGM` 인스턴스를 App.tsx에서 생성 후 Opening에 `unlock` 전달 | 메인 | App에서 `useBGM(content.bgm?.src)` 호출 → prop drilling 또는 context |
| `MuteToggle` App.tsx에 배치 | 메인 | `<MuteToggle bgm={bgm} />` |
| `ShareButton` Ending.tsx에 배치 | 메인/개발2팀 | `<ShareButton meta={content.share} label={content.ending.shareLabel} />` |

---

## 위험 플래그

- ⚠️ `color-mix()` CSS 함수 — Safari 16.2+ 필요. 구형 iOS(15↓) 에서 fallback 색상(투명) 처리됨 → 필요 시 `#e1d6c8` hardcode 폴백 추가 가능
- ⚠️ Fireworks canvas — 저사양 Android(RAM 2GB 이하)에서 파티클 수 조정 필요 시 `count` 파라미터 노출 고려
- ⚠️ `useBGM` — `/public/audio/bgm.mp3` 파일 미존재 시 3초 후 `ready=true`로 폴아웃 (의도된 동작, 정상)
