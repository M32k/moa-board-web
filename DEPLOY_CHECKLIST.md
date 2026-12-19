# 모아보드 배포 체크리스트 (수업 방식)

> 목표: 링크 하나로 여러 사람이 **같은 보드**에 카드를 붙이고, 붙인 카드가 모두의 화면에 바로 나타나게 한다.
> 저장소: `M32k/moa-board-web` (원본 `wis-graph/moa-board-local`의 포크) · 로컬 폴더: `/Volumes/MAC/Project/moa-board-web`
> 수업 자료: https://lecture.edutology.org/ai-c1/n/ — 이 체크리스트의 장·절 번호는 수업 목차를 따른다.
> 도구: **GitHub(gh)** · **Cloudflare(cf)** · **Supabase 플러그인(MCP)** · **Microsoft Clarity** · **Google Search Console** · 브라우저 **Aside**

**표시 방법**
- `[x]` 끝난 일 · `[ ]` 남은 일
- **[사용자]** = 내가 직접 해야 하는 일 (비밀번호, 로그인, 권한 허용, 내 터미널에서 실행, 휴대폰 테스트 등). Claude는 필요한 화면을 Aside에서 열어 둔다.
- 표시가 없는 일 = Claude가 하는 일
- 한 절이 끝날 때마다 Claude는 멈추고 한 일을 보고한다.

**지금 위치: 6-2·6-3 코드 준비 끝 → [사용자] push 한 번 → 확인·6-4 결과 점검**

---

## 남아 있는 [사용자] 결정

- [x] **[사용자]** Supabase 프로젝트 → **서울에 새로 만들기** (3-2 참고)
- [x] **[사용자]** GitHub 저장소 → "확인해 보고 필요하면 바꾸기" → Claude 확인 결과 **공개 포크 그대로** (4-1 참고)
- [ ] **[사용자]** 4-2에서 쓸 도메인 (예: Cloudflare에 있는 내 도메인의 하위 주소)

---

## 1장 시작 준비

### 1-1 로그인과 체크리스트

- [x] **[사용자]** Aside 브라우저 설치, Claude 연결 (Claude가 쓰는 브라우저 이름: Browser 1 = Aside)
- [x] **[사용자]** 5개 사이트 가입·로그인 → Claude가 Aside로 확인
  - GitHub `m32k` · Cloudflare sncom1001@naver.com · Supabase sncom1941@gmail.com · Clarity byunggukl ye · Search Console sncom1941@gmail.com
- [x] 내 웹앱 폴더 열기 → 저장소를 `/Volumes/MAC/Project/moa-board-web`에 받음, 내 포크와 연결(`origin`) 확인
- [x] 배포 방법 질문 → 지금 구조(localStorage)로는 같이 쓸 수 없어서 "화면 배포 + 공용 저장소(Supabase)"가 필요하다는 계획 작성

### 1-2 도구 확인과 설치

- [x] 설치된 도구 확인
  - git, Homebrew ✅
  - `gh` 2.95.0 ✅
  - Node.js v24.14.1(`/usr/local`), v22.23.4·v22.22.2(nvm) ✅ — 터미널은 nvm의 Node 22를 쓰는 중 (npm 10.9.9)
  - wrangler: 전역 설치 없음 → `npx wrangler`로 4.176.0 실행됨 ✅
- [x] 플러그인 · MCP · CLI 개념
  - CLI: 터미널에서 치는 명령어 도구 (`gh`, `cf`, `wrangler`)
  - MCP: Claude가 서비스를 직접 조작하는 통로
  - 플러그인: MCP + 사용 안내(스킬)를 한 번에 설치하는 묶음 (Supabase 플러그인)
- [x] 체크리스트를 수업 방식으로 수정 (이 파일)
- [x] `.gitignore` 추가 (`.DS_Store`, `.env`, `.dev.vars`, `.wrangler/`, `node_modules/`)
- [x] **[사용자]** `gh auth status` 로그인 확인
- [x] **[사용자]** `npx wrangler login` → "Successfully logged in."
- [x] **[사용자]** 커밋·push → 커밋 `8113151` (Claude가 GitHub에서 확인)
- [x] 0단계 결정 → 수업 도구(GitHub · Cloudflare · Supabase · Clarity · Search Console)로 진행

> 참고: wrangler를 실행하면 "`cf` 1.0 is now Cloudflare's recommended default CLI" 경고와 npm 업데이트 안내가 나온다. 둘 다 새 버전 안내일 뿐 오류가 아니다. 수업은 배포에 `cf`를 쓴다(4-1).

---

## 2장 웹앱을 이루는 개념 (읽고 이해하기)

- [ ] 2-1 웹앱의 다섯 가지: **화면**(HTML·CSS·JS) · **데이터**(보드·카드) · **로그인**(가입·세션) · **파일**(사진) · **주소**(도메인)
- [ ] 2-2 서버와 네트워크: 브라우저 → DNS로 주소 찾기 → Cloudflare(화면) / Supabase(데이터) 요청 순서
- [ ] 2-3 데이터베이스: `boards`, `cards` 테이블과 SQL
- [ ] 2-4 고른 까닭: 데이터·로그인·사진·실시간은 Supabase, 화면은 Cloudflare Workers

---

## 3장 백엔드 붙이기

### 3-1 배포 계획

- [x] 계획 읽기 → 이 체크리스트
- [x] 배포 방법 비교 → 처음엔 GitHub Pages로 계획했으나 수업 방식(Cloudflare Workers + GitHub 연결 자동 배포)으로 바꿈
- [x] Git · GitHub 개념 → 내 폴더(로컬) ↔ 내 포크(`origin`) ↔ 원본(`wis-graph/moa-board-local`). 세 곳 모두 같은 커밋에서 시작

### 3-2 Supabase 프로젝트

- [x] **[사용자]** Supabase 플러그인 설치 (설치 카드에서 Add)
- [x] **[사용자]** Supabase 플러그인 로그인 (연결 카드 → Connect → Authorize)
- [x] Claude가 조직·프로젝트 목록 읽기 → 연결 성공 (Aside 대시보드와 같은 내용)
  - 조직 `moc-board-m32k` (Free 플랜)
  - 처음 있던 프로젝트 `moc-board Project` (독일 프랑크푸르트)
