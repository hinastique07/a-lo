// Nối người chơi với xóm trọ: bàn phím, chuột, màn cảm ứng, khung nói chuyện, và dòng chữ trên màn hình.

const hudEl = document.getElementById("hud");
const statusEl = document.getElementById("status");
const goalEl = document.getElementById("goal");
const bannersEl = document.getElementById("banners");
const useEl = document.getElementById("use");
const talkEl = document.getElementById("talk");
const fadeEl = document.getElementById("fade");
const stickEl = document.getElementById("stick");
const worldEl = document.getElementById("world");
const isTouch = matchMedia("(pointer: coarse)").matches;
let place = "phong"; // người chơi đang ở phong, quan hay hem

// Đưa một người về chỗ quen thuộc sau khi kéo họ đi chỗ khác
function sendHome(id) {
  const p = World.cast[id];
  p.g.position.set(p.home.x, 0, p.home.z);
  p.g.rotation.y = p.home.turn;
  Object.assign(p, { doing: p.home.doing, goal: null, walking: false });
}

// ---------- Cầm và cất điện thoại ----------

const phoneIsOn = () => document.body.classList.contains("phone-on");
const isTalking = () => !talkEl.hidden;
// mini: đang chơi trò nhỏ thì không đi được, nhưng vẫn khóa chuột và tạm dừng được
const canWalk = (mini) => !!run && !Film.on && (mini === true || !Mini.on) && !isPaused() && !phoneIsOn() && !isTalking() && !Fair.showing && !fadeEl.classList.contains("on");

function openPhone() {
  if (!phoneIsOn()) Fun.hush(); // mở máy lên thì cất câu đang nói dở, khỏi che màn hình
  document.body.classList.add("phone-on");
  if (document.pointerLockElement) document.exitPointerLock();
}

// Chỉ cất được khi đang ở app hay màn hình chính, không cất giữa cuộc gọi hay giữa sự kiện lớn
const canClose = () => World.ok && !!screenEl.querySelector(".app:not(.event), .home");
function closePhone() {
  if (!World.ok) return homeScreen();
  if (run.game.mode === "long" && !run.over && lostPeople(run.game)) return endGame("alone");
  document.body.classList.remove("phone-on");
  view = {};
}
// Xin chuột thô (unadjustedMovement) để Windows khỏi tăng tốc chuột làm camera giật. Máy không có thì xin kiểu thường.
function lockMouse(again = true) {
  if (isTouch || !canWalk(true) || document.pointerLockElement) return;
  worldEl.requestPointerLock?.({ unadjustedMovement: true })?.catch?.((e) => {
    if (e.name === "NotSupportedError") worldEl.requestPointerLock()?.catch?.(() => {});
    else if (again) setTimeout(lockMouse, 1300, false); // vừa bấm Esc xong thì Chrome bắt chờ hơn một giây
  });
}

// ---------- Tạm dừng ----------

