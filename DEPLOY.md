# 모아보드 배포 체크리스트 (수업 방식)

> 목표: 링크 하나로 여러 사람이 **같은 보드**에 카드를 붙이고, 붙인 카드가 모두의 화면에 바로 나타나게 한다.
> 저장소: `M32k/moa-board-web` (원본 `wis-graph/moa-board-local`의 포크) · 로컬 폴더: `/Volumes/MAC/Project/moa-board-web`
> 수업 도구: **GitHub(gh)** · **Cloudflare(wrangler)** · **Supabase** · **Microsoft Clarity** · **Google Search Console** · 브라우저는 **Aside**

**표시 방법**
- `[x]` 끝난 일 · `[ ]` 남은 일
- **[사용자]** = 내가 직접 해야 하는 일 (비밀번호 입력, 권한 허용, 내 터미널에서 실행 등)
- 표시가 없는 일 = Claude가 하는 일

---

## 왜 이 순서인가 — 한 장 요약

지금 모아보드는 계정·보드·카드를 **각자의 브라우저(localStorage)** 에만 저장한다. 그래서 파일만 올리면 링크는 열리지만, 내가 붙인 카드를 다른 사람은 못 본다.

| 단계 | 하는 일 | 쓰는 도구 | 끝나면 |
|---|---|---|---|
| 0 | 도구·계정 준비 | Node, gh, wrangler, 5개 사이트 | 수업 준비 끝 |
| 1 | 저장소 정리 | git, gh | 깨끗한 저장소 |
| 2 | 화면 배포 | Cloudflare + wrangler | **링크가 생김** (데이터는 아직 각자 저장) |
| 3 | 공용 저장소 만들기 | Supabase | 계정·DB·사진 저장소 준비 |
| 4 | 테이블·보안 규칙 | Supabase SQL | 누가 무엇을 할 수 있는지 정함 |
| 5 | 코드 바꾸기 | `app.js`, HTML 3개 | localStorage → Supabase |
| 6 | 다시 배포·같이 써 보기 | wrangler, 두 기기 | **진짜 같이 쓰기** |
| 7 | 방문 분석 붙이기 | Clarity | 사람들이 어떻게 쓰는지 봄 |
| 8 | 검색 등록 | Search Console | 구글 검색에 나오게 |
| 9 | 운영 | Supabase·Cloudflare 대시보드 | 오래 켜 두기 |

---

## 0단계 — 도구·계정 준비

- [x] 저장소를 로컬 폴더 `moa-board-web`으로 받기
- [x] 폴더가 내 포크(`M32k/moa-board-web`)와 연결된 것 확인 (`origin`)
- [x] 저장소가 **공개**인지 확인 → 공개
- [x] Node.js 설치 확인 → v24.14.1(`/usr/local`), v22.23.4·v22.22.2(nvm)
- [x] GitHub CLI 설치 확인 → `gh` 2.95.0
- [x] wrangler 확인 → 전역 설치 없음, `npx wrangler`로 4.176.0 실행됨
- [x] Aside에서 5개 사이트 로그인 확인
  - GitHub `m32k` · Cloudflare sncom1001@naver.com · Supabase sncom1941@gmail.com · Clarity byunggukl ye · Search Console sncom1941@gmail.com
- [ ] **[사용자]** 터미널에서 GitHub CLI 로그인 확인
  ```bash
  gh auth status
  ```
  - `Logged in to github.com account M32k`가 보이면 끝.
  - 안 보이면 `gh auth login` → GitHub.com → HTTPS → "Login with a web browser" → 화면의 8자리 코드를 브라우저에 입력하고 허용.
- [x] **[사용자]** 터미널에서 wrangler 로그인 → "Successfully logged in." 확인 (whoami는 아직)
  ```bash
  npx wrangler login
  npx wrangler whoami
  ```
  - 브라우저가 열리면 Cloudflare 계정(sncom1001@naver.com)인지 확인하고 **Allow**.
  - `whoami`에 계정 이메일이 나오면 끝.

## 1단계 — 저장소 정리