- [x] **[사용자]** 결정: 수업처럼 **서울에 새로 만들기**
- [x] 기존 `moc-board Project`를 **일시 정지** (무료 플랜은 동시에 켤 수 있는 프로젝트 수가 정해져 있음. 데이터는 지워지지 않고 대시보드에서 다시 켤 수 있음) → 상태 `INACTIVE` 확인
- [x] 서울(ap-northeast-2)에 무료 프로젝트 **`moa-board`** 만들기 → 비용 확인 화면 없이 바로 생성 = **0원** (ref `wwnwhrrwmpvizzvqnjbu`, Postgres 17, 정상 작동)
  - 비용 다시 확인 (Aside 결제 화면): Free 플랜 · 지출 한도(Spend cap) 켜짐 · 결제 카드 없음 · 청구서 없음 → 돈이 나갈 수 없는 상태
  - 참고: 수업은 만들기 **전에** 비용을 확인한다. 이번엔 만들기 도구가 0원이 아니면 확인 창을 띄우게 되어 있어서 바로 만들어졌고, 만든 뒤에 결제 화면으로 다시 확인했다.
- [x] Project URL 기록 → `https://wwnwhrrwmpvizzvqnjbu.supabase.co`
- [x] Publishable key 기록 → `sb_publishable_ScSlITFonmbtppkqyMBxrg_rxi1Re77` (브라우저 코드에 넣어도 되는 공개 키, 3-3에서 `app.js`의 `SUPABASE_KEY`에 넣음)
  - ⚠️ Secret key / `service_role` 키는 **절대** 코드·저장소·채팅에 넣지 않는다
- [x] Supabase 최근 변경 확인 → 2026년부터 새 테이블은 앱(Data API)에 자동 공개되지 않음 → SQL에 역할별 `grant`
- [x] `boards`, `cards` 테이블 + 권한(RLS) 규칙 + 실시간 반영을 SQL로 만들기 (플러그인 `apply_migration`, `moa_board_init`)
- [x] ⚠️ 발견: 서울 새 프로젝트는 예전 기본값이라 손님(anon)에게 **필요보다 넓은 권한**(보드 만들기·지우기, 카드 지우기)이 자동으로 붙어 있었음. RLS가 막고 있었지만 이중 잠금을 위해 **모두 거두고 필요한 것만 다시 줌** (`moa_board_tighten_grants`) → 권한 표 다시 확인
- [x] 같은 SQL을 **`supabase/schema.sql`** 로 저장 (권한 거두기까지 포함). 적용 기록은 `supabase/migrations/`, 예전 독일 프로젝트 기록은 `supabase/_old-project-eu/`
- [x] 사진 저장소 `card-images` 버킷 (공개, 1MB 이하, JPEG만) + 업로드 규칙 — 수업은 3-2 다음에 만들지만 같은 SQL에 미리 넣음
- [x] 확인: RLS 켜짐, 규칙 3개씩, `cards` 실시간 켜짐, 버킷 설정 맞음
- [x] Supabase 보안 점검(advisors) **문제 0건**
- [x] 실제 역할로 동작 테스트 — 이번엔 테스트 사용자 2명으로 **8개 모두 통과** (테스트 데이터는 끝나고 모두 지움, 지금 보드·카드·사용자 0)

| 테스트 | 결과 |
|---|---|
| 손님이 카드 붙이기 · 보기 | ✅ 됨 |
| 손님이 카드 지우기 · 보드 만들기 | ✅ 막힘 |
| 다른 사용자가 남의 카드 지우기 | ✅ 막힘 (0장) |
| 다른 사용자가 남의 이름으로 보드 만들기 | ✅ 막힘 |
| 다른 사용자가 자기 보드 만들기 | ✅ 됨 |
| 보드 주인이 자기 보드의 카드 지우기 | ✅ 됨 |

### 3-3 로그인 설정과 키 연결

- [x] Authentication 설정 확인 (Aside, 새 `moa-board` 프로젝트): Email 로그인 켜짐 · 새 가입 허용 켜짐 · 익명 로그인 꺼짐
- [x] **[사용자]** 결정: 이메일 확인(Confirm email) **끄기** → 새 프로젝트는 다시 켜져 있어서 Claude가 Aside에서 끄고 저장, 새로고침 뒤에도 꺼짐 확인 (가입하면 바로 로그인)
- [x] **1. 로그인 설정 (수업 "4단계 로그인 설정")** — 사람은 승인, 설정 변경은 Claude가 Aside로
  - [x] 이메일 인증(Confirm email) 끔 (위 항목)
  - [x] 허용 주소(Redirect URLs)에 `http://localhost:8000/**` 추가 → Aside에서 Add URL → Save URLs, 새로고침 뒤 "Total URLs: 1" 확인
  - [x] **[사용자]** 로컬 포트를 8000이 아닌 **5500**으로 바꾸기로 함 → 허용 주소에 `http://localhost:5500/**` 추가 (새로고침 뒤 "Total URLs: 2"). 8000은 수업과 맞추려고 남겨 둠
  - [x] 기본 주소(Site URL)는 그대로 (`http://localhost:3000`) — 실제 배포 주소는 5-1에서 등록
  - [x] 설정 화면 캡처로 확인
  - 참고: 수업은 `aside` 명령(aside-browser 스킬, `aside guide`)으로 Aside를 조작한다. 이 환경에는 그 명령이 없어서 Claude 확장이 연결된 Aside(Browser 1)로 같은 화면을 조작했다.
- [x] **2. 공개 키와 비밀 키**
  - [x] `app.js` 맨 위 두 상수에 프로젝트 주소(`SUPABASE_URL`)와 공개 키(`SUPABASE_KEY` = `sb_publishable_…`)를 넣음, `app.js`가 클라이언트 `db`를 만듦
  - [x] HTML 네 페이지에 supabase-js 줄을 **먼저**, `app.js` 줄을 **다음에** 넣음
    - supabase-js는 **2.120.0으로 고정** (2주 이상 지난 최신판) + 무결성 해시(`integrity`)로 CDN 파일이 바뀌면 막히게 함 → Aside에서 실제 CDN 파일 해시와 같음 확인