const pauseEl = document.getElementById("pause");
const isPaused = () => pauseEl.open;
function pause() {
  if (!run || isPaused()) return;
  World.input?.keys.clear();
  pauseEl.showModal();
  document.body.classList.add("paused");
  pauseMenu();
  if (document.pointerLockElement) document.exitPointerLock();
}
const LOOKS_LIKE = [["Đẹp", 1], ["Vừa", 0.8], ["Nhẹ", 0.6]];
function pauseMenu() {
  const focus = document.activeElement?.closest?.("#pause [data-act]")?.dataset;
  const toggle = (key, label) => `<li><span>${label}</span><button class="switch" role="switch" aria-checked="${settings[key]}" aria-label="${label}" data-act="toggle" data-arg="${key}"><i></i></button></li>`;
  pauseEl.innerHTML = `<h2>Tạm dừng</h2>
    <p class="small">${run.game.mode === "long" ? "Ván này tự lưu, thoát ra vẫn chơi tiếp được." : "Ván chơi nhanh không lưu, thoát ra là chơi lại từ đầu."}</p>
    ${button("unpause", "Chơi tiếp", "", "main")}
    <ul>${toggle("guide", "Hướng dẫn trên màn hình")}${learnRow()}${toggle("sound", "Âm thanh")}${volumeRows()}${ringRow()}
    ${World.ok ? `<li><label for="speed">${isTouch ? "Tốc độ xoay" : "Độ nhạy chuột"}</label><input id="speed" type="range" min="0.3" max="2.5" step="0.1" value="${settings.speed}"></li>
    <li><span>Hình ảnh</span><span class="picks">${LOOKS_LIKE.map(([label, value]) => `<button data-act="quality" data-arg="${value}" aria-pressed="${settings.quality === value}">${label}</button>`).join("")}</span></li>` : ""}</ul>
    <div class="out">${button("title", "Về trang đầu")}${button("quit", "Thoát game")}</div>`;
  pauseEl.querySelector(focus ? `[data-act="${focus.act}"][data-arg="${focus.arg}"]` : ".main")?.focus();
}
// Bấm Esc trong hộp, bấm Chơi tiếp hay về trang đầu đều đi qua đây
pauseEl.addEventListener("close", () => {
  document.body.classList.remove("paused");
  lockMouse();
});
// Đang khóa chuột mà bấm Esc thì trình duyệt giữ phím đó, chỉ báo là chuột vừa được thả
// Chụp màn hình (Win + Shift + S) hay chuyển cửa sổ cũng thả chuột ra. Lúc đó thì không bật bảng tạm dừng, để ảnh chụp ra đúng cảnh đang nhìn.
document.addEventListener("pointerlockchange", () => {
  document.body.classList.remove("freed");
  if (document.pointerLockElement) return void (freed = false);
  if (!canWalk(true)) return; // game tự thả chuột để mở điện thoại hay nói chuyện
  setTimeout(() => {
    if (document.pointerLockElement || !canWalk(true)) return;
    if (!freed && document.hasFocus()) return pause();
    freed = true;
    document.body.classList.add("freed");
  }, 80); // đợi trình duyệt kịp báo là cửa sổ khác đang đứng trước
});
// Chuột giữa: thả con trỏ ra mà không dừng game, bấm lần nữa thì nhìn tiếp
let freed = false;
addEventListener("mousedown", (e) => {
  if (e.button !== 1 || !run) return;
  e.preventDefault(); // không thì trình duyệt bật kiểu cuộn trang bằng chuột giữa
  if (!canWalk(true) || isPaused()) return;
  if (!document.pointerLockElement) return lockMouse();
  freed = true;
  document.exitPointerLock();
});

// ---------- Mất hình ----------

const bootEl = document.getElementById("boot");
if (World.ok) World.onLost((gone) => {
  clearTimeout(bootEl.timer);
  bootEl.hidden = !gone;
  if (!gone) return;
  if (isPaused()) pauseEl.close();
  bootEl.innerHTML = "<p>Card đồ họa vừa nghỉ giữa hiệp</p><small>Đang mở hình lại</small><i></i>";
  bootEl.timer = setTimeout(() => {
    bootEl.innerHTML = `<p>Hình chưa chịu lên</p><small>${run?.game.mode === "long" ? "Ván đã lưu. " : ""}Tải lại trang là có hình.</small><button class="btn" onclick="location.reload()">Tải lại</button>`;
  }, 4000);
});

// ---------- Nói chuyện ----------

// options: danh sách [hành động, chữ trên nút, dữ liệu kèm theo]
function talk(who, text, options, name = people[who]?.name ?? CONTENT.xom.names[who] ?? "") {
  talkEl.classList.remove("abi", "counter");
  talkEl.hidden = false;
  talkEl.innerHTML = `${LOOKS[who] ? `<img src="${portrait(who)}" alt="">` : ""}
    <div><h2 tabindex="-1">${name}</h2><div class="line">${text}</div>
    <div class="answers">${options.map(([act, label, arg = ""]) => button(act, label, arg)).join("")}</div></div>`;
  if (document.pointerLockElement) document.exitPointerLock();
  talkEl.querySelector("h2").focus({ preventScroll: true });
  if (name && who) Sound.speak(who, text);
  else Sound.hush();
  if (World.ok) speakUp(who, text);
}
function endTalk() {
  Sound.hush();
  talkEl.hidden = true;
  if (World.ok) speakUp(null);
  if (Shift.on && !Jobs.on) World.goTo("quay"); // nhìn xuống quầy lại để lấy đồ
  lockMouse();
}

// Người đang nói cử động tay miệng một lúc. Đứng gần thì máy quay nhìn về phía họ.
function speakUp(who, text = "") {
  clearTimeout(speakUp.timer);
  for (const p of Object.values(World.cast)) (p.talking = false), (p.mood = "");
  const p = World.cast[who];
  const near = p?.g.visible && Math.hypot(p.g.position.x - World.me.x, p.g.position.z - World.me.z) < 4;
  if (!run?.over) World.face(near ? who : null); // bữa lẩu cuối năm thì máy quay tự trôi
  if (!p) return;
  p.talking = true;
  // Nói tới câu nào thì mặt mũi theo câu đó. Nói xong thì giữ nét mặt của câu cuối, chờ bạn trả lời
  const lines = text.split(/(?<=[.!?…])\s+/);
  let i = 0;
  (function next() {
    if (i >= lines.length) return void (p.talking = false);
    (p.mood = moodOf(lines[i])), (p.beat = i);
    speakUp.timer = setTimeout(next, (i ? 0 : 600) + lines[i++].length * 45);
  })();
}

