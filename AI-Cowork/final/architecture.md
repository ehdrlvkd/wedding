# Architecture — 프로포즈 모바일 웹

> 확정일: 2026-06-23 · 메인(통합실) 설계
> 관련: `concept-and-structure.md` (톤·섹션 확정본)
> ※ 스캐폴딩 시 이 문서는 repo의 `docs/ARCHITECTURE.md`로 이동.

## 0. 핵심 원칙
**서버 백엔드 없음.** 정적 사이트(SSG). "백단"이 필요한 부분 = *돌아가는 서버*가 아니라 **콘텐츠 데이터 모델 + 자산 파이프라인**. 빌드 결과는 순수 정적 파일 → 무료 호스팅으로 온라인 공개 (서버 비용 ₩0).

## 1. 스택
- **빌드:** Vite + React 18 + TypeScript → `vite build` → 정적 `dist/`
- **SSR 미사용:** 페이지 1개·내용 고정이라 불필요. 정적이 더 빠르고 무료 호스팅 적합.
- **번들 경량 원칙:** 애니메이션은 CSS + IntersectionObserver, 폭죽만 Canvas. framer-motion 등 무거운 라이브러리 지양 (카톡 인앱브라우저 안정성 직결).
- **라우터 없음:** 단일 스크롤 페이지.

## 2. 디렉토리 구조
```
wedding/
├─ public/
│  ├─ images/        # WebP 200~300KB
│  ├─ audio/bgm.mp3
│  └─ og-image.jpg   # 카톡 썸네일(절대경로)
├─ src/
│  ├─ content/                ← "백단" = 데이터 레이어
│  │  ├─ content.ts           # 이름/스토리/편지/타임라인 (타입드)
│  │  └─ content.types.ts
│  ├─ sections/
│  │  ├─ Opening.tsx          # 1. 터치 진입(=BGM 잠금해제)
│  │  ├─ OurStart.tsx         # 2. 우리의 시작
│  │  ├─ Gallery.tsx          # 3. 함께한 순간들 (사진 없으면 텍스트 fallback)
│  │  ├─ InvitationBridge.tsx # 4. 청첩장 반전
│  │  ├─ ProposeZone.tsx      # 5. 편지 + 도망 No + Yes→폭죽
│  │  └─ Ending.tsx           # 6. 엔딩·공유
│  ├─ hooks/
│  │  ├─ useViewportHeight.ts # 카톡 인앱 --vh 보정
│  │  ├─ useBGM.ts            # 오디오 프리로드 + 음소거 토글
│  │  └─ useReveal.ts         # 스크롤 등장 (IntersectionObserver)
│  ├─ components/             # Fireworks(Canvas), ShareButton, MuteToggle …
│  ├─ styles/tokens.css       # 따뜻한 필름 팔레트 CSS 변수
│  └─ main.tsx
└─ index.html                 # OG 메타태그
```

## 3. 데이터 레이어 ("백단")
- **기본:** `content.ts`에 콘텐츠 직접 작성 → 빌드 타임 번들. 수정 시 push → 자동 재빌드/재배포(1~2분). 비용 ₩0.
- **긴급 수정 대비:** "마지막 한두 문장"만 `public/content.json`으로 분리 → 앱이 런타임 fetch. 재빌드 없이 즉시 반영. (team-2 회의 제안)
- DB·API·CMS 없음.

## 4. 호스팅 — Cloudflare Pages (확정)
- 비용 **₩0**, 대역폭 무제한, 한국 속도 빠름. Git 연동 → push 시 자동 빌드·배포.
- 빌드 설정: build command `npm run build`, output `dist`.
- 무료 서브도메인(`*.pages.dev`) 사용 → 도메인 비용 ₩0. (커스텀 도메인은 선택, 연 ~₩15,000)

## 5. 카톡 공유
- **기본(무료):** `index.html`에 OG 메타(`og:title`/`og:description`/`og:image` **절대 URL**) → 카톡 링크 첨부 시 썸네일 미리보기 자동 생성. SDK 불필요.
- **선택:** Kakao JS SDK 공유 버튼 (앱 키 무료 발급).

## 6. 카톡 인앱브라우저 대응 (만장일치 필수)
- `useViewportHeight`: `--vh` 보정 (100vh 버튼 가림 방지)
- `useBGM`: 터치로 자동재생 잠금해제 + 프리로드(타임아웃 3초) + 음소거 토글
- `<meta name="color-scheme" content="light">` + `color-scheme: only light`
- 이미지 WebP/lazy, `prefers-reduced-motion` (도망 No·폭죽)

## 7. 프라이버시
추측 불가 URL 슬러그로 기본 보호. 강화 시 Cloudflare Access(무료 한도).

## 💵 총비용
호스팅·SSL·대역폭·카톡 공유 = **₩0**. (선택) 커스텀 도메인 연 ~₩15,000.

## 배포 플로우
```
git push → Cloudflare Pages 자동 빌드(npm run build) → dist 전역 CDN 배포 → 카톡에 링크 공유
```
