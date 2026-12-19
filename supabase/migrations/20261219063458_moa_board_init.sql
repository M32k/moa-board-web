-- 모아보드 초기 스키마: 보드·카드 테이블, 접근 권한, 보안 규칙(RLS), 실시간, 사진 저장소
-- 적용: moa-board (ref wwnwhrrwmpvizzvqnjbu, 서울), 2026-12-19, version 20261219063458
-- (같은 SQL을 일시 정지한 예전 프로젝트 vcpycwkjmqdmzybumblj 에도 20261219062734로 적용했었다)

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
--    (2026년부터 새 테이블은 자동 공개되지 않으므로 역할마다 필요한 것만 연다)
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

create policy card_images_upload on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'card-images');