// who: người quen, hoặc "bac" (chủ trọ), "school" (phòng đào tạo)
const placeOf = { bac: "landlord" };

// Những vụ mà người này biết chút gì đó, và bạn còn chưa rõ
function canAsk(who) {
  const g = run.game;
  const key = placeOf[who] ?? who;
  return askable().filter((d) => !g.cases[d.id].known && answerOf(d, key, true) && !hasAsked(g, d, key, true));
}
const NEIGHBOURS = ["khang", "linh", "vy", "quan", "bac"];
const isAround = (who) => World.ok && World.cast[who].g.visible;
const helpers = () => (run.game.slots ? NEIGHBOURS.filter((who) => isAround(who) && canAsk(who).length) : []);

// Tháng đầu của năm học là lúc nhập học, tháng thứ 5 giáp Tết, hai tháng cuối là mùa thi
const seasonOf = (week) => ({ 1: "nhaphoc", 2: "nhaphoc", 5: "tet", 8: "thi", 9: "thi" })[monthOf(week)];

// Chọn câu nói chơi: chuyện vừa xảy ra thì nhắc trước, không thì tùy giờ, trời mưa, mùa và độ thân
function smallTalk(who) {
  const lines = CONTENT.xom.chat[who];
  const g = run.game;
  const news = lines[run.mood[who]];
  delete run.mood[who];
  if (news) return news[0];
  const points = g.points[who] ?? 60;
  // Còn thân thì trò đùa của tháng này tới trước, rồi xen kẽ câu lầy với câu thường
  if (points >= 40) {
    const joke = Fun.gag(who) ?? (Math.random() < 0.55 ? Fun.small(who) : null);
    if (joke) return joke;
  }
  const pool = points < 40
    ? lines.cool
    : [lines.any, lines[timeOf(g)], isRainy(g) && lines.rain, lines[seasonOf(g.week)], points >= 80 && lines.warm].flatMap((x) => x || []);
  const fresh = pool.filter((line) => line !== run.lastLine[who]);
  return (run.lastLine[who] = fresh[Math.floor(Math.random() * fresh.length)] ?? pool[0]);
}

function talkTo(who) {
  const g = run.game;
  const options = canAsk(who).map((d) => ["askFace", `${opener(d, placeOf[who] ?? who)} (mất một buổi)`, `${who}:${d.id}`]);
  if (Story.panel(who)) options.push(["talkArc", "Nói tiếp chuyện trong tin nhắn", who]);
  if (g.mode === "long" && people[who]?.meet && !g.met.includes(who)) options.push(["meetFace", "Rủ đi chơi, mất một buổi", who]);
  options.push(...(g.mode === "quick" && who === "vy" && canWork(g) ? [["askShift", "Xin đứng quầy một ca"]] : Jobs.offer(who)));
  if (g.slots === 0) options.length = 0;
  options.unshift(...Bac.offer(who), ...Nha.offer(who));
  if (PACT[who] && Stage.wants("hen") && !g.did.hen?.includes(who)) options.push(["pact", "Hẹn một câu hỏi bí mật", who]);
  if (who === "bac" && Stage.wants("abi")) options.push(["leaveAbi", "Nhờ bác coi Abi mấy ngày Tết"]);
  options.push(...chatPicks(who).slice(0, 2).map((i) => ["chatFace", chatLines(who)[i][0], `${who}:${i}`]));
  Fun.met(who);
  if (NEIGHBOURS.includes(who)) Stage.did("chao", who);
  talk(who, smallTalk(who), [...options, ["endTalk", Fun.bye(who)]]);
}

// Màn đen có chữ, dùng khi qua đêm hay qua tuần
function fade(text, then, joke = "") {
  if (!World.ok) return then();
  fadeEl.innerHTML = `<p>${text}</p>${joke && `<p class="small">${joke}</p>`}`;
  fadeEl.classList.add("on");
  fade.timer = setTimeout(() => {
    try {
      then();
      syncWorld();
    } finally {
      fadeEl.classList.remove("on"); // có lỗi gì thì cũng phải mở màn đen ra
    }
  }, joke ? fade.ms * 2 : fade.ms);
}
fade.ms = 1300;

