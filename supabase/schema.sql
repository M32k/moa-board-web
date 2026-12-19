-- 모아보드 DB 설계 (수업 3-2): boards·cards 테이블, 권한(grant), 보안 규칙(RLS), 실시간, 사진 저장소
-- Supabase 프로젝트 moa-board (ref wwnwhrrwmpvizzvqnjbu, 서울) 에 플러그인(MCP)으로 적용함
--   마이그레이션: moa_board_init (20261219063458) + moa_board_tighten_grants (20261219063517)


-- 1) 보드
create table public.boards (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60),
  description text check (char_length(description) <= 200),
  created_at timestamptz not null default now()
);
create index boards_owner_created_idx on public.boards (owner, created_at desc);

-- 2) 카드
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 20),
  content text not null check (char_length(content) between 1 and 1000),
  color text not null default 'paper'
    check (color in ('butter','peach','mint','sky','lilac','paper')),
  image_path text check (char_length(image_path) <= 300),
  created_at timestamptz not null default now()
);
create index cards_board_created_idx on public.cards (board_id, created_at desc);

-- 3) 앱(Data API)에서 테이블을 볼 수 있게 하는 권한
--    프로젝트 기본 설정에 따라 anon/authenticated에 넓은 권한이 자동으로 붙을 수도 있고(서울 새 프로젝트),
--    하나도 안 붙을 수도 있다(2026년 바뀐 기본값). 그래서 먼저 모두 거두고 필요한 것만 연다.
revoke all on public.boards, public.cards from anon, authenticated;
grant select on public.boards to anon;
grant select, insert, delete on public.boards to authenticated;
grant select, insert on public.cards to anon;
grant select, insert, delete on public.cards to authenticated;
grant select, insert, update, delete on public.boards, public.cards to service_role;

-- 4) 보안 규칙 켜기
alter table public.boards enable row level security;
alter table public.cards  enable row level security;

-- 보드: 링크가 있으면 누구나 보고, 로그인한 사람은 자기 보드만 만들고 지운다
create policy boards_read on public.boards
  for select to anon, authenticated using (true);
create policy boards_insert on public.boards
  for insert to authenticated with check (owner = (select auth.uid()));
create policy boards_delete on public.boards
  for delete to authenticated using (owner = (select auth.uid()));

-- 카드: 누구나 보고, 가입 없이도 붙이고, 지우기는 그 보드 주인만
create policy cards_read on public.cards
  for select to anon, authenticated using (true);
create policy cards_insert on public.cards
  for insert to anon, authenticated with check (true);
create policy cards_delete on public.cards
  for delete to authenticated using (
    exists (
      select 1 from public.boards b
      where b.id = cards.board_id and b.owner = (select auth.uid())
    )
  );

-- 5) 실시간: 카드가 붙고 지워질 때 모두의 화면에 반영
alter publication supabase_realtime add table public.cards;

-- 6) 사진 저장소: 공개 버킷, 1MB 이하 JPEG만
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('card-images', 'card-images', true, 1048576, array['image/jpeg']);

-- 사진 올리기: "보드번호/임의번호.jpg" 형식 + 실제로 있는 보드 폴더에만 (6-1)
create policy card_images_upload on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'card-images'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
    and exists (select 1 from public.boards b where b.id::text = split_part(name, '/', 1))
  );

-- 7) 사진 경로 제한: 카드의 사진 경로는 "그 보드번호/임의번호.jpg"만 (6-1)
--    API를 직접 불러 바깥 주소나 ../ 경로를 넣는 것을 막는다
alter table public.cards
  add constraint cards_image_path_format
  check (image_path is null or image_path ~ ('^' || board_id::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'));