| | 공개 키 (publishable) | 비밀 키 (secret) |
|---|---|---|
| 시작 글자 | `sb_publishable_` | `sb_secret_` |
| 받는 권한 | 손님/로그인 사용자 권한 — 보안 규칙(RLS)을 따름 | 관리자 권한 — **RLS를 건너뜀** |
| 두는 곳 | 브라우저 코드(`app.js`), GitHub에 있어도 됨 | 서버나 비밀 저장소에만. 이 프로젝트에는 쓰지 않음 |

- [x] **3. 앱 코드 연결**
- [x] 코드 수정 전 백업 → `_backup/before-step5/` (HTML 네 개, `app.js`, `style.css`, `README.md`)
- [x] (2번에서 함) HTML 네 파일에 supabase-js → `app.js` 순서로 불러오기, `app.js` 맨 위 두 상수 (빌드가 없으므로 `.env`는 쓰지 않는다)
  ```js
  const SUPABASE_URL = "https://wwnwhrrwmpvizzvqnjbu.supabase.co";
  const SUPABASE_KEY = "sb_publishable_ScSlITFonmbtppkqyMBxrg_rxi1Re77";   // 공개 키만. 비밀 키는 넣지 않는다
  ```
- [x] 저장 함수 10개를 Supabase 호출로 바꾸고, 부르는 곳마다 `await` 붙이기 (`login.html`, `dashboard.html`, `board.html`)

| 지금 함수 | 바뀐 뒤 |
|---|---|
| `signUp` / `signIn` / `signOut` | Supabase Auth |
| `currentUser()` | 로그인 세션 읽기 (async) |
| `listMyBoards` / `createBoard` / `getBoard` | `boards` 테이블 |
| `listCards` / `addCard` / `deleteCard` | `cards` 테이블 (사진은 `card-images`에 올리고 경로만 저장) |

- [x] 사진: data URL 대신 JPEG 파일(Blob)로 `card-images`에 올리고 카드에는 경로(`image_path`)만 저장, 보일 때는 공개 주소로
- [x] 탭 사이 동기화(`storage` 이벤트) → Supabase 실시간 구독으로 바꾸기 (연결되면 "실시간" 초록 점, 끊겼다 다시 붙으면 그 사이 변경을 다시 맞춤)
- [x] 오류는 한국어 문구로 (이미 가입된 이메일, 비밀번호 틀림, 권한 없음, 인터넷 연결 등)
- [x] 불러오는 동안 자리 표시(스켈레톤), 없는 보드 주소면 "링크가 맞는지 확인해 주세요" 
- [x] "이 브라우저에만 저장됩니다" 안내 띠와 문구 정리, README 갱신 (연결 방법, 누가 무엇을 할 수 있나 표)
- [x] 문법 검사: `app.js`와 HTML 세 페이지의 스크립트 모두 통과
- [x] 비밀 키 검사: 코드에 `sb_secret_`·`service_role` 키 없음 (주석의 경고 문구만 있음)
- [x] 실제 API 확인 (Aside): 공개 키로 `boards`·`cards` 읽기 200, 손님이 보드 만들기 시도 → 401 거부
- [ ] **[사용자]** 커밋·push (3-4 확인 뒤에 해도 됨)

### 3-4 내 컴퓨터에서 가입하고 써 보기

- [x] **[사용자]** 로컬 서버 켜기 (터미널, 창은 닫지 않고 둔다) → `Serving HTTP on :: port 5500` 확인, 다른 프로그램과 겹치지 않음
  ```bash
  cd /Volumes/MAC/Project/moa-board-web
  python3 -m http.server 5500
  ```
  - 로컬 주소: **http://localhost:5500** (수업은 8000을 쓰지만 이 프로젝트는 5500)
- [x] 손님 상태 확인 (Claude, Aside · `http://localhost:5500`)
  - supabase-js 정상 로드 (무결성 해시 통과), 콘솔 오류 없음, 옛 "이 브라우저에만 저장" 안내 띠 없음
  - 로그인 안 하고 대시보드 열기 → 로그인 화면으로 보내짐 ✅
  - 없는 보드 주소 → "보드를 찾을 수 없습니다", 카드 붙이기 버튼 숨김 ✅
  - 손님이 보드 만들기 → 앱에서 "로그인이 필요합니다", API로 직접 시도해도 거부(42501) ✅
  - 손님이 카드 지우기 → 거부(42501) ✅
- [x] 로그인 화면을 Aside에 열어 두기 (Claude) → `http://localhost:5500/login.html`의 **회원가입** 탭
- [x] **[사용자]** 테스트 계정으로 가입 (비밀번호는 Claude가 대신 넣지 않는다) → sncom1001@naver.com 가입, 바로 로그인되어 "내 보드" 화면으로 이동 (16:12)
  - 확인 메일은 오지 않는 게 정상: 3-3에서 이메일 인증(Confirm email)을 껐기 때문. Supabase에도 메일 보낸 기록 없이 "바로 인증됨"으로 저장됨
- [x] **[사용자]** 요청: 가입할 때 이메일 인증을 **다시 켜 보기**
  - [x] Supabase 문서 확인: 무료 기본 메일은 **조직 팀원 이메일로만** 보내고(그 외 주소는 `email_address_not_authorized`), 시간당 보낼 수 있는 수가 적다. 돌아올 주소를 안 주면 Site URL(`localhost:3000`)로 가서 안 열린다
  - [x] 팀원 확인 (Aside): **sncom1941@gmail.com 한 명뿐** → 인증 메일은 이 주소로만 받을 수 있다
  - [x] 코드 수정 (`app.js`, `login.html`)
    - 가입할 때 `emailRedirectTo` = 지금 주소의 `dashboard.html` (`http://localhost:5500/dashboard.html`, 허용 주소에 들어 있음)
    - 인증이 켜져 있으면 빨간 오류 대신 초록 안내 "…으로 가입 확인 메일을 보냈습니다"
    - 이미 가입된 이메일, 팀원이 아닌 이메일, 메일 한도 초과, 인증 전 로그인 → 각각 한국어 안내
    - 문법 검사 통과
  - [x] Aside에서 이메일 인증(Confirm email) **켬** → 새로고침 뒤에도 켜짐 확인
  - [x] 지금 로그인돼 있던 테스트 계정(sncom1001@naver.com)은 로그아웃, 회원가입 탭을 열어 둠 (이 계정은 이미 인증된 상태라 그대로 로그인 가능)
  - [x] **[사용자]** sncom1941@gmail.com 으로 가입 → 인증 메일 발송 확인(Supabase 기록: 16:17 발송). 사용자가 "잘되네"로 확인
  - [ ] **[사용자]** 결정: 수업·실사용 때 인증을 켜 둘지 (켜 두면 팀원이 아닌 사람은 가입 불가 → 다른 사람이 쓰려면 직접 SMTP(메일 발송 서비스) 연결이 필요)