// Hết một ca: màn đen cho thấy bốn tiếng đã trôi qua, mở ra thì trời đã khác
const bookLine = () => (run.game.job !== "cafe" ? `Ca này ghi sổ rồi. Sổ của bạn đang có ${vnd(run.game.wages)}, cuối tháng lãnh.` : `Ca này chị ghi sổ rồi. Sổ của em đang có ${vnd(run.game.wages)}, ${run.game.mode === "long" ? "cuối tháng" : "cuối tuần"} chị trả.`);
const shiftOver = (then) => fade("Bốn tiếng sau", then, Fun.loading());

// ---------- Dòng chữ trên màn hình ----------

const TIME_NAME = { khuya: "Khuya", toi: "Tối", chieu: "Chiều", sang: "Sáng" };

// Đêm đầu tiên: điện thoại trên bàn cứ reo cho tới khi có người nghe
setInterval(() => World.ok && run?.intro && !Tro.on() && canWalk() && Sound.play("ring"), 4200);

// Luôn chỉ một việc hợp lý kế tiếp, gọi tên người và chỗ
function goalText() {
  const g = run.game;
  if (Shift.on) return Shift.goal;
  if (Stage.on) return Stage.goal();
  if (place === "kenh" && Fair.goal()) return Fair.goal();
  if (Tro.on()) return Tro.goal();
  if (run.intro) return `Điện thoại trên bàn đang reo. Lại gần ${isTouch ? "rồi chạm vào nó" : "nó rồi bấm E"}`;
  const { where } = CONTENT.xom;
  const how = run.usedPhone ? "" : isTouch ? " (nút tròn góc phải)" : " (phím F)";
  const wait = waiting();
  if (wait.length) {
    const unread = wait.filter((d) => run.unread.includes(threadOf(d)));
    if (unread.length) return `${[...new Set(unread.map((d) => threadName(threadOf(d))))].join(", ")} nhắn nhờ bạn. Mở điện thoại đọc tin${how}`;
    const sure = wait.find((d) => g.cases[d.id].known);
    if (sure) return `Bạn đã rõ chuyện của ${threadName(threadOf(sure))}. Mở điện thoại trả lời`;
    const name = threadName(threadOf(wait[0]));
    const about = helpers().filter((p) => canAsk(p).includes(wait[0]));
    const who = about.includes(wait[0].from) ? wait[0].from : about[0]; // có chính người nhắn thì hỏi thẳng họ
    if (who) return `Chuyện của ${name}: hỏi thử ${nameIn(who)} ${where[who]}, hoặc trả lời luôn trong điện thoại`;
    return g.slots ? `Chuyện của ${name}: mở điện thoại, gọi hỏi ai đó rồi trả lời` : `Hết buổi để đi hỏi rồi. Mở điện thoại trả lời ${name}, rồi về giường ngủ`;
  }
  if (Story.goal()) return Story.goal() + how;
  if (run.momReady && g.week > 1) return `Đầu tháng rồi. Mở điện thoại gọi mẹ${how}`; // tuần đầu vừa nói chuyện với mẹ tối qua
  if (Fair.goal()) return Fair.goal();
  if (g.mode === "long") return Stage.goal() || Stage.rest();
  if (g.classes) return `Tuần này còn ${g.classes} buổi học. ${Lessons.goal()}. Muốn lẹ thì mở điện thoại, vào Cổng trường`;
  if (g.slots === 0) return "Hết buổi rồi. Về phòng, tới giường ngủ qua tuần";
  return canWork(g) ? "Ra quán cà phê của chị Trúc đứng quầy một ca (mất một buổi), hoặc về giường ngủ qua tuần" : "Tháng này làm đủ ca rồi. Về giường ngủ qua tuần";
}
const drawGoal = () => (goalEl.innerHTML = `${goalText()}<span class="way"></span>`);
// Mũi tên chỉ đường dưới dòng việc cần làm: người đang cần gặp ở hướng nào, còn bao nhiêu mét
const WAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l7.500 17.500L12 16.200 4.500 20z"/></svg>';
function showWay() {
  const el = goalEl.querySelector(".way");
  if (!el) return;
  const id = World.marked[0], p = World.cast[id]?.g;
  const to = !run || !canWalk() || Shift.on || Stage.on || run.scene || (run.intro && !Tro.on()) ? null : Tro.on() ? Tro.target() : Bac.target() ? Bac.target() : p?.visible ? [p.position.x, p.position.z, nameIn(id)] : World.me.z < -26 ? [0, 8, "Hẻm 417"] : null; // ở bên Bờ Bắc thì chỉ đường về hẻm, việc phần lớn nằm bên đó
  const dx = to && to[0] - World.me.x, dz = to && to[1] - World.me.z, far = to ? Math.hypot(dx, dz) : 0;
  if (far < 3) return void (el.textContent = "");
  el.firstChild?.nodeName === "svg" || (el.innerHTML = WAY + "<b></b>");
  el.firstChild.style.transform = `rotate(${Math.atan2(-dx, -dz) * -1 + World.me.yaw}rad)`;
  el.lastChild.textContent = `${to[2]}, ${Math.round(far)} m`;
}
if (World.ok) setInterval(showWay, 100);
const nameIn = (who) => people[who]?.name ?? CONTENT.xom.names[who].replace(/^(?!Habibo)./, (c) => c.toLowerCase());