- [x] `.gitignore` 추가 (`.DS_Store`, `.env`, `.dev.vars`, `.wrangler/`, `node_modules/`) — 키 파일·임시 파일이 GitHub에 올라가지 않게
- [x] 이 체크리스트(`DEPLOY.md`)를 수업 방식으로 다시 쓰기
- [ ] **[사용자]** 정리한 파일을 커밋하고 GitHub에 올리기
  ```bash
  cd /Volumes/MAC/Project/moa-board-web
  git add .gitignore DEPLOY.md
  git commit -m "배포 체크리스트와 .gitignore 추가"
  git push
  ```
  - Claude는 이 채팅에서 GitHub에 올릴 권한이 없어서 이 단계는 직접 한다.
- [ ] GitHub에서 두 파일이 올라갔는지 확인 (Claude가 Aside로 확인)

## 2단계 — Cloudflare로 화면 배포 (wrangler)

> 이 단계가 끝나면 `https://moa-board.<내 서브도메인>.workers.dev` 같은 링크가 생긴다. 단, 데이터는 아직 각자 브라우저에 저장된다.
> 정확한 설정은 2단계를 시작할 때 Cloudflare 최신 문서로 확정한다.

- [ ] 배포할 파일만 모으기 (`.git`, `DEPLOY.md` 등이 올라가지 않게)
- [ ] `wrangler.jsonc` 만들기 (이름 `moa-board`, 정적 파일 폴더 지정)
- [ ] **[사용자]** 터미널에서 첫 배포
  ```bash
  npx wrangler deploy
  ```
- [ ] 배포된 주소를 Aside로 열어 첫 화면·로그인·보드 페이지 확인
- [ ] **[사용자]** 커밋·push

## 3단계 — Supabase 프로젝트 만들기

- [ ] Organization 만들기 (지금 하나도 없음)
- [ ] 프로젝트 `moa-board` 만들기 (지역: Seoul 또는 Tokyo)
  - [ ] **[사용자]** DB 비밀번호 정하기 — Claude는 비밀번호를 넣지 않는다. 비밀번호 관리 앱에 저장.
- [ ] `Project URL`과 `anon public` 키 확인
  - `anon` 키는 브라우저 코드에 넣어도 되는 키 (보안 규칙으로 보호)
  - ⚠️ `service_role` 키는 **절대** 코드·저장소·채팅에 넣지 않는다
- [ ] Authentication → Email 로그인 켜기
- [ ] Authentication → URL Configuration에 2단계 배포 주소 등록 (Site URL, Redirect URLs)

## 4단계 — 테이블·보안 규칙(RLS)

- [ ] SQL Editor에서 아래 SQL 실행

```sql
-- 보드
create table public.boards (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60),
  description text check (char_length(description) <= 200),
  created_at timestamptz not null default now()
);

-- 카드
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 20),
  content text not null check (char_length(content) between 1 and 1000),
  color text not null default 'paper'
    check (color in ('butter','peach','mint','sky','lilac','paper')),
  image_path text,
  created_at timestamptz not null default now()
);
create index cards_board_time on public.cards (board_id, created_at desc);

-- 보안 규칙 켜기
alter table public.boards enable row level security;
alter table public.cards  enable row level security;

-- 보드: 누구나 보고, 로그인한 사람은 자기 보드만 만들고 지운다
create policy boards_read   on public.boards for select using (true);
create policy boards_insert on public.boards for insert to authenticated with check (owner = auth.uid());
create policy boards_delete on public.boards for delete to authenticated using (owner = auth.uid());

-- 카드: 누구나 보고, 가입 없이도 붙이고, 지우기는 보드 주인만
create policy cards_read   on public.cards for select using (true);
create policy cards_insert on public.cards for insert to anon, authenticated with check (true);
create policy cards_delete on public.cards for delete to authenticated
  using (exists (select 1 from public.boards b where b.id = board_id and b.owner = auth.uid()));

-- 실시간 반영
alter publication supabase_realtime add table public.cards;
```

- [ ] 두 테이블 모두 **RLS enabled** 표시 확인
- [ ] Storage에 `card-images` 버킷 만들기 (Public, 1MB 제한, `image/jpeg`만)
- [ ] 사진 올리기 정책 실행
  ```sql
  create policy card_images_upload on storage.objects for insert to anon, authenticated
    with check (bucket_id = 'card-images');
  ```

## 5단계 — 코드 바꾸기 (localStorage → Supabase)

