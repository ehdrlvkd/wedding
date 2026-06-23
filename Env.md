# Env.md — 멀티 AI(tmux) 협업 환경 + 프로젝트 세팅 가이드

> 이 문서 하나만 따라 하면 다른 머신에서도 동일한 **tmux 4-페인 멀티 AI 개발팀** 환경과 **프로젝트(Vite+React+Cloudflare Pages)** 를 세팅할 수 있습니다.

---

## 1. 이 환경이 뭔가

tmux 한 창을 2×2로 쪼개, 각 페인에 서로 다른 AI CLI를 띄우고 **메인(오케스트레이터)이 나머지 3개 팀에 task를 보내 협업**시키는 구조.

```
┌──────────────┬──────────────┐
│ main (%TL)   │ team-1 (%TR) │   main   = claude-pro  (오케스트레이터, Opus)
│ claude-pro   │ claude-std   │   team-1 = claude-std  (개발1팀, Sonnet)
├──────────────┼──────────────┤
│ team-2 (%BL) │ team-3 (%BR) │   team-2 = opencode    (개발2팀, Kimi K2.x)
│ opencode     │ agy          │   team-3 = agy         (개발3팀, Gemini)
└──────────────┴──────────────┘
```

- **페인 식별**: tmux user-option `@ai-role`(`main`/`team-1`/`team-2`/`team-3`)로 조회. `pane_title`은 AI CLI가 덮어쓰므로 신뢰 안 함.
- **역할 정의**: `~/.ai-panes-roles.json` (팀별 CLI·강점·init 프롬프트).
- **헬퍼**: `~/.zshrc` 함수들 (`ai-team-dispatch`, `ai-team-meeting` 등).
- **부트스트랩**: `~/.local/bin/setup-ai-work` (4페인 자동 생성 + 역할 주입).
- **협업 산출물**: 프로젝트의 `AI-Cowork/team-{1,2,3}/<slug>/` + `meeting/`·`final/`.

---

## 2. 사전 설치

```bash
# 공통 도구
brew install tmux jq          # tmux: 페인 분할 / jq: roles.json 파싱(필수)
# Node (프로젝트용) — nvm 또는 brew
brew install node             # v18+ 권장 (이 프로젝트는 v22 사용)

# AI CLI들 (각자 계정/설치 방식대로)
npm i -g @anthropic-ai/claude-code   # claude  → claude-pro/claude-std 별칭의 본체
#  opencode : https://opencode.ai 설치 (team-2, Kimi)
#  agy      : Antigravity CLI 설치 (team-3, Gemini)  →  ~/.local/bin, ~/.antigravity-ide/.../bin PATH
#  wrangler : 배포용. npx 로 쓰므로 전역설치 불필요 (npx wrangler ...)
```

> AI CLI 3종(claude/opencode/agy)은 각각 별도 로그인이 필요합니다. 본인 계정으로 인증해 두세요.

---

## 3. 설정 파일 (그대로 생성)

### 3-1. `~/.tmux.conf` (페인 테두리에 라벨 표시)

```tmux
set -g mouse on

# === AI Pane Routing ===
set -g pane-border-status top
set -g pane-border-format " #{pane_title} "
```

### 3-2. `~/.zshrc` 에 추가 (별칭 + 헬퍼 함수)