- [x] 시험 준비: 로그인할 수 있는 계정 확인 → sncom1001@naver.com(인증됨) · sncom1941@gmail.com(인증 메일 링크 아직 안 누름). Aside 모아보드 탭은 로그아웃 상태 → 로그인 탭 열어 둠
- [x] **[사용자]** 로그인 → sncom1941@gmail.com 의 인증 메일 링크를 눌러 **인증 + 자동 로그인** (16:32) — 이메일 인증 흐름도 끝까지 확인됨
- [x] **2. 보드·카드·사진 시험** (Claude, Aside · 주인 창 `localhost:5500` / 손님 창 `127.0.0.1:5500` = 저장소가 따로라 로그인 안 된 손님)

| 시험 | 결과 |
|---|---|
| 주인: 보드 만들기 ("3-4 시험 보드") | ✅ 만들어짐, 목록에 "카드 0장 · 방금 만듦" |
| 주인 창 | ✅ "내 보드" 표시, 실시간 연결(초록 점) |
| 손님 창 | ✅ 로그인 안 됨, 보드 보임, 실시간 연결, 지우기 버튼 0개 |
| 손님: 글 카드 붙이기 (양식으로) | ✅ "카드를 붙였습니다" |
| 실시간: 손님이 붙인 카드 → 주인 창 | ✅ **새로고침 없이** 나타남 |
| 손님: 사진 카드 (1600×1200 PNG 1.6MB) | ✅ 800×600 JPEG **9KB**로 줄여서 올라감, 양쪽 창에 사진 보임 |
| 카드 색 (민트) | ✅ 민트로 저장·표시 (첫 카드가 흰색이 된 건 숨은 라디오 버튼을 잘못 누른 시험 쪽 문제, 앱은 정상) |
| 주인: 카드 지우기 | ✅ "카드를 지웠습니다" |
| 실시간: 지운 카드 → 손님 창 | ✅ **새로고침 없이** 사라짐 |
| 손님: 카드 지우기 직접 시도 | ✅ 막힘 "이 작업을 할 권한이 없습니다" |
| 콘솔 오류 (두 창) | ✅ 없음 |

- 참고: 이름 칸은 마지막에 쓴 이름을 기억해서 미리 채워 둔다 (시험 중 "손님손님"이 된 이유)
- [ ] 알게 된 점: 카드를 지워도 **사진 파일은 저장소에 남는다** (지금 1개). 사진 지우기 규칙을 추가할지 → 6-1 공개 전 점검에서 결정
- [ ] **[사용자]** 시험 데이터(보드 "3-4 시험 보드", 카드 2장, 사진 1개) 지울지 결정
- [x] **[사용자]** 커밋·push → 커밋 `c1c1c82` "Supabase 연결: 로그인·보드·카드·사진·실시간 (3장)", GitHub와 같음 확인

---

## 4장 배포와 도메인

### 4-1 Cloudflare 배포

> 수업 방식: wrangler로 직접 올리지 않고, **GitHub 저장소를 Cloudflare Workers에 연결**해서 push할 때마다 자동 배포한다. 빌드 없이 HTML·CSS·JS 그대로 올린다.

- [x] 사이트 파일 여섯 개(HTML 네 개, `app.js`, `style.css`)를 **`public/`** 폴더로 옮기기 (`.git`, 체크리스트, SQL은 올라가지 않게)
- [x] `cf` 문서 확인: `cf deploy ./public` = 빌드 없이 그 폴더만 올리는 방식, 설정은 `cloudflare.config.ts`의 `worker` (`name`, `compatibilityDate`, `domains`, `previewUrls`), `package.json`에 `"type": "module"`
- [x] `cloudflare.config.ts` 만들기 → 이름 `moa-board`, `previewUrls: false`, 도메인은 4-2에서 `domains: ["moaboard.dpdns.org"]` 추가
- [x] `package.json` + `package-lock.json` 만들기 → `cf` **1.1.0 고정** (수업과 같음. 최신 1.2.0은 나온 지 하루라 보류)
  - `npm run dev` = 로컬 서버(`public/`을 5500으로), `npm run deploy` = `cf deploy ./public`
- [x] `.gitignore`에 `.cloudflare/`(cf 빌드 결과) 추가, README를 `public/` 구조로 고침
- [x] 올리는 척 시험 (`npx cf deploy ./public --dry-run`) → `public/`에서 **파일 6개** 읽음, 통과
- [ ] **[사용자]** 로컬 서버 다시 켜기 — 파일이 `public/`으로 옮겨져서 예전 명령으로는 사이트가 안 보인다 (`Ctrl + C` 후 `python3 -m http.server 5500 --directory public`)
- [x] **[사용자]** 커밋·push → 커밋 `313566e` "Cloudflare 배포 준비: public/ 폴더, cf 설정 (4-1)", GitHub와 같음 확인
- [x] Cloudflare(Aside): Workers 및 Pages → 애플리케이션 생성 → Git 리포지토리에서 → GitHub 연결 → "Select a repository" 화면 열어 둠 (지금 Worker 0개, workers.dev 하위 주소 `sncom1001.workers.dev`)
- [x] 저장소를 비공개로 바꿔야 하는지 확인 → **필요 없음**, 공개 포크 그대로 진행
  - Cloudflare GitHub 연결은 공개·비공개 저장소 모두 된다. 접근 범위는 GitHub 앱 설치 때 "Only select repositories"로 이 저장소 하나만 고르면 된다.
  - 저장소에 올라가는 Supabase 주소와 publishable key는 원래 공개돼도 되는 값이다. 비밀 키는 처음부터 넣지 않는다.
  - 공개 저장소의 포크는 비공개로 바꿀 수 없어서, 비공개로 하려면 새 저장소를 만들고 Cloudflare도 그 저장소에 연결해야 해서 일만 늘어난다.
