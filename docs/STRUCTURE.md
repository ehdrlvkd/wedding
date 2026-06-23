# 레포지토리 구조 & 작업 규칙

> 유지보수성 우선. 각자 **자기 파트 파일만** 수정하고, 아래 "컨트랙트"는 건드리지 않습니다.

## 디렉토리
```
my-wedding-propose/
├─ index.html              # OG 메타 (카톡 미리보기)
├─ vite.config.ts          # 별칭 @ → src
├─ scripts/
│  └─ optimize-images.mjs  # 사진 최적화 (npm run images)  [개발3팀]
├─ raw-images/             # 원본 사진 (git 미추적, 최적화 입력)
├─ public/
│  ├─ images/              # 최적화된 WebP (배포 대상)
│  ├─ audio/bgm.mp3
│  └─ og-image.jpg
└─ src/
   ├─ main.tsx             # 엔트리                         [공통]
   ├─ App.tsx              # 6섹션 조립 (순서 고정)          [공통]
   ├─ styles/
   │  ├─ tokens.css        # ★컨트랙트: 팔레트/타입/간격     [공통]
   │  └─ global.css        # reset/body                     [공통]
   ├─ content/
   │  ├─ content.types.ts  # ★컨트랙트: 콘텐츠 스키마        [공통]
   │  ├─ content.ts        # 실제 카피·스토리                [개발2팀]
   │  └─ photos.ts         # 사진 manifest (단일 BASE)       [개발3팀/2팀]
   ├─ components/
   │  └─ Section/          # ★공통 셸 (reveal+레이아웃)      [공통]
   │  └─ (Fireworks, RunawayButton, MuteToggle, ShareButton 등은 개발1팀)
   │  └─ (PhotoSlider 등 갤러리 UI는 개발3팀)
   ├─ hooks/
   │  ├─ useViewportHeight.ts  # --vh 보정 (구현됨)          [공통]
   │  ├─ useReveal.ts          # 스크롤 등장 (구현됨)        [공통]
   │  ├─ useBGM.ts             # 스텁 → 구현                 [개발1팀]
   │  └─ useRunawayButton.ts   # 스텁 → 구현                 [개발1팀]
   └─ sections/            # 섹션 = 화면 단위 (폴더당 tsx + module.css)
      ├─ Opening/          [개발2팀 + BGM unlock 개발1팀]
      ├─ OurStart/         [개발2팀]
      ├─ Gallery/          [개발3팀]
      ├─ InvitationBridge/ [개발2팀]
      ├─ ProposeZone/      [개발1팀 ⭐ 핵심]
      └─ Ending/           [개발2팀 + 공유 개발1팀]
```

## 컨트랙트 (변경 금지 — 변경은 메인 통합실 합의)
1. `src/content/content.types.ts` — 콘텐츠 스키마. 섹션은 이 타입으로만 데이터를 읽음.
2. `src/styles/tokens.css` — 모든 색/타입/간격. 하드코딩 금지, `var(--token)` 사용.
3. `src/components/Section` — 모든 섹션의 외곽 셸. 섹션은 그 안에 내용만 채움.
4. `src/App.tsx` 섹션 순서 = 확정된 6섹션 흐름.

## 규칙
- **스타일은 컴포넌트별 `*.module.css`** 로 캡슐화 (전역 클래스 셀렉터 충돌 금지).
- 색/간격은 반드시 `tokens.css` 변수 사용.
- 모션은 `prefers-reduced-motion` 대응 필수 (특히 도망 No·폭죽).
- 카톡 인앱: 높이는 `100vh` 대신 `calc(var(--vh) * 100)`.
- 이미지: `loading="lazy"`, alt 필수, WebP.
- 자기 OWNER 파일만 수정. 공통 컨트랙트 수정 필요 시 메인에 요청.

## 명령어
```bash
npm install        # 의존성
npm run dev        # 로컬 개발 서버
npm run typecheck  # 타입 체크
npm run build      # 빌드 (tsc + vite) → dist/
npm run images     # raw-images/ → public/images/*.webp 최적화
npm run deploy     # build + Cloudflare Pages 배포
```