// Âm thanh nền ngày thường, theo giờ, mưa và chỗ đứng. Chạy cả khi chơi không có 3D.
// Cao trào và kết cục tự chọn âm thanh riêng (run.scene).
function setMood() {
  const g = run?.game;
  Sound.scene({ time: World.time ?? (g ? timeOf(g) : "chieu"), rain: !!g && isRainy(g), place: run ? place : "title", mood: "binh" });
}

// ---------- Đồng hồ ----------

// Cứ ba giây đi ngoài đường là một phút trong game. Đang nói chuyện, cầm điện thoại, xem phim hay trong ca thì đồng hồ đứng
const MINUTES_PER_SECOND = 1 / 3;
const huntClock = () => hhmm(960 + Math.floor(run.hunt ?? 0)); // ngày đi tìm phòng bắt đầu lúc 4 giờ chiều, 9 giờ tối mới có cuộc gọi
const TIME_NOTE = {
  sap: () => "Còn 15 phút nữa là trễ. Đi học thì vô lớp, đi làm thì ra tiệm, không thì cứ dạo tiếp.",
  tre: () => `Trễ giờ rồi. Vô lớp bây giờ thì không có điểm cộng, đi làm thì bị trừ ${vnd(RULES.lateCut)}.`,
  choi: () => "Dạo phố hết một buổi",
  cup: () => "Mải dạo phố, lỡ mất buổi học",
};
function passTime(seconds = 1) {
  if (!World.ok || !canWalk() || document.hidden || run.over || run.scene || run.billDue || Shift.on || Stage.on) return;
  if (Tro.on()) run.hunt = Math.min(285, (run.hunt ?? 0) + seconds * MINUTES_PER_SECOND);
  else if (run.intro) return;
  else {
    const before = clockOf(run.game), what = runClock(run.game, seconds * MINUTES_PER_SECOND);
    if (what === "sap" || what === "tre") toast(TIME_NOTE[what]()), Sound.play("ting");
    if (what === "choi" || what === "cup") return save(), fade(TIME_NOTE[what](), () => {}, what === "cup" ? `Tháng này đã cúp ${run.game.absent} buổi.` : "");
    if (Math.floor(clockOf(run.game) / 10) !== Math.floor(before / 10)) save(), World.nest.showTime(clockOf(run.game));
  }
  drawClock();
}
setInterval(passTime, 1000);
// Chỉ đổi con số giờ và khúc thanh đang chạy, không vẽ lại cả màn hình
function drawClock() {
  const g = run.game, text = statusEl.querySelector(".when span:nth-child(2)"), part = statusEl.querySelector(".slots .now");
  if (!text) return;
  const word = Lang.t(Tro.on() ? huntClock() : now());
  if (text.textContent !== word) text.textContent = word;
  text.classList.toggle("late", !Tro.on() && isLate(g));
  part?.style.setProperty("--qua", `${Math.round(slotPart(g) * 100)}%`);
}

