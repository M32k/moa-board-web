// 모든 페이지가 같이 쓰는 함수 모음 — 계정·보드·카드를 Supabase에 저장한다

// ---------- Supabase 연결 ----------
// 프로젝트 주소와 공개 키(publishable key)만 넣는다. 이 둘은 브라우저에 보여도 되는 값이다.
// 비밀 키(secret key, service_role)는 보안 규칙(RLS)을 건너뛰므로 절대 이 파일에 넣지 않는다.
const SUPABASE_URL = "https://wwnwhrrwmpvizzvqnjbu.supabase.co";
const SUPABASE_KEY = "sb_publishable_ScSlITFonmbtppkqyMBxrg_rxi1Re77";

// HTML에서 supabase-js 스크립트를 app.js보다 먼저 불러와야 전역 `supabase`가 있다
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const IMAGE_BUCKET = "card-images";

// 카드 색: CSS 클래스 이름 → 화면에 보이는 이름
const CARD_COLORS = {
  butter: "노랑", peach: "살구", mint: "민트",
  sky: "하늘", lilac: "라벤더", paper: "흰색",
};

// 태그를 만든다. 글자는 textContent로 넣어서 HTML로 해석되지 않게 한다.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function toast(message) {
  let box = document.querySelector(".toast");
  if (!box) box = document.body.appendChild(el("div", "toast"));
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 2600);
}

// Supabase가 돌려준 오류를 화면에 보여 줄 한국어 메시지로 바꿔 던진다
function fail(error, fallback) {
  const raw = (error && (error.message || error.error_description)) || "";
  const known = [
    [/already registered|already exists/i, "이미 가입된 이메일입니다. 로그인 탭에서 들어오세요."],
    [/invalid login credentials/i, "이메일 또는 비밀번호가 맞지 않습니다."],
    [/password should be at least|weak password/i, "비밀번호를 6자 이상으로 정해 주세요."],
    [/unable to validate email|invalid email/i, "이메일 주소를 다시 확인해 주세요."],
    [/email address not authorized|not authorized/i, "이 이메일로는 인증 메일을 보낼 수 없습니다. (Supabase 기본 메일은 프로젝트 팀원 이메일로만 보냅니다)"],
    [/email rate limit|over_email_send_rate_limit/i, "인증 메일을 너무 많이 보냈습니다. 한 시간쯤 뒤에 다시 해 주세요."],
    [/email not confirmed/i, "메일 인증을 아직 하지 않았습니다. 받은 메일의 링크를 먼저 눌러 주세요."],
    [/rate limit|too many/i, "요청이 너무 많습니다. 잠시 뒤에 다시 해 주세요."],
    [/row-level security|permission denied/i, "이 작업을 할 권한이 없습니다."],
    [/failed to fetch|network/i, "인터넷 연결을 확인해 주세요."],
  ];
  const hit = known.find(([pattern]) => pattern.test(raw));
  throw new Error(hit ? hit[1] : (fallback || "문제가 생겼습니다") + (raw ? " (" + raw + ")" : ""));
}

function newId() {
  return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ---------- 계정 (Supabase Auth) ----------

// 이 함수들은 실패하면 화면에 그대로 보여 줄 한국어 메시지로 Error를 던진다
// 이메일 인증이 켜져 있으면 { needsConfirm: true }를 돌려준다 (메일의 링크를 눌러야 로그인된다)
async function signUp(email, password) {
  if (password.length < 6) throw new Error("비밀번호를 6자 이상으로 정해 주세요.");
  const { data, error } = await db.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    // 인증 메일의 링크를 누르면 돌아올 곳. Supabase의 Redirect URLs에 이 주소가 허용돼 있어야 한다
    options: { emailRedirectTo: new URL("dashboard.html", location.href).href },
  });
  if (error) fail(error, "가입하지 못했습니다");
  // 인증이 켜져 있을 때 이미 가입된 이메일이면 오류 대신 빈 사용자가 온다
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    throw new Error("이미 가입된 이메일입니다. 로그인 탭에서 들어오세요.");
  }
  if (!data.session) return { id: data.user.id, email: data.user.email, needsConfirm: true };
  return { id: data.user.id, email: data.user.email };
}