- [ ] 모든 HTML에 supabase-js 스크립트 추가 (`app.js`보다 앞)
- [ ] `app.js` 맨 위에 `SUPABASE_URL`, `SUPABASE_ANON_KEY` 넣기
- [ ] 저장 함수 10개 바꾸기

| 지금 함수 | 바뀐 뒤 |
|---|---|
| `signUp` / `signIn` | `db.auth.signUp` / `db.auth.signInWithPassword` |
| `signOut` | `db.auth.signOut` |
| `currentUser()` | `db.auth.getUser()` (async) |
| `listMyBoards` | `boards` + `cards(count)` 조회 |
| `createBoard` | `boards` insert |
| `getBoard` | `boards` 한 줄 조회 |
| `listCards` | `cards` 최신 300장 조회 |
| `addCard` | 사진은 Storage 업로드 → `cards` insert |
| `deleteCard` | `cards` delete |

- [ ] 부르는 곳마다 `await` 붙이기 (`login.html`, `dashboard.html`, `board.html`)
- [ ] 탭 사이 동기화(`storage` 이벤트) → Supabase Realtime 구독으로 바꾸기
- [ ] "이 브라우저에만 저장됩니다" 안내 띠와 문구 정리
- [ ] README 갱신
- [ ] 로컬에서 먼저 확인 (`npx wrangler dev`)
- [ ] **[사용자]** 커밋·push

## 6단계 — 다시 배포하고 같이 써 보기

- [ ] **[사용자]** `npx wrangler deploy`
- [ ] **[사용자]** 휴대폰으로 배포 주소 열기 (두 기기 테스트용)
- [ ] 가입 → 로그인 → 로그아웃 → 다시 로그인
- [ ] 보드 만들기 → 링크 복사 → 다른 기기(로그인 안 함)에서 열림
- [ ] 다른 기기에서 카드 붙이기 → 첫 기기에 **새로고침 없이** 나타남
- [ ] 사진 카드 → 양쪽에서 보임
- [ ] 보드 주인만 지우기 버튼이 보이고, 지우면 양쪽에서 사라짐
- [ ] 로그인 안 한 사람의 삭제 시도 → 거부됨 (보안 규칙 확인)

## 7단계 — Microsoft Clarity 붙이기 (방문 분석)

- [ ] Clarity에서 새 프로젝트 `모아보드` 만들기 (사이트 주소 = 배포 주소)
- [ ] 추적 코드를 HTML 4개의 `<head>`에 넣기
- [ ] **[사용자]** 커밋·push → `npx wrangler deploy`
- [ ] 배포 주소를 몇 번 열어 본 뒤 Clarity에 기록이 들어오는지 확인 (몇 분~몇 시간 걸림)
- [ ] 개인정보 안내: 카드 내용이 녹화에 보일 수 있음 → 필요하면 가리기 설정

## 8단계 — Google Search Console 등록 (검색 노출)

- [ ] 속성 추가 → **URL 접두어** 방식으로 배포 주소 입력
- [ ] 소유 확인용 `<meta name="google-site-verification">` 태그를 `index.html`에 넣기
- [ ] **[사용자]** 커밋·push → `npx wrangler deploy`
- [ ] Search Console에서 **확인** 누르기
- [ ] 첫 화면 URL 색인 요청
- [ ] (선택) `robots.txt`, `sitemap.xml` 추가 — 보드 페이지(`board.html?id=…`)는 검색에 안 나오게

## 9단계 — 운영하면서 챙길 것

- [ ] Supabase 무료 프로젝트는 일주일 동안 활동이 적으면 일시 정지됨 → 경고 메일이 오면 대시보드에서 **Resume project**
- [ ] 무료 한도: DB 500MB, 파일 1GB → 사진은 꼭 줄여서 올리기
- [ ] 가입 없이 카드를 붙일 수 있으므로 스팸이 생기면 보드에 "카드 받기 잠금" 기능 추가
- [ ] RLS는 절대 끄지 않기 (끄면 `anon` 키로 누구나 전부 지울 수 있음)

---

## 작업 기록

| 날짜 | 단계 | 한 일 |
|---|---|---|
| 2026-12-19 | 0 | 저장소 받기, 포크·연결 확인, 도구 설치 확인, 5개 사이트 로그인 확인 |
| 2026-12-19 | 1 | `.gitignore` 추가, 체크리스트를 수업 방식으로 다시 씀 |
