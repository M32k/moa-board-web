-- 프로젝트 기본 설정 때문에 anon/authenticated에 넓은 권한이 자동으로 붙는 경우가 있어,
-- 모두 거둔 뒤 필요한 것만 다시 준다 (RLS와 함께 이중 잠금)
-- 적용: moa-board (ref wwnwhrrwmpvizzvqnjbu), 2026-12-19, version 20261219063517
revoke all on public.boards, public.cards from anon, authenticated;

grant select on public.boards to anon;
grant select, insert, delete on public.boards to authenticated;
grant select, insert on public.cards to anon;
grant select, insert, delete on public.cards to authenticated;