```bash
# === Claude Code 멀티 계정 별칭 ===
# CLAUDE_CONFIG_DIR 로 설정 디렉토리 분리. cd 경로/모델은 프로젝트에 맞게.
alias claude-pro='cd ~/workspace/wedding && CLAUDE_CONFIG_DIR="$HOME/.claude-pro" claude --model claude-opus-4-8'
alias claude-std='cd ~/workspace/wedding && CLAUDE_CONFIG_DIR="$HOME/.claude-pro" claude --model claude-sonnet-4-6'

# setup-ai-work 기본 워크스페이스
export SETUP_AI_PROJECT_DIR="$HOME/workspace/wedding"

# === 페인 조회 (@ai-role 우선, pane_title 폴백) ===
_ai_pane() {
  local role="$1" pid
  pid=$(tmux list-panes -a -F "#{pane_id} #{@ai-role}" 2>/dev/null | awk -v t="$role" '$2==t{print $1; exit}')
  [[ -z "$pid" ]] && pid=$(tmux list-panes -a -F "#{pane_id} #{pane_title}" 2>/dev/null | awk -v t="$role" '$2==t{print $1; exit}')
  echo "$pid"
}

# === 프롬프트 전송 (send-keys -l 후 딜레이 → Enter) ===
ai-send() {
  local target="$1"; shift
  [[ -z "$target" || -z "$*" ]] && { echo "Usage: ai-send <role> <prompt...>" >&2; return 1; }
  local pane; pane="$(_ai_pane "$target")"
  [[ -z "$pane" ]] && { echo "❌ no pane '$target'" >&2; return 1; }
  tmux send-keys -t "$pane" -l "$*"; sleep 0.3; tmux send-keys -t "$pane" Enter
  echo "→ sent to '$target' ($pane)"
}

# === 현재 페인에 역할 라벨 부여 ===
ai-relabel() {
  local target="$1" pane="${2:-$(tmux display-message -p '#{pane_id}')}"
  [[ -z "$target" ]] && { echo "Usage: ai-relabel <role> [pane_id]" >&2; return 1; }
  tmux select-pane -t "$pane" -T "$target"
  tmux set-option -p -t "$pane" @ai-role "$target"
  echo "✓ $pane → @ai-role=$target"
}

# === 역할 초기화 (roles.json 의 init_prompt 주입) ===
ai-roles()      { jq -r '.roles|to_entries[]|"\(.key) → \(.value.label) — \(.value.domain)"' ~/.ai-panes-roles.json; }
ai-init-role()  { local p; p=$(jq -r ".roles.\"$1\".init_prompt // empty" ~/.ai-panes-roles.json); [[ -z "$p" ]] && { echo "❌ no init_prompt: $1" >&2; return 1; }; ai-send "$1" "$p"; }
ai-init-all()   { for r in team-1 team-2 team-3; do ai-init-role "$r"; sleep 1; done; }

# === 응답 대기/캡처 ===
ai-wait() {  # idle 될 때까지 폴링
  local pane; pane="$(_ai_pane "$1")"; local timeout="${2:-180}" prev="" cur="" t=0
  while (( t < timeout )); do cur="$(tmux capture-pane -t "$pane" -p)"; [[ "$cur" == "$prev" && -n "$prev" ]] && return 0; prev="$cur"; sleep 3; t=$((t+3)); done
  echo "⌛ timeout" >&2; return 1
}
ai-capture() { local pane; pane="$(_ai_pane "$1")"; tmux capture-pane -t "$pane" -p -S "-${2:-200}"; }

# === 팀 워크플로우 (v2) ===
_cowork_root() { jq -r '._paths.cowork_dir' ~/.ai-panes-roles.json 2>/dev/null; }
ai-team-1() { ai-send team-1 "$@"; }
ai-team-2() { ai-send team-2 "$@"; }
ai-team-3() { ai-send team-3 "$@"; }

ai-team-dispatch() {  # 세 팀에 동일 task 발송
  local slug="$1"; shift
  [[ -z "$slug" || -z "$*" ]] && { echo "Usage: ai-team-dispatch <slug> <prompt...>" >&2; return 1; }
  for t in team-1 team-2 team-3; do ai-send "$t" "[task: $slug] $*"; sleep 1; done
  echo "→ dispatched '$slug'"
}
ai-team-meeting() {  # 교차검토(cross-review) 트리거
  local slug="$1"; [[ -z "$slug" ]] && { echo "Usage: ai-team-meeting <slug>" >&2; return 1; }
  local i="회의(cross-review): task '$slug' 의 다른 두 팀 team-summary.md 를 읽고 동의·이견·추가제안·맹점을 cross-review.md 로 저장. slug: $slug"
  for t in team-1 team-2 team-3; do ai-send "$t" "$i"; sleep 1; done
}
ai-team-status() {  # 진행 상태 확인
  local slug="$1" root; root="$(_cowork_root)"; echo "=== $slug ==="
  for t in team-1 team-2 team-3; do
    local d="$root/$t/$slug"; printf "  %-8s " "$t"
    [[ -f "$d/team-summary.md" ]] && printf "summary✓ " || printf "summary✗ "
    [[ -f "$d/cross-review.md" ]] && printf "review✓\n" || printf "review✗\n"
  done
}
ai-team-collect() {  # 모든 결과 합쳐 meeting/<slug>.md 생성
  local slug="$1" root; root="$(_cowork_root)"; local out="$root/meeting/$slug.md"
  echo "# Meeting — $slug" > "$out"
  for t in team-1 team-2 team-3; do
    for f in team-summary cross-review; do
      echo -e "\n## $t — $f.md\n" >> "$out"
      [[ -f "$root/$t/$slug/$f.md" ]] && cat "$root/$t/$slug/$f.md" >> "$out" || echo "_(없음)_" >> "$out"
    done
  done
  echo "→ $out"
}
```

