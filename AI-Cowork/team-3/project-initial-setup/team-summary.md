# 프로포즈 모바일 청첩장 웹 프로젝트 셋업 및 아키텍처 — 개발3팀 작업 계획 요약

> **프로젝트:** 결혼 프로포즈용 모바일 청첩장 스타일 웹  
> **태스크 슬러그:** `project-initial-setup`  
> **팀 구성:** 개발3팀 (기획 + 구현 + 검증)

---

## 1. 에이전트별 관점 분석

### 1-1. 기획 관점 (요구사항 및 우선순위)
*   **핵심 요구사항:** 
    *   **모바일 웹 최적화:** 카카오톡 인앱브라우저 환경에서 완벽하게 동작하는 세로 스크롤 단일 페이지 레이아웃 구현.
    *   **카카오 공유 경험:** 카카오 share SDK 연동 및 최적의 OG(Open Graph) 메타 태그 튜닝을 통해 공유 시 비주얼 극대화.
    *   **인터랙티브 연출:** 진입 시 오프닝 시퀀스, 부드러운 스크롤 애니메이션, 터치 친화적 갤러리, 자연스러운 BGM 재생, 그리고 하단 도달 시 프로포즈 "결정적 순간" 연출.
*   **우선순위:**
    1.  **P0:** 모바일 웹 전체 레이아웃 및 뷰포트 이슈 해결 + 기본 스케폴딩.
    2.  **P0:** 브라우저 자동재생 제한 우회를 위한 Entry Overlay 구조 설계 및 BGM 훅 개발.
    3.  **P1:** 터치 인터랙션 기반 이미지 갤러리 및 스크롤 감지 애니메이션 프로토타이핑.
    4.  **P2:** 멀티모달 자산(이미지, 오디오)의 지연 로딩(Lazy Loading) 및 최적화 규칙 수립.

### 1-2. 구현 관점 (구체적 방안 및 구조)
*   **기술 스택 제안:**
    *   **Core:** React 18 + TypeScript + Vite (가볍고 빠른 HMR 빌드).
    *   **Styling:** Tailwind CSS (빠른 모바일 반응형 구현) + Vanilla CSS (미세한 애니메이션 제어).
    *   **State:** Zustand (BGM 재생 상태, 오버레이 오픈 여부, 프로포즈 성공 여부 등 초경량 클라이언트 상태 관리).
    *   **Animation:** CSS transition 및 Intersection Observer를 활용한 가벼운 렌더링 (인앱브라우저 성능 보장).
*   **디렉토리 아키텍처:**
    ```text
    src/
    ├── assets/       # 이미지(WebP), BGM(mp3/m4a), 아이콘 등
    ├── components/   # UI 컴포넌트 (BgmPlayer, Gallery, ProposeZone, Letter)
    ├── constants/    # 카카오 API 키, 공유 텍스트 상수
    ├── hooks/        # useKakaoShare, useBgm, useViewportHeight
    ├── pages/        # Main Single Page 진입점
    ├── store/        # Zustand 전역 상태 스토어
    ├── types/        # TypeScript 타입 및 인터페이스
    └── utils/        # 디바이스 감지, 브라우저 뷰포트 보정 유틸
    ```
*   **모바일 인앱 뷰포트 보정 헬퍼 (`useViewportHeight.ts`):**
    ```typescript
    import { useEffect } from 'react';
    export function useViewportHeight() {
      useEffect(() => {
        const setVh = () => {
          const vh = window.innerHeight * 0.01;
          document.documentElement.style.setProperty('--vh', `${vh}px`);
        };
        setVh();
        window.addEventListener('resize', setVh);
        return () => window.removeEventListener('resize', setVh);
      }, []);
    }
    ```

### 1-3. 검증 관점 (테스트 및 리스크 관리)
*   **주요 리스크 및 극복 방안:**
    1.  **BGM 자동재생 차단(Autoplay Policy) 리스크:**
        *   브라우저 정책 상 사용자 액션(터치)이 없으면 음악이 재생되지 않음.
        *   **해결:** 앱 진입 시 "초대장 열기" (Enter/Open) 오버레이 카드를 필수로 띄우고, 사용자 터치 이벤트와 맞물려 BGM을 trigger함.
    2.  **모바일 인앱 브라우저의 100vh 불일치 리스크:**
        *   카카오톡 인앱브라우저의 상하단 네비게이션 툴바가 100vh 영역을 덮는 현상.
        *   **해결:** CSS에서 `height: calc(var(--vh, 1vh) * 100)`를 적극 사용하여 중요 연출 영역이 잘려 보이지 않도록 검증.
    3.  **네트워크 전송 및 렌더링 성능 리스크:**
        *   고해상도 이미지 및 음악 파일 로딩 지연으로 스크롤 인터랙션이 끊길 우려.
        *   **해결:** 이미지 자산을 WebP 포맷으로 압축하고 지연 로딩을 구현하며, 오디오 로딩 상태(Audio Metadata Loaded)를 Zustand 스토어에 연결하여 진입 전에 Preload 검증 수행.

---

## 2. 개발3팀 최종 결론 및 실행 계획

*   **결론:** 본 프로젝트는 인앱브라우저 구동 및 네트워크 최적화가 전체 감성 품질을 좌우합니다. 따라서 프레임워크의 과도한 추상화나 무거운 외부 라이브러리(예: 무거운 fullpage.js 등)의 사용을 배제하고, **`Vite + React` 기반의 가벼운 싱글 페이지 구조** 및 **`Entry Overlay`를 이용한 터치-BGM 트리거 셋업**을 최우선 스케폴딩 작업으로 제안합니다.

---

> **산출물 저장 경로:** `/Users/dewngq/workspace/wedding/AI-Cowork/team-3/project-initial-setup/team-summary.md`
