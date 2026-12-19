-- 6-1 공개 전 점검: 사진 경로 제한 (Supabase에 적용함: moa_board_image_path_rules)
drop policy if exists card_images_upload on storage.objects;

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
