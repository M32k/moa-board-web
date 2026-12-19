# 모아보드 (MOA BOARD) — 함께 붙이는 카드 보드

보드 주인이 보드를 만들고 링크를 나눠 주면, 링크를 받은 사람은 가입 없이 카드(이름·내용·사진·색)를 붙입니다. 계정·보드·카드·사진은 **Supabase**에 저장되고, 누가 카드를 붙이거나 지우면 새로고침하지 않아도 모두의 화면에 바로 나타납니다(실시간).

## 파일

사이트 파일은 모두 `public/` 폴더에 있습니다. Cloudflare에는 이 폴더만 올라갑니다.

| 파일 | 하는 일 |
|---|---|
| `public/index.html` | 첫 화면. 소개와 「보드 만들기」 버튼 |
| `public/login.html` | 이메일·비밀번호로 가입하고 로그인 (Supabase Auth) |
| `public/dashboard.html` | 로그인한 사람의 보드 목록, 새 보드 만들기, 링크 복사, 로그아웃 |
| `public/board.html?id=보드id` | 보드 화면. 카드를 보고 붙인다. 보드 주인은 카드를 지운다 |
| `public/app.js` | 모든 페이지가 같이 쓰는 함수: Supabase 연결, 계정 · 보드 · 카드 · 사진 · 실시간, 알림, 시간 표시 |
| `public/style.css` | 모든 페이지의 디자인. 색과 글꼴은 맨 위 `:root`에서 바꾼다 |
| `supabase/schema.sql` | DB 설계: `boards`·`cards` 테이블, 권한, 보안 규칙(RLS), 실시간, 사진 저장소 |
| `DEPLOY_CHECKLIST.md` | 배포 체크리스트 (수업 진행 기록) |
| `cloudflare.config.ts` | Cloudflare Worker 설정 (이름 `moa-board`, 도메인) |
| `package.json` | `cf`(Cloudflare CLI) 버전 고정 (1.1.0) |

## Supabase 연결

`public/app.js` 맨 위 두 값만 바꾸면 다른 Supabase 프로젝트에 연결됩니다.

```js
const SUPABASE_URL = "https://<프로젝트>.supabase.co";
const SUPABASE_KEY = "sb_publishable_…";   // 공개 키만
```

- 공개 키(publishable key)는 브라우저에 보여도 됩니다. 누가 무엇을 할 수 있는지는 DB의 보안 규칙(RLS)이 정합니다.
- 비밀 키(secret key, `service_role`)는 보안 규칙을 건너뛰므로 **절대** 이 저장소에 넣지 않습니다.
- 새 프로젝트라면 `supabase/schema.sql`을 먼저 실행합니다.

## 누가 무엇을 할 수 있나

| | 보드 보기 | 보드 만들기·지우기 | 카드 보기·붙이기 | 카드 지우기 |
|---|---|---|---|---|
| 손님 (로그인 안 함) | ✅ | ❌ | ✅ | ❌ |
| 로그인한 사람 | ✅ | 내 보드만 | ✅ | 내 보드의 카드만 |

## 내 컴퓨터에서 열기

이 폴더에서 `python3 -m http.server 5500 --directory public` 을 실행하고 `http://localhost:5500` 을 연다. (`npm run dev`와 같다)
(다른 포트로 열려면 Supabase의 Authentication → URL Configuration → Redirect URLs에 그 주소도 넣어야 로그인이 된다.)
(`index.html`을 파일로 바로 열면 로그인이 제대로 되지 않을 수 있다.)

## 배포 (Cloudflare Workers)

GitHub `main`에 push하면 Cloudflare가 `npx cf deploy ./public`으로 자동 배포한다.
직접 올리려면: `npm install` → `npx cf deploy ./public`

## 알아 둘 한계

- 사진은 긴 변 800px JPEG로 줄여서 올리며, 1MB가 넘으면 올라가지 않는다.
- 보드 한 개에 최근 카드 300장까지만 보인다.
- Supabase 무료 프로젝트는 일주일 동안 쓰지 않으면 일시 정지된다. 대시보드에서 다시 켤 수 있다.