// Tiền vừa đổi thì con số chạy một nhịp, tiền vào thì có thêm đồng xu rơi
let shownMoney = null;
function countMoney(from, to) {
  if (from === null || from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = statusEl.querySelector(".cash b");
  const start = performance.now();
  if (to > from) statusEl.querySelector(".cash").insertAdjacentHTML("beforeend", `${coin("land")}<span class="led">+${vnd(to - from)}</span>`);
  const tick = (now) => {
    const left = Math.max(0, 1 - (now - start) / 800);
    el.textContent = vnd(to - Math.round(((to - from) * left ** 3) / 1000) * 1000);
    if (left && el.isConnected) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Gọi sau mỗi hành động: đổi giờ trong ngày, ai có mặt trong xóm, và chữ trên màn hình
function syncWorld() {
  if (run) Jobs.check();
  if (!run?.scene) setMood();
  if (!World.ok) return;
  hudEl.hidden = !run || run.over;
  if (!run) return void (shownMoney = null);
  const g = run.game;
  if (!run.scene) {
    const hunt = Tro.on(), time = hunt ? "chieu" : run.intro ? "khuya" : timeOf(g);
    if (World.time !== time) World.setTime(time);
    const away = run.seen.filter((d) => d.face && !g.cases[d.id].outcome).map((d) => d.face.who);
    for (const p of ["khang", "vy", "quan", "linh"]) World.cast[p].g.visible = !g.gone.includes(p) && !(p === "linh" && away.includes("linh"));
    World.deskPhone.visible = !!run.intro && !hunt;
    World.setRain(isRainy(g));
    World.nest.showTime(clockOf(g));
    World.odd(Shift.on ? (Shift.sticker ? "qr" : null) : oddNow(g) ?? (oddIsReal(g) && timeOf(g) !== "khuya" ? "quayqua" : null)); // bàn thật thì ghé xong vẫn còn đó
    World.keepsakes(g.keeps);
    World.dogWear(run.fun.abiDo ?? "");
    World.wardrobe(g.week ?? 0);
    const inFair = Fair.sync(); // gọi cả khi đang trong ca, để dọn sân
    Stage.sync();
    Jobs.sync();
    Nha.sync();
    Bac.sync();
    Tro.sync();
    World.mark(hunt ? Tro.marks() : Jobs.on ? Jobs.marks() : Shift.on || run.intro ? [] : [...helpers(), ...inFair, ...Nha.marks()], Jobs.on || Shift.on || run.intro ? [] : Nha.news());
  }
  const unread = run.unread.length + (run.momReady ? 1 : 0);
  document.getElementById("take").hidden = run.intro && !Tro.on(); // đêm đầu điện thoại còn nằm trên bàn
  statusEl.innerHTML = `<p class="cash"><b>${vnd(g.money)}</b></p><p class="when"><span>${g.mode === "long" ? weekName(g) : "Một tuần dồn dập"}</span> <span>${Tro.on() ? huntClock() : run.intro ? "9 giờ tối" : Stage.on ? Stage.clock : Shift.on ? `${Shift.clock}, đang trong ca` : now()}</span></p>${Tro.on() ? "" : slotsBar()}${run.intro || !g.spent ? "" : `<p class="pocket ${pocketLeft(g) < 20000 ? "low" : ""}">Tiêu vặt tuần này còn ${vnd(pocketLeft(g))}</p>`}${Tro.on() ? "" : Stage.hud()}`;
  if (!run.intro && !Stage.on && !Shift.on) drawClock();
  if (!phoneIsOn()) {
    countMoney(shownMoney, g.money);
    shownMoney = g.money;
  }
  drawGoal();
  const banners = run.intro || Shift.on || Stage.on ? "" : notices().slice(0, 1).map(noticeRow).join("");
  if (banners !== syncWorld.banners) bannersEl.innerHTML = syncWorld.banners = banners; // vẽ lại khi có tin mới thôi, để thông báo không rơi xuống hoài
  document.getElementById("take").dataset.count = unread || "";
}

// ---------- Bấm vào đồ vật trong xóm ----------

let aimed = null;
function setAim(thing) {
  aimed = thing;
  useEl.hidden = !thing;
  useEl.classList.toggle("low", thing?.act === "bikeOff"); // đang đạp xe thì nút nằm dưới, khỏi che đường
  if (thing) useEl.innerHTML = `${isTouch ? "" : "<kbd>E</kbd>"}${World.moves.closing(thing) || (typeof thing.label === "function" ? thing.label() : thing.label)}`;
}
function use(thing = aimed) {
  if (!thing || !canWalk()) return;
  if (Mini.has(thing)) return Mini.start(thing);
  const shut = World.moves.closing(thing);
  World.moves.play(thing);
  if (!shut) act(thing.act, thing.arg);
  if (aimed === thing) setAim(thing); // mở rồi thì nút đổi thành đóng
}

if (World.ok) {
  const idle = () => !run.intro && !Shift.on && !run.scene;
  const here = (p) => () => idle() && World.cast[p].g.visible;
  World.thing("Nghe điện thoại", [-4.42, 0.7, 17.68], [0.7, 0.5, 0.7], "dayOneCall", "", () => !!run.intro && !Tro.on());
  World.thing("Nói chuyện với Khang", [-6.2, 0, 20.9], [0.7, 1.4, 0.8], "talkTo", "khang", here("khang"));
  World.thing("Nói chuyện với chị Trúc", [7.2, 0, 13.2], [0.8, 1.8, 0.8], "talkTo", "vy", here("vy"));
  World.thing("Nói chuyện với Quân", [-12.1, 0, 50.5], [0.7, 1.8, 0.7], "talkTo", "quan", here("quan"));
  World.thing("Nói chuyện với Linh", [1.35, 0, 28.5], [0.7, 1.4, 0.7], "talkTo", "linh", here("linh"));
  World.thing("Nói chuyện với bác chủ trọ", [-1.75, 0, 25.8], [0.7, 1.4, 0.7], "talkTo", "bac", idle);
  World.thing("Hỏi phòng đào tạo", [-5.05, 0.9, 51.4], [1.4, 1.3, 0.7], "talkTo", "school", idle);
  World.thing(() => `Đứng quầy một ca, 4 tiếng, ${vnd(payNow(run.game))}`, [5.6, 0, 10.9], [0.8, 1.35, 3.4], "askShift", "", () => idle() && run.game.job === "cafe" && canWork(run.game));
  World.thing("Ngủ", [-6.55, 0.3, 18.2], [1.1, 0.6, 2.1], "sleep", "", idle);
  World.thing("Xem hóa đơn trên tủ lạnh", [-6.85, 0, 22.55], [0.6, 1.3, 0.6], "lookAt", "tuLanh", idle);
  World.thing("Xem lịch", [-5.6, 1.4, 17.1], [0.5, 0.7, 0.1], "lookAt", "lich", idle);
  World.thing("Đọc bảng thông báo", [-13.6, 0.9, 51.35], [1.7, 1.2, 0.3], "board", "", idle);
  World.thing(() => (World.door ? "Đóng cửa" : "Mở cửa"), [-2.9, 0.6, 22.15], [1, 1.1, 0.3], "door", "", () => idle() && run.game.home === "hem" && World.door);
  World.thing(() => (World.door ? "Đóng cửa" : "Mở cửa"), [-2.4, 0, 21.8], [0.25, 2.1, 1], "door", "", () => idle() && run.game.home === "hem" && !World.door);
  for (const [kind, o] of Object.entries(World.ODDS)) World.thing(o.label, o.at, o.size, "lookOdd", kind, () => idle() && oddNow(run.game) === kind);
  for (const [p, o] of Object.entries(World.KEEPSAKES)) World.thing(o.label, o.at, o.size, "lookKeep", p, () => idle() && (p === "me" || run.game.keeps.includes(p)));
  Shift.things();
}

// ---------- Bàn phím và chuột ----------

// Unikey, EVKey bật kiểu Telex thì phím W tới đây thành chữ "ư" không kèm mã phím. Nhìn dấu để đoán lại phím đã bấm.
const guessed = new Map(); // phím đoán được, và lúc đoán
function keyOf(e) {
  if (e.code) return e.code;
  const [letter, ...marks] = e.key.toLowerCase().normalize("NFD");
  if (!letter || e.key.length > 1) return "";
  if (!keyOf.told) toast("Bộ gõ tiếng Việt đang bật nên phím đi có thể bị khựng. Tắt nó (thường là Ctrl + Shift), hoặc đi bằng phím mũi tên.");
  keyOf.told = true;
  const code = marks.includes("\u0301") ? "KeyS" : marks.includes("\u0300") ? "KeyF" : marks.includes("\u031b") || marks.includes("\u0306") ? "KeyW" : letter === "đ" ? "KeyD" : "Key" + letter.toUpperCase();
  guessed.set(code, e.timeStamp);
  return code;
}
// Nhả phím thì mã phím luôn đúng. Đoán sai, hoặc một lần bấm ra nhiều chữ, thì bỏ luôn những phím đoán kèm để khỏi bị đi hoài.
function releaseKey(e) {
  const { keys } = World.input;
  const at = guessed.get(e.code), wrong = at === undefined && !keys.has(e.code);
  keys.delete(e.code);
  for (const [code, time] of guessed) if (wrong || Math.abs(time - at) < 40) keys.delete(code), guessed.delete(code);
}

const hop = () => (World.jump(), Guide.saw("jump"));
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && run && !isPaused()) {
    e.preventDefault(); // không thì chính phím Esc này đóng luôn hộp vừa mở
    return pause();
  }
  if (!run || isPaused() || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (Fair.showing) {
    if (/^(Enter| |e|1)$/i.test(e.key)) e.preventDefault(), e.repeat || act("cardClose");
    return;
  }
  if (isTalking()) {
    const choice = talkEl.querySelectorAll("button")[Number(e.key) - 1];
    if (choice) choice.click();
    return;
  }
  const code = keyOf(e);
  // Đang giữ Ctrl để ngồi mà bấm phím đi thì đừng để trình duyệt hiểu là lưu trang, đánh dấu trang
  if (e.ctrlKey && canWalk() && /^(Key[WASDEFQC]|Space)$/.test(code)) e.preventDefault();
  if (code === "KeyF" && !e.repeat) return act("togglePhone");
  if (code === "KeyH" && !e.repeat) return act("toggle", "guide");
  if (!canWalk()) return;
  if (code === "KeyE" && !e.repeat) return use();
  if (code === "KeyQ" && !e.repeat) return act("callAbi");
  if ((e.key === "Control" || code === "KeyC") && !e.repeat) return (sat = { at: e.timeStamp, was: World.sitting }), World.sit();
  if (code === "Space") {
    e.preventDefault(); // không thì phím cách bấm luôn cái nút vừa bấm lúc nãy
    return hop();
  }
  if (code.startsWith("Arrow")) e.preventDefault();
  if (code) World.input.keys.add(code);
});
addEventListener("keyup", (e) => {
  if (e.code && World.input) releaseKey(e);
  if (e.key !== "Control" && e.code !== "KeyC") return;
  // Bấm nhanh một cái thì ngồi luôn, bấm cái nữa mới đứng. Giữ phím thì buông ra là đứng.
  if (sat && !sat.was && e.timeStamp - sat.at > 350) World.sit(false);
  sat = null;
});
let sat = null; // đang giữ phím ngồi
// Ctrl + W là phím tắt đóng trang, game không chặn được. Đang giữ Ctrl để ngồi thì nhờ trình duyệt hỏi lại một câu trước khi đóng.
addEventListener("beforeunload", (e) => sat && run && e.preventDefault());
addEventListener("blur", () => (World.input?.keys.clear(), setTimeout(() => (sat = null), 500)));

worldEl.addEventListener("click", (e) => {
  if (isTouch || !canWalk()) return;
  if (document.pointerLockElement) return use();
  // Đang có con trỏ thì bấm thẳng vào người hay đồ vật được luôn, bấm chỗ trống thì nhìn tiếp
  const thing = freed && World.pick(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2));
  if (thing) use(thing);
  else lockMouse();
});
let lastMove = 0;
addEventListener("mousemove", (e) => {
  // Chrome thỉnh thoảng báo chuột nhảy vọt một phát. Tay người thì nhanh dần, nên cú vọt lẻ loi là hàng giả.
  const size = Math.hypot(e.movementX, e.movementY), jump = size > 150 && size > lastMove * 6;
  lastMove = size;
  if (jump) return;
  if (canWalk() && (document.pointerLockElement === worldEl || (e.buttons && e.target === worldEl && !isTouch))) World.look(e.movementX * 0.0024 * settings.speed, e.movementY * 0.0024 * settings.speed);
});
useEl.addEventListener("click", () => use());
document.getElementById("jump").addEventListener("pointerdown", () => canWalk() && hop());
document.getElementById("sit").addEventListener("pointerdown", () => canWalk() && World.sit());