> **CLI ≠ 역할**: `@ai-role=team-1`은 *역할*, 실행 CLI는 `claude-std`. 역할별 강점은 `~/.ai-panes-roles.json` 의 `strength`/`domain`에 명시.

### 3-3. `~/.ai-panes-roles.json` (역할 정의 — 프로젝트별 커스터마이즈)

핵심 스키마. `init_prompt`만 프로젝트에 맞게 작성하면 됩니다.

```jsonc
{
  "_paths": {
    "project_root": "/Users/<you>/workspace/<project>",
    "cowork_dir":  "/Users/<you>/workspace/<project>/AI-Cowork"
  },
  "_common_roster": "기획 agent + 구현 agent + 검증 agent",
  "roles": {
    "team-1": {
      "label": "개발1팀", "cli": "claude-std",
      "strength": "안정성·일관성·a11y·완성도 (Anthropic Sonnet, sub-agent 활용)",
      "domain": "<이 팀이 맡을 영역>",
      "output_dir": "AI-Cowork/team-1",
      "init_prompt": "<당신은 [개발1팀]입니다. 프로젝트:… 담당:… 작업흐름:(1)task→각 agent관점 종합 후 team-summary.md 저장 (2)cross-review 지시 시 다른 팀 요약 읽고 cross-review.md 저장 …>"
    },
    "team-2": {
      "label": "개발2팀", "cli": "opencode",
      "strength": "한국어·기획·카피·문서화 (Kimi)",
      "domain": "<…>", "output_dir": "AI-Cowork/team-2", "init_prompt": "<…>"
    },
    "team-3": {
      "label": "개발3팀", "cli": "agy",
      "strength": "넓은 지식·아키텍처·멀티모달·best practice (Gemini)",
      "domain": "<…>", "output_dir": "AI-Cowork/team-3", "init_prompt": "<…>"
    }
  }
}
```

> 현재 프로젝트의 실제 값은 이 머신의 `~/.ai-panes-roles.json` 참고. CLI→강점 매핑(team-1=claude-std/안정성, team-2=opencode/한국어·기획, team-3=agy/아키텍처)은 고정, `domain`·`init_prompt`만 프로젝트마다 교체.

### 3-4. `~/.local/bin/setup-ai-work` (부트스트랩 스크립트)

4페인 생성 + 라벨(@ai-role) + CLI 실행 + 역할 주입을 한 방에. (tmux 안에서 실행하면 현재 창을 2×2로 in-place 분할, 밖이면 새 세션 `work` 생성)

