# my-wedding-propose 💍

> **프로포즈를 위한 모바일 웹 화면.** 결혼식 청첩장이 아니라 *프로포즈 연출 화면*입니다 — "청첩장 스타일"은 무드·형식만 차용했습니다. 카카오톡 링크로 보내 모바일에서 세로 스크롤로 보는 단일 페이지 경험이고, 마지막에 프로포즈로 수렴합니다.

🔗 **라이브:** https://my-wedding-propose.pages.dev (현재는 배포 검증용 테스트 페이지)

---

## 지금 상태 (2026-06-23)

| 단계 | 상태 |
|---|---|
| 컨셉·구조 확정 | ✅ 완료 |
| 비주얼 톤 확정 | ✅ 완료 (따뜻한 필름) |
| 아키텍처 설계 | ✅ 완료 |
| Cloudflare 배포 파이프라인 검증 | ✅ 완료 (스모크 테스트 통과) |
| **실제 코드 스캐폴딩** | ⬜ **아직 안 함** (다음 단계) |
| 실제 콘텐츠 수집 | ⬜ 미수집 (이름·스토리·사진·프로포즈 문구) |

> 즉, 지금 repo에는 아직 React 코드가 없습니다. 설계·결정·배포 경로까지 확정한 상태이고, 다음 작업이 스캐폴딩입니다.

---

## 무엇을 만드는가

세로 스크롤 **6섹션** 단일 페이지:

```
1. 오프닝          — 터치 진입(= 배경음악 자동재생 잠금해제) + 두 사람 이름
2. 우리의 시작     — 처음 만난 날·장소, 첫 기억
3. 함께한 순간들   — 사진 갤러리 (사진 없으면 텍스트 fallback)
4. 청첩장 반전 브릿지 — "너와의 모든 날에 초대합니다" (= 평생 함께하자는 은유)
5. 결정적 순간 ⭐  — 프로포즈 편지 → "나와 평생 함께할래요?"
                     · 도망가는 No 버튼 + Yes → 폭죽
6. 엔딩           — 여운 메시지 + 카카오톡 공유
```

**핵심 인터랙션 — 도망가는 No:** 모바일엔 hover가 없으므로, **No 버튼을 터치하는 순간(`touchstart`) 버튼이 다른 위치로 도망가** 탭이 안 됩니다. (데스크톱에선 커서가 다가오면 도망.) Yes를 누르면 Canvas 폭죽이 터집니다. 접근성을 위해 `prefers-reduced-motion`을 반드시 대응합니다.

---

## 비주얼 톤 — 01 따뜻한 필름

| 역할 | HEX |
|---|---|
| 배경 (웜 베이지/크림) | `#EFE4D6` |
| 텍스트 | `#3B322A` |
| 포인트 (로즈브라운) | `#C2674B` |
| 필름 날짜 스탬프 (오렌지) | `#E0962F` |

손편지 느낌 세리프 + 필름 카메라 날짜 도장 + 사진 모서리 프레임. 조용하고 진솔한 톤이되, 마지막 Yes/No만 장난스러운 반전.

---

## 아키텍처

**서버 백엔드 없음.** 정적 사이트(SSG). 화면에 보여줄 데이터의 "백단" = *돌아가는 서버*가 아니라 **콘텐츠 데이터 모델 + 자산 파이프라인**. 빌드 결과는 순수 정적 파일이라 호스팅 비용이 ₩0.

- **스택:** Vite + React 18 + TypeScript → `vite build` → 정적 `dist/`
- **번들 경량 원칙:** 애니메이션은 CSS + IntersectionObserver, 폭죽만 Canvas. 무거운 라이브러리 지양 (카톡 인앱브라우저 안정성 직결).
- **라우터 없음** (단일 스크롤 페이지).
- **콘텐츠 레이어:** `src/content/content.ts`에 이름·스토리·편지를 타입드로 작성 → 빌드 타임 번들. (긴급 수정 대비로 마지막 한두 문장만 `public/content.json` 런타임 fetch로 분리 가능.)

### 예정 디렉토리 구조 (스캐폴딩 후)
```
my-wedding-propose/
├─ public/            # images(WebP 200~300KB), audio/bgm.mp3, og-image.jpg
├─ src/
│  ├─ content/        # content.ts (데이터 레이어 = "백단")
│  ├─ sections/       # Opening, OurStart, Gallery, InvitationBridge, ProposeZone, Ending
│  ├─ hooks/          # useViewportHeight(--vh), useBGM, useReveal
│  ├─ components/     # Fireworks(Canvas), ShareButton, MuteToggle …
│  └─ styles/tokens.css
└─ index.html         # OG 메타태그
```

### 카톡 인앱브라우저 대응 (필수 체크리스트)
- [ ] `--vh` 뷰포트 보정 (가변 툴바가 `100vh` 버튼 가리는 문제)
- [ ] BGM: 터치로 자동재생 잠금해제 + 프리로드(타임아웃 3초) + 음소거 토글
- [ ] `<meta name="color-scheme" content="light">` + `color-scheme: only light` (OS 다크모드 강제 대응)
- [ ] 이미지 WebP / lazy load
- [ ] `prefers-reduced-motion` (도망 No·폭죽)

### 카톡 공유
`index.html`에 OG 메타(`og:title`/`og:description`/`og:image` **절대 URL**)만 넣으면 링크 첨부 시 썸네일 미리보기가 자동 생성됩니다 (SDK 불필요). 공유 버튼까지 원하면 Kakao JS SDK(앱 키 무료).

---

## 호스팅 & 배포 — Cloudflare Pages (₩0)

- 프로젝트명: **`my-wedding-propose`** · 도메인: `my-wedding-propose.pages.dev`
- 대역폭 무제한·HTTPS 자동·한국 속도 빠름. **총비용 ₩0** (커스텀 도메인은 선택, 연 ~₩15,000).

### 다른 PC에서 처음 배포할 때
```bash
# 1) Cloudflare 로그인 (브라우저 OAuth, 최초 1회)
npx wrangler login

# 2) (스캐폴딩 후) 빌드
npm install
npm run build

# 3) 배포
npx wrangler pages deploy dist --project-name=my-wedding-propose --branch=main
```
> 계정 이메일 인증이 안 돼 있으면 `email must be verified` 오류가 납니다 — Cloudflare 대시보드에서 인증 후 재시도.

---

## 다른 PC에서 작업 이어가기

```bash
git clone <원격저장소 URL>
cd my-wedding-propose
# (스캐폴딩 후) npm install && npm run dev
```

> ⚠️ **`AI-Cowork/`, `.claude/`, `.sisyphus/` 등 AI 협업 산출물은 `.gitignore`로 제외**되어 있어 git에 올라가지 않습니다 (로컬 전용). 그래서 이 README에 핵심 결정·아키텍처를 모두 담아 두었습니다. 팀 협업 워크플로우(개발1~3팀 tmux 멀티 AI)는 원본 PC의 로컬 환경에만 존재합니다.

---

## 다음 단계
1. **스캐폴딩** — Vite+React+TS 프로젝트 생성, 6섹션 뼈대 + 따뜻한 필름 토큰 + `--vh`/BGM 훅
2. **핵심 검증** — 도망가는 No 버튼(touchstart 회피) + Yes 폭죽 먼저 동작 확인
3. **콘텐츠 채우기** — 두 사람 이름 / 처음 만난 날·장소 / 추억 사진 / **프로포즈 문구(200~400자, 최우선)**
4. `npm run build` → `wrangler pages deploy dist`