// ---------- Màn cảm ứng: ngón trái đi, ngón phải nhìn, chạm vào đồ vật để bấm ----------

const fingers = new Map();
worldEl.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch" || !canWalk()) return;
  const moving = e.clientX < innerWidth * 0.5 && e.clientY > innerHeight * 0.45 && ![...fingers.values()].some((f) => f.moving);
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, at: e.timeStamp, moving });
  if (moving) {
    stickEl.style.left = e.clientX + "px";
    stickEl.style.top = e.clientY + "px";
    stickEl.classList.add("on");
  }
});
worldEl.addEventListener("pointermove", (e) => {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  if (f.moving) {
    const dx = e.clientX - f.x0, dy = e.clientY - f.y0;
    const k = Math.max(1, Math.hypot(dx, dy) / 48);
    World.input.stick = [dx / k / 48, dy / k / 48];
    stickEl.firstElementChild.style.transform = `translate(${dx / k}px, ${dy / k}px)`;
  } else if (canWalk()) {
    World.look((e.clientX - f.x) * 0.0052 * settings.speed, (e.clientY - f.y) * 0.0052 * settings.speed);
  }
  f.x = e.clientX;
  f.y = e.clientY;
});
function liftFinger(e) {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  fingers.delete(e.pointerId);
  if (f.moving) {
    World.input.stick = [0, 0];
    stickEl.classList.remove("on");
    stickEl.style.left = stickEl.style.top = ""; // về chỗ nghỉ ở góc trái
    stickEl.firstElementChild.style.transform = "";
  }
  const tapped = e.type === "pointerup" && e.timeStamp - f.at < 300 && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) < 12;
  if (tapped) use(World.pick(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)));
}
worldEl.addEventListener("pointerup", liftFinger);
worldEl.addEventListener("pointercancel", liftFinger);