```bash
#!/usr/bin/env bash
# setup-ai-work — 2x2 멀티 AI tmux 세션 부트스트랩/복원
#   TL=main(claude-pro) TR=team-1(claude-std) BL=team-2(opencode) BR=team-3(agy)
# Usage:
#   setup-ai-work              # 자동 감지 (in-place 또는 새 세션) + 역할 init
#   setup-ai-work --keep-shell # main 에 claude-pro 자동실행 안 함
#   setup-ai-work --no-init    # 역할 init 생략, 페인만
#   setup-ai-work --force      # 기존 세션/태그 무시
set -euo pipefail
SESSION="${SETUP_AI_SESSION:-work}"
PROJECT_DIR="${SETUP_AI_PROJECT_DIR:-$HOME/workspace/wedding}"
ROLES_CONFIG="${SETUP_AI_ROLES_CONFIG:-$HOME/.ai-panes-roles.json}"
WAIT_AFTER_LAUNCH=8
FORCE=0; NO_INIT=0; ATTACH=0; KEEP_SHELL=0
for a in "$@"; do case "$a" in
  --force) FORCE=1;; --no-init) NO_INIT=1;; --attach) ATTACH=1;; --keep-shell) KEEP_SHELL=1;;
  -h|--help) grep '^#' "$0" | sed 's/^# \{0,1\}//'; exit 0;; *) echo "Unknown: $a">&2; exit 1;;
esac; done
command -v tmux >/dev/null || { echo "❌ tmux 필요">&2; exit 1; }
command -v jq   >/dev/null || { echo "❌ jq 필요">&2; exit 1; }
[[ -d "$PROJECT_DIR" ]] || { echo "❌ no project dir: $PROJECT_DIR">&2; exit 1; }
[[ -f "$ROLES_CONFIG" ]] || { echo "❌ no roles: $ROLES_CONFIG">&2; exit 1; }

if [[ -n "${TMUX:-}" ]]; then  # in-place
  CUR_PANE=$(tmux display-message -p '#{pane_id}')
  PANE_TL="$CUR_PANE"
  PANE_TR=$(tmux split-window -h -t "$PANE_TL" -c "$PROJECT_DIR" -P -F "#{pane_id}")
  PANE_BL=$(tmux split-window -v -t "$PANE_TL" -c "$PROJECT_DIR" -P -F "#{pane_id}")
  PANE_BR=$(tmux split-window -v -t "$PANE_TR" -c "$PROJECT_DIR" -P -F "#{pane_id}")
  TARGET_SESSION=$(tmux display-message -p '#{session_name}')
else  # standalone
  tmux has-session -t "$SESSION" 2>/dev/null && { (( FORCE )) && tmux kill-session -t "$SESSION" || { echo "⚠️ '$SESSION' 존재. --force 로 재생성">&2; exit 1; }; }
  tmux new-session -d -s "$SESSION" -c "$PROJECT_DIR" -x 360 -y 90
  PANE_TL=$(tmux list-panes -t "$SESSION":0 -F "#{pane_id}")
  PANE_TR=$(tmux split-window -h -t "$PANE_TL" -c "$PROJECT_DIR" -P -F "#{pane_id}")
  PANE_BL=$(tmux split-window -v -t "$PANE_TL" -c "$PROJECT_DIR" -P -F "#{pane_id}")
  PANE_BR=$(tmux split-window -v -t "$PANE_TR" -c "$PROJECT_DIR" -P -F "#{pane_id}")
  TARGET_SESSION="$SESSION"
fi

# 라벨: pane_title(시각) + @ai-role(신뢰성 lookup)
for pair in "$PANE_TL:main" "$PANE_TR:team-1" "$PANE_BL:team-2" "$PANE_BR:team-3"; do
  p="${pair%%:*}"; r="${pair#*:}"
  tmux select-pane -t "$p" -T "$r"; tmux set-option -p -t "$p" @ai-role "$r"
done

# CLI 실행
(( KEEP_SHELL )) || tmux send-keys -t "$PANE_TL" "claude-pro" Enter
tmux send-keys -t "$PANE_TR" "claude-std" Enter
tmux send-keys -t "$PANE_BL" "opencode" Enter
tmux send-keys -t "$PANE_BR" "agy" Enter

if (( ! NO_INIT )); then
  sleep "$WAIT_AFTER_LAUNCH"
  for role in team-1 team-2 team-3; do
    pane=$(tmux list-panes -a -F "#{pane_id} #{@ai-role}" | awk -v t="$role" '$2==t{print $1; exit}')
    prompt=$(jq -r ".roles.\"$role\".init_prompt // empty" "$ROLES_CONFIG")
    [[ -z "$pane" || -z "$prompt" ]] && continue
    tmux send-keys -t "$pane" -l "$prompt"; tmux send-keys -t "$pane" Enter; sleep 1
  done
fi
echo "✅ Setup complete."; (( ATTACH )) && tmux attach -t "$TARGET_SESSION" || true
```