- [x] **[사용자]** **Connect GitHub account** → "Cloudflare Workers and Pages" 앱 설치·허락 (M32k, `moa-board-web`)
- [x] Cloudflare Workers에 저장소 연결 설정 (Claude, Aside) — **[사용자]** 요청으로 앱 만들기 진행
  - 저장소: `M32k/moa-board-web` (Cloudflare가 미리 고른 값 그대로)
  - 프로젝트 이름: `moa-board-web` → **`moa-board`** 로 바꿈 (`cloudflare.config.ts`의 이름과 같게)
  - 빌드 명령: `npx cf build` → **없음** (빌드할 게 없다)
  - 배포 명령: `npx cf deploy --prebuilt` → **`npx cf deploy ./public`**
  - 미리보기 빌드: 켜짐 → **끔** (`previewUrls: false`와 같게)
  - Cloudflare Access 보호: 꺼짐 그대로 · 경로 `/` · 브랜치 `main`
  - 빌드 토큰: Cloudflare가 **자동으로 만듦** ("moa-board build token", Cloudflare 안에서만 쓰임)
- [x] **첫 배포 성공** (빌드 #b4fa4098, 약 20초): `npm clean-install` → `npx cf deploy ./public` → 파일 6개 올림
  - 배포 주소: **https://moa-board.sncom1001.workers.dev**
  - 참고 경고: `workersDev`를 설정 파일에 안 적어서 workers.dev 주소가 기본으로 켜짐 → 4-2에서 도메인 붙인 뒤 끌지 결정
- [x] 첫 배포 확인 (Aside)
  - 첫 화면 ✅, supabase-js·디자인(글꼴) 정상 로드 ✅, 콘솔 오류 없음 ✅
  - 3-4 시험 보드 열림 (카드 2장, 실시간 연결, 손님 상태) ✅ → 배포된 사이트도 같은 Supabase를 쓴다
  - 로그인 안 하고 대시보드 → 로그인 화면으로 ✅
  - 참고: Cloudflare가 주소의 `.html`을 떼고 보여 준다 (`/login.html` → `/login`). 둘 다 열린다
- [ ] 알게 된 점: 이 주소에서 **가입 확인 메일**이 돌아올 곳(`…workers.dev/dashboard.html`)은 아직 Supabase 허용 주소에 없음 → 5-1에서 실제 주소 등록할 때 같이 넣는다 (로그인·카드 붙이기는 지금도 됨)

### 4-2 도메인 연결

- [x] **[사용자]** 무료 도메인을 DigitalPlat(`dashboard.digitalplat.org`)에서 만들기로 함 → Claude가 Aside로 진행
  - 계정: byunggukl ye, 무료 슬롯 1개, 지금 등록된 도메인 0개
  - 끝자리: `.dpdns.org` `.xx.kg` `.qzz.io` `.qd.je` (`.us.kg`는 유료 플랜 전용으로 막힘)
  - [x] **[사용자]** 약관(TOS·개인정보처리방침·AUP) 동의 체크를 Claude가 대신 하도록 허락
  - [x] 이름 확인 결과
    - `moa-board.qzz.io` ✗ 이미 있음 · `moa-board.dpdns.org` ✗ · `moa-board-m32k.qzz.io` ✗ — 하이픈(-) 들어간 이름은 모두 "사용 불가"로 나옴
    - `moaboard.qzz.io` △ 비어 있지만 **유료 슬롯 필요** (`.qzz.io`는 무료 슬롯으로 안 됨)
    - `moaboard.dpdns.org` ✅ **무료로 등록 가능**
  - [x] 확인 중 등록 창이 두 번 떴지만 **Register를 누르지 않고 취소**, 도메인 목록 0개 그대로 확인
  - [x] **[사용자]** 이름 다시 고르기 → **`moaboard.dpdns.org`** 로 결정
  - [x] 등록 시도: 이름 `moaboard.dpdns.org` · DNS **Configure later** · **무료 슬롯** 고르고 Register → 계정 인증 화면으로 넘어가며 **등록 안 됨** (도메인 0개 그대로)
  - [x] 계정 인증(무료 슬롯 쓰려면 필요) — **[사용자]** 요청으로 Claude가 진행
    - `kyc` → **GitHub로 확인** → DigitalPlat이 "신원 확인" 요구 → **확인 · Google** (이 계정은 Google 로그인) → **[사용자]** Google 창에서 본인 확인 마침 (보안 기록: 신원 확인 성공 2회)
    - 다시 **GitHub로 확인** → 연결된 계정에 **GitHub @M32k** ("GitHub account bound")
  - [x] **`moaboard.dpdns.org` 등록 완료** — DNS **나중에 구성** · **무료 슬롯** · 마지막 확인 창("1개의 무료 도메인 슬롯을 사용하여 등록하시겠습니까?")에서 등록
    - 상태 **활동적**, 등록일 2026-12-19, 만료일 **2027-12-19** (만료 120일 전부터 무료 갱신 가능)
    - DNS: 아직 구성 안 함 → 4-1 Cloudflare 배포 뒤 Cloudflare에 이 도메인을 추가하고, Cloudflare가 주는 네임서버 두 개를 DigitalPlat의 **외부 네임서버**에 넣는다 (수업 4-2)
  - [x] "내 도메인" 목록에 `moaboard.dpdns.org` 보임
  - [ ] **[사용자]** 만료 전(2027년 8월쯤) 갱신 챙기기
- [x] Cloudflare에 도메인 추가 (`moaboard.dpdns.org`)
  - 요금제 **무료(US$0)** 선택 (Pro 같은 유료는 누르지 않음)
  - DNS 레코드 0개 → "나중에 레코드 추가" 확인 (Worker에 도메인을 붙이면 Cloudflare가 레코드를 알아서 만든다)
  - Cloudflare가 준 네임서버: `may.ns.cloudflare.com`, `merlin.ns.cloudflare.com`
- [x] DigitalPlat → `moaboard.dpdns.org` → DNS → **네임서버** 탭에 위 두 개 입력 → "네임서버 업데이트" → "업데이트 성공" 확인
  - "디지털플랫폼 DNS 사용" 버튼은 누르지 않음 (누르면 DNS가 다시 DigitalPlat으로 감)
- [x] Cloudflare에서 "내 이름 서버를 업데이트함" 눌러 확인 시작
- [x] Cloudflare 영역 상태 **활성** 확인 (16:54, "이제 도메인이 Cloudflare로 보호됩니다")
- [x] Worker에 도메인 연결 설정 — `cloudflare.config.ts`에 `domains: ["moaboard.dpdns.org"]`, `workersDev: true`(옛 주소도 유지, 경고 없앰) 추가, dry-run에서 설정 검사 통과
- [x] **[사용자]** 커밋·push → 커밋 `c1d1ed6` "내 도메인 moaboard.dpdns.org 연결 (4-2)", GitHub와 같음 확인
  - Workers Builds 자동 배포 성공: 버전 `c7693b1a`, 빌드 20초, 트래픽 100%
  - Worker → 도메인 탭: 사용자 지정 도메인 `moaboard.dpdns.org` (프로덕션) 붙음, workers.dev 주소도 켜져 있음
- [x] 새 주소로 열리는지 Aside로 확인 → **https://moaboard.dpdns.org** (첫 시도는 인증서 준비 중이라 안 열림, 잠시 뒤 정상)
  - 첫 화면 정상, 콘솔 오류 없음
  - 시험 보드 열기 → 카드 2장, "실시간" 표시 → Supabase 연결 정상
- [x] (5-1에서 함) Supabase에 새 주소 등록

---

## 5장 기능 더하기

### 5-1 실제 주소를 Supabase에 등록

- [x] Authentication → URL Configuration에 배포 주소 등록 (Aside로 진행)

  | 항목 | 바꾸기 전 | 바꾼 뒤 |
  |---|---|---|
  | Site URL | `http://localhost:3000` | `https://moaboard.dpdns.org` |
  | Redirect URLs | `localhost:8000/**`, `localhost:5500/**` (2개) | 그대로 두고 `https://moaboard.dpdns.org/**`, `https://moa-board.sncom1001.workers.dev/**` 추가 (4개) |

  - 개발용 localhost 주소는 강의대로 남겨 둠
- [x] 새로고침 뒤에도 두 설정 그대로 있는지 확인

### 5-2 실시간과 사진

> 브라우저 메모: 지금까지 "Aside"라고 적은 확인은 실제로는 **웨일**에서 했다 (Claude 확장 "Browser 1" = 웨일, 17:19 확인). 사용자 결정으로 계속 웨일 사용.

- [x] **[사용자]** 실제 주소 `https://moaboard.dpdns.org`에 로그인 (sncom1001@naver.com)
- [x] 주인이 시험 보드 만들기 → "5-2 실제 주소 시험" (id `3bc595ce-e980-4ca6-9076-64f0e8bbdf20`)
- [x] 손님 화면 = 같은 보드를 `moa-board.sncom1001.workers.dev` 주소로 열기 (주소가 달라 로그인 정보가 따로 → 로그인 안 된 손님, 저장된 로그인 0개 확인)
- [x] 배포 주소에서 실시간 반영 시험 (두 창)

  | 시험 | 결과 |
  |---|---|
  | 손님이 글 카드(민트) 붙이기 → 주인 화면 | ✅ 새로고침 없이 나타남 |
  | 손님이 사진 카드(하늘) 붙이기 → 주인 화면 | ✅ 새로고침 없이 나타남, 사진 보임 |
  | 사진 줄이기 | ✅ 1600×1200 PNG → JPEG 8,076바이트로 저장 |
  | 지우기 버튼 | ✅ 주인 화면에만 있음, 손님 화면에는 없음 |
  | 주인이 글 카드 지우기 → 손님 화면 | ✅ 확인 창("이 카드를 지울까요?") 뒤 손님 화면에서 바로 사라짐 |
  | 손님이 직접 지우기 시도(코드로) | ✅ 막힘 "이 작업을 할 권한이 없습니다" |
  | 콘솔 빨간 오류 | ✅ 두 화면 모두 0개 |

- [x] 사진 카드 붙이기 → 양쪽에서 보이는지
- [ ] **[사용자]** (선택) 휴대폰으로 배포 주소 열어 카드 붙이기 — 강의처럼 이번엔 뺌
- 남은 시험 데이터: 보드 "5-2 실제 주소 시험", 사진 카드 1장 (6장 전에 지울지 결정)

### 5-3 자동 배포

- [x] 작은 수정 → **[사용자]** push → Cloudflare가 자동으로 다시 배포하는지 확인 (4-2의 push로 확인)
  - 설정 한 줄 추가: `cloudflare.config.ts`에 `workersDev: true` (+ `domains`)
  - **[사용자]** push `c1d1ed6` → Workers Builds 빌드 #2ea41b54 자동 시작 → 20초 만에 성공 (초기화 6초 · 복제 0.8초 · 설치 7초 · 배포 6초)
- [x] 빌드 설정 확인: 브랜치 `main` · 빌드 명령 없음 · 배포 명령 `npx cf deploy ./public` · 루트 `/` · 미리보기 주소 끔(`previewUrls: false`)
- [x] 빌드 로그에 경고 없음 — 4-1 첫 빌드에 있던 "`workersDev` 기본값으로 켜짐" 경고가 사라짐
- 기억할 점 (강의)
  - DB 규칙(Supabase 테이블·RLS)은 push로 바뀌지 않는다 → Supabase에 따로 적용
  - 바뀐 내용이 안 보이면 강력 새로고침 (Mac `Cmd`+`Shift`+`R`)

---

## 6장 공개 준비와 점검

### 6-1 공개 전 점검

점검 결과 (Claude, 웨일 + Supabase SQL)

| 점검 | 결과 |
|---|---|
| 비밀 키 | ✅ 현재 파일·git 전체 기록 모두 검사 → 사이트 파일에 든 키는 공개 키(`sb_publishable_…`) 하나뿐. `sb_secret_`·JWT 키·AWS 키 없음 (걸린 건 경고 주석·문서 글자와 `grant … to service_role` SQL뿐) |
| 비밀 파일 | ✅ `.env`·`.dev.vars` 등 git에 없음 |
| 권한 규칙(RLS) | ✅ boards·cards 둘 다 켜짐. 정책 7개 (보드 읽기 모두 / 만들기·지우기 주인 · 카드 읽기·붙이기 모두 / 지우기 보드 주인 · 사진 올리기 모두). 수정(UPDATE) 규칙 없음 → 붙은 카드는 아무도 못 고침 |
| 로그인 안 한 사람의 삭제 | ✅ 거부 (3-4, 5-2에서 확인: "이 작업을 할 권한이 없습니다") |
| 카드 글 넣는 방식 | ✅ 이름·내용·제목·설명은 `textContent`. `innerHTML`은 고정 아이콘 2개(지우기·닫기)에만 씀 |
| Supabase 경고 | 보안 1개 (유출된 비밀번호 막기 꺼짐), 성능 0개 |
| 비밀번호·CAPTCHA 설정 | 최소 6자, 문자 종류 조건 없음, CAPTCHA 꺼짐, 유출 비밀번호 막기는 **Pro 요금제 전용**(무료에서 못 켬) |
| 이메일 확인 | 켜짐 — 기본 메일은 팀원(sncom1941@gmail.com)에게만 감 → 다른 사람은 가입 확인 메일을 못 받음 |
| 사진 경로 | ⚠️ 우리는 URL이 아니라 "경로"를 저장해서 바깥 사이트 주소는 못 넣음. 하지만 API를 직접 부르면 아무 경로나 넣을 수 있고, `../`로 버킷 밖 Supabase 주소를 가리킬 수 있음 |
| 사진 올리기 규칙 | ⚠️ 손님이 `card-images` 안에 아무 이름으로나 올릴 수 있음 (JPEG·1MB 제한은 있음) |
| 남는 사진 파일 | 1개 (3-4에서 지운 카드의 사진) |

- [x] Supabase 보안·성능 점검 다시 실행
- [x] 비밀 키가 코드·저장소에 없는지 확인
- [x] 로그인 안 한 사람의 삭제 시도 → 거부되는지 확인
- [x] **[사용자]** 정할 것 고르기 → **"추천대로 해 줘"**

| # | 정할 것 | 결정 | 적용·시험 결과 |
|---|---|---|---|
| 1 | 사진 경로 제한 | **적용** | DB 규칙 `cards_image_path_format` + 사진 올리기 규칙 강화 (Supabase 마이그레이션 `moa_board_image_path_rules`, `schema.sql`에도 기록). 손님 시험: 바깥 주소·`../` 경로·다른 보드 경로 → 거절, 저장소에 아무 이름·없는 보드 폴더로 올리기 → 거절, **정상 사진 카드는 붙음** |
| 2 | 스팸 대책 | 그대로 | 링크는 수업·지인에게만. **널리 공개하기 전에 다시 정하기** |
| 3 | 유출된 비밀번호 막기 | 그대로 | Pro 요금제 전용. 보안 경고 1개 알고 넘어감, 공개 서비스로 키울 때 비밀번호 조건(8자·문자 종류) 다시 보기 |
| 4 | 개인정보 안내 문구 | **적용** | 회원가입 탭에만 "이메일은 로그인에만 쓰며, 다른 사람에게 보이지 않습니다." (`login.html`, `style.css`). 처음부터 이름을 `signup-note`로 (차단 기능이 `privacy` 이름을 숨기는 문제 피함) |
| 5 | 가입 이메일 확인 (우리만) | **끄기** | Supabase → Sign In / Providers → Confirm email 끔, 새로고침 뒤 유지 확인 → 이제 누구나 가입하면 바로 로그인 |

- [x] **[사용자]** 커밋·push → `0930745` "공개 전 점검: 사진 경로 제한, 가입 화면 안내 문구 (6-1)" → 자동 배포 성공
- [x] 배포 주소에서 회원가입 탭 문구 확인 → 로그인 탭에선 숨김, 회원가입 탭에서만 보임, 콘솔 오류 없음
- 결정 없이 알아 둘 것
  - 무료 Supabase는 약 1주일 아무도 안 쓰면 일시정지 → 대시보드에서 다시 켜기
  - 카드를 지워도 사진 파일은 남음 (지금 1개) → 보류한 S3 방식 작업 때 같이 고치기
  - 주인은 보드를 지울 권한이 있지만 화면에 보드 지우기 버튼은 없음

### 6-2 Clarity 방문자 분석

- [x] Clarity에서 새 프로젝트 만들기 → 이름 `moa-board`, 주소 `https://moaboard.dpdns.org`, 업계 "경력 및 교육", 프로젝트 ID `zvf9kt932d`
- [x] 추적 코드를 HTML 네 파일의 `<head>`에 넣기 — **실제 주소(`moaboard.dpdns.org`)에서만** 기록, 로컬·workers.dev에서는 기록 안 함
- [x] 카드 내용이 녹화에 보일 수 있음 → 마스킹 **엄격(Strict, 모든 텍스트 가림)** 으로 바꿈 (기본은 균형)
- [x] 방문 분석 안내 문구 (Clarity 약관이 요구) → 첫 화면 아래 + 카드 붙이기 창 두 곳: "방문 분석을 위해 Microsoft Clarity(쿠키 사용)와 Cloudflare 방문 통계를 씁니다." (이름은 차단 기능에 안 숨게 `visit-note`)
  - Cloudflare 방문 통계(Web Analytics)가 이 도메인에 **자동으로 붙어 있는 것** 확인 → 강의 6-4 리허설처럼 문구에 같이 적음
- [ ] **[사용자]** 커밋·push → 자동 배포
- [ ] Clarity에 기록이 들어오는지 확인 (몇 분~최대 2시간)
  - 웨일이 Clarity를 막으면 → **[사용자]** 차단 기능 없는 브라우저(크롬·휴대폰)로 한 번 열기

### 6-3 서치콘솔 등록

- [x] 계정: 이미 로그인된 sncom1941@gmail.com
- [x] 속성 추가 (URL 접두어 방식) → `https://moaboard.dpdns.org/`
- [x] 소유 확인 태그(`google-site-verification`)를 `index.html`의 `<head>`에 넣기 (지우면 확인이 풀리니 계속 둔다)
- [ ] **[사용자]** push (6-2와 같이) → 서치콘솔에서 "확인"
- [ ] 첫 화면 색인 요청
- [ ] (선택) `robots.txt`, `sitemap.xml` — 보드 페이지는 검색에 안 나오게

### 6-4 결과 점검

- [ ] 처음 목표(링크 하나로 같이 쓰기)를 두 기기로 다시 확인

### 6-5 DB 들여다보기

- [ ] Supabase에서 `boards`, `cards`에 쌓인 데이터를 플러그인(MCP)으로 조회

---

## 운영하면서 챙길 것

- Supabase 무료 프로젝트는 일주일 동안 활동이 적으면 일시 정지됨 → 경고 메일이 오면 대시보드에서 **Resume project**
- 무료 한도: DB 500MB, 파일 1GB → 사진은 꼭 줄여서 올리기
- 가입 없이 카드를 붙일 수 있으므로 스팸이 생기면 "카드 받기 잠금" 기능 추가
- RLS(보안 규칙)는 절대 끄지 않기

---

## 작업 기록

| 날짜 | 절 | 한 일 |
|---|---|---|
| 2026-12-19 | 6-2·6-3 | Clarity 프로젝트(`zvf9kt932d`)·마스킹 엄격, 서치콘솔 URL 접두어 속성 추가, 코드에 추적 코드·확인 태그·안내 문구 넣음 (push 대기) |
| 2026-12-19 | 6-1 | push `0930745` 자동 배포 성공, 가입 화면 안내 문구 확인 |
| 2026-12-19 | 6-1 | 추천대로 적용: 사진 경로 제한(DB·저장소, 거절 5건·정상 1건 시험), 가입 화면 안내 문구, 이메일 확인 끔 |
| 2026-12-19 | 6-1 | 공개 전 점검: 비밀 키 없음, RLS 켜짐, textContent 사용, 보안 경고 1(유출 비밀번호·Pro 전용), 사진 경로 제한 필요 |
| 2026-12-19 | 5-3 | push `c1d1ed6` → 자동 빌드 #2ea41b54 성공(20초), 빌드 로그 경고 없음(workersDev 경고 사라짐) |
| 2026-12-19 | 5-2 | 실제 주소에서 주인(dpdns.org)·손님(workers.dev) 두 화면 시험: 글·사진 카드 실시간, 주인만 지우기, 손님 직접 지우기 막힘, 오류 0 |
| 2026-12-19 | 5-1 | Supabase Site URL → `https://moaboard.dpdns.org`, Redirect URLs에 새 도메인·workers.dev 추가(총 4개), 새로고침 뒤 유지 확인 |
| 2026-12-19 | 4-2 | push `c1d1ed6` → 자동 배포 `c7693b1a`, **https://moaboard.dpdns.org 열림** (첫 화면·시험 보드·실시간 정상) |
| 2026-12-19 | 4-2 | Cloudflare 활성 확인, `cloudflare.config.ts`에 도메인·workersDev 추가 |
| 2026-12-19 | 4-2 | Cloudflare에 `moaboard.dpdns.org` 추가(무료), DigitalPlat 네임서버를 `may`·`merlin.ns.cloudflare.com`으로 교체, 활성 대기 |
| 2026-12-19 | 4-1 | Cloudflare에 GitHub 연결, Worker `moa-board` 만들기, 첫 배포 성공 → https://moa-board.sncom1001.workers.dev |
| 2026-12-19 | 4-1 | 사이트 파일을 `public/`으로, `cloudflare.config.ts`·`package.json`(cf 1.1.0) 추가, dry-run 통과 |
| 2026-12-19 | 3-4 | 보드·카드·사진·실시간·지우기 권한 시험 모두 통과, 이메일 인증 가입 흐름 확인 |
| 2026-12-19 | 4-2 | DigitalPlat 계정 인증(Google 신원 확인 → GitHub @M32k 연결), **`moaboard.dpdns.org` 무료 등록 완료** (만료 2027-12-19, DNS는 나중에) |
| 2026-12-19 | 4-2 | DigitalPlat 무료 도메인: 약관 동의, 이름 확인(`moaboard.dpdns.org`만 무료 가능), 등록 전 계정 인증(KYC) 필요 확인, 등록은 아직 |
| 2026-12-19 | 3-4 | 이메일 인증 다시 켬, 가입 코드에 돌아올 주소·안내 문구 추가, 팀원(sncom1941@gmail.com)만 메일 받을 수 있음 확인 |
| 2026-12-19 | 3-4 | 테스트 계정 가입 완료(확인 메일 없이 바로 로그인 — 이메일 인증 꺼 둔 결과) |
| 2026-12-19 | 3-4 | 로컬 서버(5500) 확인, 손님 상태 확인 5개 통과, 회원가입 화면 열어 둠 |
| 2026-12-19 | 3-4 준비 | 로컬 포트를 5500으로, Supabase 허용 주소에 `http://localhost:5500/**` 추가 |
| 2026-12-19 | 3-3 | 2·3번: 백업, supabase-js 2.120.0 고정, `app.js` Supabase 연결, 세 페이지 수정, 문법·비밀 키 검사 통과, 실제 API 확인 |
| 2026-12-19 | 3-3 | 1번 로그인 설정: Redirect URLs에 `http://localhost:8000/**` 추가, Site URL 그대로, 이메일 인증 꺼짐 확인 |
| 2026-12-19 | 3-2 | 기존 프로젝트 일시 정지, 서울에 `moa-board` 새로 만듦(0원), 스키마 다시 적용, 넓은 기본 권한 거두기, 8개 테스트 통과, 이메일 확인 끔 / GitHub 비공개 전환은 필요 없다고 확인 |
| 2026-12-19 | 정리 | 체크리스트를 수업 목차(1-1~6-5)에 맞춰 다시 쓰고 이름을 `DEPLOY_CHECKLIST.md`로 바꿈, `supabase/schema.sql` 저장, 키 이름 `SUPABASE_KEY`, 배포 방식을 `cf` + GitHub 연결 + `public/`로 수정 |
| 2026-12-19 | 3-3 | 이메일 확인 끄기 |
| 2026-12-19 | 3-2 | 마이그레이션 `moa_board_init` 적용, 보안 점검 0건, 역할별 동작 테스트 통과 |
| 2026-12-19 | 3-2 | 프로젝트 A안 확정, 주소·publishable key·Auth 설정 확인 |
| 2026-12-19 | 3-2 | Supabase 플러그인 설치·로그인, MCP 연결 확인 |
| 2026-12-19 | 1-2 | `.gitignore` 추가, 체크리스트를 수업 방식으로 다시 씀, 커밋 `8113151` push 확인 |
| 2026-12-19 | 1-1 | 저장소 받기, 포크·연결 확인, 도구 설치 확인, 5개 사이트 로그인 확인 |