async function signIn(email, password) {
  const { data, error } = await db.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) fail(error, "로그인하지 못했습니다");
  return { id: data.user.id, email: data.user.email };
}

async function signOut() {
  await db.auth.signOut();
}

// 로그인한 사람 ({ id, email }) 또는 null
async function currentUser() {
  const { data } = await db.auth.getSession();
  const user = data.session && data.session.user;
  return user ? { id: user.id, email: user.email } : null;
}

// ---------- 보드 ----------

// 내 보드, 최신순. 보드마다 card_count(카드 수)를 붙인다
async function listMyBoards(userId) {
  const { data, error } = await db
    .from("boards")
    .select("id, owner, title, description, created_at, cards(count)")
    .eq("owner", userId)
    .order("created_at", { ascending: false });
  if (error) fail(error, "보드를 불러오지 못했습니다");
  return data.map(({ cards, ...board }) => ({ ...board, card_count: (cards && cards[0] && cards[0].count) || 0 }));
}

async function createBoard({ title, description }) {
  if (!(await currentUser())) throw new Error("로그인이 필요합니다");
  // owner는 DB가 로그인한 사람으로 채운다 (보안 규칙이 남의 이름은 막는다)
  const { data, error } = await db
    .from("boards")
    .insert({ title, description: description || null })
    .select()
    .single();
  if (error) fail(error, "보드를 만들지 못했습니다");
  return data;
}

async function getBoard(id) {
  if (!UUID_PATTERN.test(id)) return null;
  const { data, error } = await db.from("boards").select().eq("id", id).maybeSingle();
  if (error) fail(error, "보드를 불러오지 못했습니다");
  return data;
}

// ---------- 카드 ----------

// ponytail: 최근 300장만 돌려준다. 더 필요하면 "더 보기" 페이지 나누기를 붙인다
async function listCards(boardId) {
  const { data, error } = await db
    .from("cards")
    .select()
    .eq("board_id", boardId)
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) fail(error, "카드를 불러오지 못했습니다");
  return data;
}

// image는 JPEG Blob(board.html의 resizeImage가 만든다) 또는 null
async function addCard({ board_id, author_name, content, color, image }) {
  let image_path = null;
  if (image) {
    image_path = board_id + "/" + newId() + ".jpg";
    const { error } = await db.storage
      .from(IMAGE_BUCKET)
      .upload(image_path, image, { contentType: "image/jpeg", upsert: false });
    if (error) fail(error, "사진을 올리지 못했습니다");
  }
  const { data, error } = await db
    .from("cards")
    .insert({ board_id, author_name, content, color, image_path })
    .select()
    .single();
  if (error) fail(error, "카드를 붙이지 못했습니다");
  return data;
}

// 사진 주소 (공개 버킷이라 누구나 볼 수 있다)
function cardImageUrl(card) {
  return card.image_path ? db.storage.from(IMAGE_BUCKET).getPublicUrl(card.image_path).data.publicUrl : null;
}

// 보드 주인만 지울 수 있다 (보안 규칙이 막으면 0장이 지워진다)
async function deleteCard(id) {
  const { data, error } = await db.from("cards").delete().eq("id", id).select("id");
  if (error) fail(error, "카드를 지우지 못했습니다");
  if (!data.length) throw new Error("보드 주인만 지울 수 있습니다");
}

// 이 보드의 카드가 붙거나 지워지면 바로 알려 준다 (Supabase 실시간)
function subscribeCards(boardId, { onInsert, onDelete, onStatus }) {
  return db
    .channel("board-" + boardId)
    .on("postgres_changes",
      { event: "INSERT", schema: "public", table: "cards", filter: "board_id=eq." + boardId },
      payload => onInsert(payload.new))
    .on("postgres_changes",
      { event: "DELETE", schema: "public", table: "cards" },
      payload => onDelete(payload.old.id))
    .subscribe(status => onStatus && onStatus(status));
}

function boardLink(id) {
  return new URL("board.html?id=" + id, location.href).href;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("링크를 복사했습니다");
  } catch {
    prompt("아래 링크를 복사하세요", text);
  }
}

function timeAgo(iso) {
  const sec = Math.round((new Date(iso) - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("ko", { numeric: "auto" });
  for (const [unit, size] of [["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(sec) >= size) return rtf.format(Math.round(sec / size), unit);
  }
  return "방금";
}