```bash
chmod +x ~/.local/bin/setup-ai-work   # 실행 권한
```

---

## 4. 환경 기동

```bash
exec zsh                  # .zshrc 변경 반영 (새 셸 필수 — 아래 주의사항 참고)
tmux                      # tmux 진입
setup-ai-work             # 현재 창을 2x2로 분할 + 4 CLI 실행 + 팀 역할 주입
#  또는 tmux 밖에서:  setup-ai-work --attach
```

### 팀 워크플로우 치트시트
```bash
ai-roles                              # 역할 목록 확인
ai-init-all                           # 세 팀 역할 재주입 (roles.json 갱신 후)
ai-team-dispatch <slug> "<지시>"       # 세 팀 동시 작업 발송
ai-team-status <slug>                 # 진행 상태(summary/review 생성 여부)
ai-team-meeting <slug>                # 교차검토 트리거
ai-team-collect <slug>                # 결과 합쳐 meeting/<slug>.md
ai-team-1 "<지시>"                     # 특정 팀만
ai-capture team-3                     # 페인 출력 캡처
```
산출물 흐름: `AI-Cowork/team-N/<slug>/team-summary.md` → `cross-review.md` → 메인이 `final/<slug>.md` 로 통합.

---

## 5. 프로젝트 세팅 (this repo)

```bash
git clone <repo-url> && cd <repo>
npm install
npm run dev          # 로컬 개발 서버 (Vite)
npm run typecheck    # 타입 체크
npm run build        # tsc + vite build → dist/
npm run images       # raw-images/ → public/images/*.webp 최적화 (sharp)
npm run deploy       # build + Cloudflare Pages 배포
```

- 스택: **Vite + React 18 + TypeScript**, CSS Modules. 백엔드 없음(정적 SSG).
- 구조·작업 규칙: **`docs/STRUCTURE.md`** 참고 (컨트랙트: `content.types.ts` / `tokens.css` / `Section` / `App`).

### 배포 (Cloudflare Pages, 무료)
```bash
npx wrangler login                    # 브라우저 OAuth (계정 이메일 인증 필요)
npx wrangler pages project create my-wedding-propose --production-branch=main   # 최초 1회
npm run deploy                        # 이후 배포 = build + wrangler pages deploy dist
```
- 라이브: `https://my-wedding-propose.pages.dev` (최신 배포 = Production). 비용 ₩0.
- 사진: 원본을 `raw-images/`(git 미추적)에 넣고 `npm run images` → `src/content/photos.ts` 의 `galleryPhotos`에 파일명 등록. R2 이전 시 `photos.ts` 의 `PHOTO_BASE` 한 줄만 교체.

---

## 6. 주의사항 (실제로 겪은 함정)

1. **셸 스냅샷**: 일부 환경(예: Claude Code 내부 셸)은 시작 시 `~/.zshrc` 함수를 스냅샷으로 고정합니다. `.zshrc` 수정 후엔 **새 셸/세션**을 열어야 반영됨. 즉석에서 안 먹으면 `tmux send-keys`로 직접 구동.
2. **`jq` 필수**: roles.json 파싱·`setup-ai-work`·헬퍼 다수가 `jq`에 의존.
3. **페인 식별은 `@ai-role`**: `pane_title`은 AI CLI가 덮어쓰므로 신뢰 금지. `ai-relabel <role>`로 재태그 가능.
4. **전송 패턴**: `send-keys -l "<텍스트>"` 후 `sleep 0.3` → `Enter` (TUI paste 버퍼 처리 시간).
5. **claude-pro/std 동일 config dir**: 둘 다 `CLAUDE_CONFIG_DIR=$HOME/.claude-pro` 사용(모델만 다름). 메모리·세션 공유됨.
6. **AI 산출물은 gitignore**: `AI-Cowork/`, `.claude/`, `.sisyphus/`, `.wrangler/`, `raw-images/` 등은 repo에 안 올림.
```
