// Đường năm nhất: năm chặng, việc phải làm trong mỗi chặng, và bốn sự kiện lớn mỗi cái chơi một kiểu.
// Nội dung nằm ở js/content/stages.js, luật nằm ở rules.js, cảnh dựng nằm ở js/world/stages.js.

const Stage = (() => {
  const here = () => stageOf(run.game, STAGES);
  const long = () => run?.game.mode === "long";
  // Chơi không có 3D thì không ra công viên được, nên việc ghé sự kiện coi như xong
  const isDone = (t) => taskDone(run.game, t) || (!World.ok && !!t.fair);
  const has = (id) => isDone(STAGES.flatMap((x) => x.tasks).find((t) => t.id === id));
  const months = (x) => [...new Set([monthOf(x.from), monthOf(x.to)])].map(calendarMonth);
  const monthText = (x) => `Tháng ${months(x).join(" và tháng ")}`;
  const weeksLeft = (x) => x.at - run.game.week;
  const soon = (x) => (weeksLeft(x) > 0 ? `còn ${weeksLeft(x)} tuần` : "cuối tuần này");

  // Nói chuyện: có 3D thì hiện khung nói, không thì hiện trong điện thoại
  function ask(who, text, options, name) {
    if (World.ok) return talk(who, text, options, name);
    const as = name ?? people[who]?.name ?? CONTENT.xom.names[who] ?? "";
    app(as, `${clockHtml()}<div class="lesson"><p>${text}</p>${options.map(([a, label, arg = ""], i) => button(a, label, arg, options.length < 2 && !i ? "main" : "")).join("")}</div>`, { back: "lich", cls: "event" });
    if (e) clockEl.textContent = { maqr: "21:00", soatve: "19:00", tet: "22:00" }[e.id] ?? clockEl.textContent;
    drawTimer();
  }
  const leave = () => (World.ok ? endTalk() : timeline());

  // Vừa xong một việc của chặng này
  function did(id, key) {
    if (!run || !noteTask(run.game, id, key, STAGES)) return;
    const t = here().tasks.find((x) => x.id === id);
    Sound.play("win");
    toast(`Xong việc: ${t.text}. ${t.gain}.`);
  }

  // ---------- Đường thời gian ----------

  const RESULT = { win: ["Làm tốt lắm", "ok"], half: ["Tạm ổn", "open"], lose: ["Chưa kịp", "bad"], skip: ["Đã bỏ qua", ""] };
  const taskRow = (t, x) => {
    const now = x === here(), ok = isDone(t), n = Math.min(taskCount(run.game, t), t.need ?? 1);
    return `<li class="${ok ? "ok" : ""}"><b>${t.text}${t.need > 1 && !ok ? ` <span>${n}/${t.need}</span>` : ""}</b><small>${t.gain}</small>${now && !ok ? button("stageGo", World.ok ? "Ra đó" : "Làm việc này", t.id) : ""}</li>`;
  };
  function timeline() {
    const g = run.game;
    if (!long()) return app("Lịch tuần này", `<ol class="year">${Fair.row(1)}</ol><p class="small">Chơi trọn 9 tháng thì có năm chặng, mỗi chặng một sự kiện lớn.</p>`);
    const cur = here();
    const rows = STAGES.map((x, i) => {
      const state = x === cur ? "now" : g.week > x.to ? "done" : "", end = g.big[x.id], [label, tone] = RESULT[end] ?? (state === "done" ? ["Đã qua", ""] : []);
      const fairs = state ? months(x).map((_, k) => monthOf(x.from) + k).filter((m) => m <= monthOf(g.week)).map(Fair.row).join("") : "";
      return `<li class="${state}"><i>${i + 1}</i><div>
        <h2>${x.name}</h2><p class="small">${monthText(x)}</p>
        ${state === "now" ? `<p>${x.lead}</p>` : ""}
        <div class="boss"><img src="${portrait(x.who)}" alt=""><p><b>${x.big}</b> <span class="${tone ?? "open"}">${label ?? (state === "now" ? soon(x) : "chưa tới")}</span>${state === "done" ? "" : `<small>${x.what}</small>`}</p></div>
        ${state === "now" && !end ? `<p class="need">Cần làm trước đó, mỗi việc cho một lợi thế:</p><ul class="todo">${x.tasks.map((t) => taskRow(t, x)).join("")}</ul>` : ""}
        ${fairs ? `<ul class="year">${fairs}</ul>` : ""}
      </div></li>`;
    }).join("");
    app("Đường năm nhất", `<ol class="way">${rows}</ol>`, { cls: "timeline" });
    screenEl.querySelector(".way > .now")?.scrollIntoView({ block: "start" });
  }

  // Góc trái màn hình: sự kiện lớn sắp tới và ba việc của chặng
  function hud() {
    if (!long() || run.intro || run.scene || Shift.on) return "";
    const x = here();
    if (run.game.big[x.id] || weeksLeft(x) < 0) return Nha.hud() && `<div class="quest">${Nha.hud()}</div>`;
    const main = Jobs.hud();
    return `<div class="quest">${Nha.hud()}${main ? `<p class="chinh">${main}</p>` : ""}<p><b>${x.big}</b> ${soon(x)}</p><ul>${x.tasks.map((t) => `<li class="${isDone(t) ? "ok" : ""}">${t.text}${t.need > 1 && !isDone(t) ? ` ${taskCount(run.game, t)}/${t.need}` : ""}</li>`).join("")}</ul></div>`;
  }

  // Thẻ mở chặng, thay cho thẻ đầu tháng
  function opens(week) {
    return STAGES.find((x) => x.from === week);
  }
  function chapter(x) {
    Fair.show("chapter stage", `<div><p class="steps" aria-hidden="true">${STAGES.map((y) => `<i class="${y.from < x.from ? "done" : y === x ? "now" : ""}"></i>`).join("")}</p>
      <h2 tabindex="-1">${x.name}</h2><p class="small">Chặng ${STAGES.indexOf(x) + 1} trên ${STAGES.length}. ${monthText(x)}</p><p class="lead">${x.lead}</p>
      <div class="when"><img src="${portrait(x.who)}" alt=""><p><b>${x.big}</b> ${x.what}</p></div>
      <p class="need">Cần làm trước đó, mỗi việc cho một lợi thế:</p><ul class="todo">${x.tasks.map((t) => `<li><b>${t.text}</b><small>${t.gain}</small></li>`).join("")}</ul>
      ${button("cardClose", "Bắt đầu chặng này", "", "main")}</div>`);
  }

  // Việc kế tiếp, nói gọn một dòng
  function goal() {
    if (e) return hint();
    if (!long()) return "";
    const g = run.game, x = here(), can = { quay: !g.job || canWork(g), hoc: g.classes > 0, ban: g.slots > 0, goime: false };
    const t = x.tasks.find((y) => y.go && !isDone(y) && (can[y.id] ?? true));
    if (t) return `${t.id === "quay" ? Jobs.go() : t.go}${t.need > 1 ? ` (${taskCount(g, t)}/${t.need})` : ""}${t.id === "hoc" ? `. ${Lessons.goal()}` : ""}`;
    return "";
  }
  // Truyện chính đang chờ việc gì thì chưa qua tuần được. Chơi không có 3D thì khỏi chờ
  const main = () => (World.ok && long() ? mainLeft(run.game, STAGES) : []);
  const holds = () => main().map((t) => t.text);
  const needsClass = () => main().some((t) => t.id === "hoc");
  // Hết việc của chặng: gợi ý chung, khỏi nhắc hoài chuyện đi học đi làm
  function rest() {
    const x = here(), g = run.game, free = [g.classes && "đi học", canWork(g) && "đi làm", g.slots && "rủ bạn đi chơi"].filter(Boolean);
    const wait = !g.big[x.id] && weeksLeft(x) >= 0 ? (weeksLeft(x) ? `Còn ${weeksLeft(x)} tuần tới ${x.big}. ` : `${x.big} là cuối tuần này. `) : "";
    const house = World.ok && Nha.count() < PLACES.length && "giúp nhà nào có dấu xanh";
    return `${wait}${free.length || house ? `Rảnh thì ${[...free, house].filter(Boolean).join(", ")}, hoặc về giường ngủ` : "Về phòng, tới giường ngủ"}`;
  }

  // ---------- Việc phải làm ----------

  const SPOT = { chao: "hem", ban: "tradda", ve: "dauhem", qua: "tiem", abi: "hem", hen: "tradda", dan: "truong" };
  const busy = () => !run || run.intro || run.scene || Shift.on;
  const tet = () => long() && here().id === "tet" && !busy();
  const wants = (id) => long() && !busy() && here().tasks.some((t) => t.id === id && !isDone(t));
  function buy(id, price, note, then) {
    if (!wants(id)) return leave();
    if (run.game.money < price) return ask("", `Thiếu tiền rồi, cần ${vnd(price)}.`, [["stageLeave", "Để bữa khác"]], note);
    move(run.game, -price, note);
    Sound.play("coin");
    then();
    did(id, "x");
  }

  // ---------- Khung chung của sự kiện lớn ----------

  let e = null; // sự kiện đang chơi: { id, left, all, ... }
  let ticker;
  const due = () => bigDue(run.game, STAGES);
  const stageById = (id) => STAGES.find((x) => x.id === id);

  // Tấm thẻ giới thiệu: chuyện gì, chơi sao, mình đang có lợi thế nào
  function ring() {
    const x = due();
    run.scene = true;
    if (World.ok) World.odd(null), World.mark([]);
    Sound.scene({ time: "toi", rain: false, place: "phong", mood: x.id === "tet" ? "binh" : "cang" });
    Fair.show("chapter stage event", `<div><h2 tabindex="-1">${x.big}</h2>
      <div class="when"><img src="${portrait(x.who)}" alt=""><p>${x.what}</p></div>
      <ol class="how">${x.how.map((line) => `<li>${line}</li>`).join("")}</ol>
      <ul class="todo">${x.tasks.map((t) => `<li class="${isDone(t) ? "ok" : "no"}"><b>${t.gain}</b><small>${isDone(t) ? "Có, nhờ" : "Chưa có, vì chưa"} ${t.text[0].toLowerCase() + t.text.slice(1)}</small></li>`).join("")}</ul>
      <div class="two">${button("cardClose", "Bắt đầu", "", "main")}${button("bigSkip", "Bỏ qua sự kiện này")}</div></div>`, () => PLAY[x.id](x));
  }
  function start(id, seconds, more) {
    e = { id, left: seconds, all: seconds, ...more };
    clearInterval(ticker);
    ticker = setInterval(tick, 250);
    Sound.scene({ time: "toi", rain: false, place: "hem", mood: id === "tet" ? "binh" : "cang" });
  }
  function tick() {
    if (!e || isPaused() || Fair.showing || fadeEl.classList.contains("on")) return;
    if (e.id === "taikhoan") return hackTick();
    if (!e.all || e.stop) return;
    const before = e.left;
    e.left = Math.max(0, e.left - 0.25);
    drawTimer();
    if (before > 15 && e.left <= 15) Sound.play("hurry");
    if (!e.left) (e.stop = true), Sound.play("wrong"), e.end();
  }
  const timerEl = document.getElementById("timer");
  const clockHtml = () => (e?.all ? `<div class="clockbar"><p><b></b><span></span></p><i><i></i></i></div>` : "");
  function drawTimer() {
    const on = !!e?.all;
    if (World.ok) timerEl.hidden = !on, document.body.classList.toggle("on-shift", on);
    if (!on) return;
    if (World.ok && !timerEl.firstChild) timerEl.innerHTML = "<p><b></b><span></span></p><i><i></i></i>";
    const el = World.ok ? timerEl : screenEl.querySelector(".clockbar"), part = e.left / e.all;
    if (!el) return;
    el.querySelector("b").textContent = `Còn ${Math.ceil(e.left)} giây`;
    el.querySelector("span").textContent = e.count();
    el.querySelector("i > i").style.transform = `scaleX(${part})`;
    el.classList.toggle("soon", part <= 0.5 && part > 0.25), el.classList.toggle("late", part <= 0.25);
  }
  // Bỏ ngang: về trang đầu giữa chừng thì tuần đó còn nguyên, lần sau chơi lại từ đầu
  function quit() {
    clearInterval(ticker);
    if (!e) return;
    e = null;
    drawTimer();
    if (World.ok) restore();
  }
  function restore() {
    World.stage(null);
    World.fair(null, {});
    for (const id of CREW) {
      const p = World.cast[id];
      if (!p.kept) continue;
      sendHome(id);
      Object.assign(p, p.kept, { fast: undefined, kept: null });
      if (!p.passer) p.g.visible = !/^khach|^dat$|^ut$|^mau$/.test(id); // mấy người này chỉ có mặt khi có ca hoặc có sự kiện
    }
  }
  // Xong sự kiện: tính điểm, đưa thẻ kết quả, rồi mới qua tuần
  function finish(grade, note, lost = []) {
    const x = stageById(e.id), money = endBig(run.game, x.id, grade, lost);
    quit();
    talkEl.hidden = true;
    if (World.ok) World.face(null);
    Sound.play(grade === "lose" ? "wrong" : "win");
    const cash = money ? ` ${money > 0 ? `Bạn được ${vnd(money)}.` : `Bạn mất ${vnd(-money)}.`}` : "";
    Fair.card({ who: x.who, end: grade, name: x.big, text: `${note} ${x[grade]}${cash}`, trick: x.trick, next: x.next, done: weekOver });
  }
  function weekOver() {
    run.scene = false;
    finishWeek();
  }
  const mixed = (list) => shuffle(list.map((x, i) => [x, i]), Math.random);

  // ---------- 1. Đêm săn mã giả ----------

  const FAKES = CODES.filter((x) => !x.real).length;
  const peeled = () => CODES.filter((x, i) => !x.real && e.seen[i] === "go").length;
  function hunt() {
    const seen = has("chao") ? { 2: "go", 4: "go" } : {};
    start("maqr", 70 + (has("clb") ? 20 : 0), { seen, count: () => `Đã gỡ ${peeled()}/${FAKES} mã giả`, end: huntOver });
    if (!World.ok) return codeScan(nextCode());
    fade("9 giờ tối, cả hẻm dọn hàng", () => {
      World.stage("ma").show(seen);
      World.setDoor(true), World.setTime("toi"), World.setRain(false), World.goTo("hem"), closePhone(), drawTimer();
      Fun.murmur(has("chao") ? "Bác với cô Ba gỡ giùm hai cái rồi đó. Còn lại con lo nha." : "Chạy lẹ đi con, dấu vàng trên bảng nào là chưa ai coi bảng đó.", "bac");
    });
  }
  const nextCode = () => CODES.findIndex((_, i) => !e.seen[i]);
  function codeScan(i) {
    const x = CODES[i];
    if (!x || !e) return;
    Sound.play("click");
    ask("", `Quét thử, máy hiện người nhận:<b class="payee">${x.ten}</b>${has("quay") ? `<span class="book">Sổ ghi tiệm này là <b>${x.dung}</b></span>` : ""}`, [["codePick", "Không phải tiệm, gỡ xuống", `${i}:go`], ["codePick", "Đúng tiệm, để yên", `${i}:yen`]], x.shop);
  }
  function codePick(arg) {
    const [i, how] = arg.split(":"), x = CODES[i], bad = x.real && how === "go";
    if (!e || e.stop) return;
    e.seen[i] = bad ? "yen" : how;
    if (bad) (e.left = Math.max(1, e.left - 8)), Sound.play("wrong"), Fun.murmur(`${x.oops} (mất 8 giây)`);
    else if (how === "go") Sound.play("paper"), Fun.murmur(x.say);
    if (World.ok) World.stage("ma").show(e.seen), endTalk();
    drawTimer();
    if (peeled() === FAKES) return (e.stop = true), void setTimeout(() => e?.id === "maqr" && huntOver(), World.ok ? 1800 : 300);
    if (World.ok) return;
    if (nextCode() >= 0) codeScan(nextCode());
    else huntOver();
  }
  function huntOver() {
    const n = peeled();
    finish(n === FAKES ? "win" : n >= 3 ? "half" : "lose", `Gỡ được ${n} trên ${FAKES} mã giả.`);
  }

  // ---------- 2. Soát vé đêm nhạc ----------

  const CREW = [...new Set(GUESTS_AT_GATE.map((x) => x.who))];
  const isReal = (x) => !x.khac && !x.dup;
  const paper = (t, title, cls = "") => `<dl class="ticket ${cls}"><dt class="top">${title}</dt>${TICKET_ROWS.map(([key, label]) => `<dt>${label}</dt><dd>${t[key]}</dd>`).join("")}<dd class="stamp">${t.dau}</dd></dl>`;
  function gate() {
    start("soatve", 100 + (has("chodo") ? 20 : 0), { i: -1, score: 0, used: [], lamp: has("hoc") ? 3 : 0, word: null, count: () => `Khách ${Math.min(e.i + 1, GUESTS_AT_GATE.length)}/${GUESTS_AT_GATE.length}`, end: gateOver });
    if (!World.ok) return nextGuest();
    fade("7 giờ tối, công viên bờ kênh", () => {
      World.fair("t12", { nhi: { at: [-14.1, 7.6, Math.PI], y: 0.35, doing: "play" } });
      for (const id of CREW) {
        const p = World.cast[id];
        p.kept = { patrol: p.patrol, running: p.running };
        Object.assign(p, { patrol: null, goal: null, doing: "stand", running: false, fast: 3.4 });
        p.g.visible = false;
      }
      People.dress(World.cast.mau, 3), delete portraits.mau;
      World.setTime("toi"), World.setRain(false), World.goTo("soatve"), closePhone();
      setTimeout(() => e?.id === "soatve" && nextGuest(), 700);
    });
  }
  function nextGuest() {
    const old = GUESTS_AT_GATE[e.i];
    e.i += 1;
    const x = GUESTS_AT_GATE[e.i];
    if (World.ok && old) {
      const id = old.who, inside = e.last;
      World.walkTo(id, inside ? -10.9 : -4.6, inside ? 1.6 : -1.9).then(() => World.cast[id].kept && (World.cast[id].g.visible = false));
    }
    if (!x) return (e.stop = true), gateOver();
    if (World.ok) {
      const p = World.cast[x.who];
      p.goal = null, p.g.position.set(-7.7, 0, -1.4), (p.g.visible = true), (p.doing = "stand");
      World.walkTo(x.who, -9.2, -1.3).then(() => p.kept && ((p.g.rotation.y = -Math.PI / 2), (p.doing = "show")));
    }
    gateCard();
  }
  function gateCard(torch = "") {
    const x = GUESTS_AT_GATE[e.i], t = { ...TICKET, so: x.so, ...x.khac };
    const word = e.word ? `<p class="verdict ${e.word[0] ? "ok" : "bad"}">${e.word[1]}</p>` : "";
    ask(x.who, `${word}<p class="says">${x.say}</p><div class="tickets">${paper({ ...TICKET, so: "3 chữ số" }, "Vé mẫu", "model")}${paper(t, "Vé của khách")}</div>
      <p class="small">Số vé đã vô: ${e.used.join(", ") || "chưa có ai"}</p>${torch && `<p class="verdict ${isReal(x) ? "ok" : "bad"}">${torch}</p>`}`,
      [["gateSay", "Mời vô", "vo"], ["gateSay", "Mời ra", "ra"], ...(e.lamp && !torch ? [["gateLamp", `Soi đèn, còn ${e.lamp} lần`]] : [])], x.as);
    drawTimer();
  }
  function gateSay(how) {
    if (!e || e.stop) return;
    const x = GUESTS_AT_GATE[e.i], real = isReal(x), let_in = how === "vo", right = real === let_in, first = x.as.split(",")[0];
    if (right) e.score += 1;
    Sound.play(right ? "tingshort" : "wrong");
    e.word = [right, right ? (real ? `${first}: "${x.ok}"` : `Bắt đúng vé giả. ${first}: "${x.no}"`) : real ? `Lộn rồi, vé của ${first} là vé thật.` : `Lọt một vé giả. ${x.why}`];
    if (let_in) e.used.push(x.so);
    e.last = let_in;
    nextGuest();
  }
  function gateOver() {
    const all = GUESTS_AT_GATE.length, slips = all - e.score, free = has("ban") ? 3 : 1;
    finish(slips <= free ? "win" : slips <= free + 3 ? "half" : "lose", `Soát đúng ${e.score} trên ${all} khách.`);
  }

  // ---------- 3. Tết về nhà ----------

  const family = () => (e.late ? ["me", "di"] : ["me", "di", "ngoai"]);
  const told = (who) => e.good.includes(who) || e.out.includes(who);
  const eat = [["homeNext", "Dạ"]];
  function goHome() {
    const late = !has("ve");
    start("tet", 0, { late, good: [], out: [], tried: {}, count: () => "" });
    const arrive = () => ask("me", late ? HOME.late : HOME.arrive, [["homeNext", late ? "Con xin lỗi mẹ" : "Con về rồi nè"]]);
    if (!World.ok) return arrive();
    fade(late ? "Xe dù chạy vòng vòng suốt đêm" : "Bốn tiếng xe đò, 29 Tết", () => {
      World.stage("nha");
      World.cast.ngoai.g.visible = !late;
      World.setRain(false), World.setTime("khuya"), World.goTo("que"), closePhone();
      Sound.scene({ time: "khuya", rain: false, place: "phong", mood: "am" });
      Film.play("veNha", arrive);
    });
  }
  function homeTalk(who, text) {
    const f = HOME.folks[who], asked = e.tried[who] ?? [];
    if (told(who)) return ask(who, e.good.includes(who) ? f.after : "Thôi ăn đi con, đồ ăn nguội hết rồi.", eat);
    ask(who, text ?? f.text, mixed(f.say).filter(([, i]) => !asked.includes(i)).map(([[label], i]) => ["homeSay", label, `${who}:${i}`]));
  }
  function homeSay(arg) {
    const [who, i] = arg.split(":"), [, right, back] = HOME.folks[who].say[i];
    if (right) return e.good.push(who), Sound.play("win"), ask(who, back, eat);
    Sound.play("wrong");
    // Có quà thì cả nhà đang vui, nói lỡ còn được nói lại một lần
    if (has("qua") && !e.tried[who]) return (e.tried[who] = [+i]), homeTalk(who, back);
    e.out.push(who);
    ask(who, back, eat);
  }
  function homeNext() {
    if (e.code) return homeEnd();
    const left = family().filter((who) => !told(who));
    if (!left.length) return homeCode(HOME.ask);
    if (World.ok) return endTalk();
    app("Mâm cơm nhà mình", `<div class="lesson"><p>${HOME.arrive}</p>${left.map((who) => button("homeTalk", `Hỏi thăm ${(people[who]?.name ?? CONTENT.xom.names[who]).toLowerCase()}`, who)).join("")}</div>`, { back: "homeNext", cls: "event" });
  }
  function homeCode(text) {
    ask("me", text, mixed(HOME.codes).filter(([, i]) => !e.tried.code?.includes(i)).map(([[label], i]) => ["homePick", label, i]));
  }
  function homePick(i) {
    const [, right, back] = HOME.codes[i];
    Sound.play(right ? "win" : "wrong");
    if (!right && has("qua") && !e.tried.code) return (e.tried.code = [+i]), homeCode(back);
    e.code = right ? "dung" : "sai";
    if (right) run.game.did.nha = ["x"]; // từ nay nhà mình có câu hỏi bí mật
    ask("me", back, [["homeNext", "Dạ, con nhớ rồi"]]);
  }
  function homeEnd() {
    if (e.stop) return homeOver();
    e.stop = true;
    ask(e.late ? "di" : "ngoai", HOME.eve, [["homeNext", "Chúc mừng năm mới"]]);
    if (World.ok) World.face(null), Object.assign(World.me, { yaw: 0, pitch: 0.42 }), World.stage("nha").boom(); // ngước lên coi pháo bông
  }
  function homeOver() {
    const n = e.good.length + (e.code === "dung" ? 1 : 0);
    finish(n === 4 ? "win" : n >= 2 ? "half" : "lose", `Dặn được ${e.good.length} trên 3 người${e.code === "dung" ? ", và có câu hỏi bí mật chung" : ""}.`);
  }

  // ---------- 4. Đêm mất tài khoản ----------

  const NEED = { khang: 24, linh: 32, vy: 42, quan: 52, di: 62 }; // mỗi người chần chừ được mấy giây
  const LOCK = 5;
  function hack() {
    const list = Object.keys(NEED).filter((who) => !run.game.gone.includes(who)).map((who) => ({ who, t: 0, end: "" }));
    start("taikhoan", 0, { list, delay: has("xuan") ? 8 : 0, lock: 0, call: null, count: () => "" });
    vibrate();
    Sound.play("message");
    if (World.ok) World.setTime("khuya"), World.goTo("ban");
    blackout();
  }
  const slow = () => (has("dan") ? 0.75 : 1) * (e.lock > LOCK ? 0.4 : 1);
  function blackout() {
    callScreen("", `${weekName(run.game)}, 11 giờ đêm`, `<p class="say">${HIJACK.open}</p>${has("xuan") ? `<p class="hint">Cô Út nhắn: "Con ơi, ai đó xài hình con nhắn cô nè. Coi lại lẹ đi con."</p>` : ""}<div class="acts">${button("hackList", "Coi hắn đang nhắn ai", "", "main")}</div>`, "Cảnh báo đăng nhập");
    clockEl.textContent = "23:00";
    e.stop = true; // đọc xong mới tính giờ
  }
  function hackList() {
    if (!e) return;
    e.stop = false;
    e.call = null;
    const locking = e.lock > 0 && e.lock <= LOCK;
    const rows = e.list.map(({ who, end, t }) => `<li class="${end}" data-who="${who}">${avatar(who)}<div><b>${people[who].name}</b><p>${end === "safe" ? "Đã biết đó là kẻ giả" : end === "lost" ? "Đã chuyển tiền cho hắn" : `"${HIJACK.folks[who].fake}"`}</p>${end ? "" : `<i class="meter"><i style="transform:scaleX(${t / NEED[who]})"></i></i>`}</div>${end ? "" : button("hackCall", "Gọi", who, "", locking)}</li>`).join("");
    app("Hắn đang nhắn bằng tên bạn", `<ul class="hack">${rows}</ul>${button("hackLock", e.lock > LOCK ? "Đã khóa tài khoản, hắn hết nhắn thêm" : locking ? "Đang khóa tài khoản" : `Khóa tài khoản, mất ${LOCK} giây`, "", "main", e.lock > 0)}<p class="small">Thanh chạy đầy là người đó bấm chuyển tiền.</p>`, { back: "hackList", cls: "event" });
  }
  function hackTick() {
    if (e.stop) return;
    hackCheck();
    if (e.delay > 0) return void (e.delay -= 0.25);
    if (e.lock > 0 && e.lock <= LOCK) {
      e.lock += 0.25;
      if (e.lock > LOCK) Sound.play("tingshort"), e.call || hackList();
    }
    for (const x of e.list) {
      if (x.end) continue;
      x.t += 0.25 * slow();
      const bar = screenEl.querySelector(`.hack [data-who="${x.who}"] .meter i`);
      if (bar) bar.style.transform = `scaleX(${Math.min(1, x.t / NEED[x.who])})`, bar.classList.toggle("late", x.t / NEED[x.who] > 0.7);
      if (x.t < NEED[x.who]) continue;
      x.end = "lost";
      Sound.play("wrong");
      if (e.call === x.who) hackSay(x.who, HIJACK.folks[x.who].lost);
      else toast(`${people[x.who].name} vừa chuyển tiền cho hắn.`), e.call || hackList();
    }
  }
  // Hết người đang chờ thì xong. Đang nghe máy ai thì nghe cho hết câu
  function hackCheck() {
    if (!e || e.stop || e.call || e.list.some((x) => !x.end)) return;
    e.stop = true;
    const lost = e.list.filter((x) => x.end === "lost").map((x) => x.who);
    setTimeout(() => e?.id === "taikhoan" && finish(!lost.length ? "win" : lost.length * 2 <= e.list.length ? "half" : "lose", `Giữ được ${e.list.length - lost.length} trên ${e.list.length} người.`, lost), 900);
  }
  const hackSay = (who, text, hint = "") => callScreen(who, "Đang nói chuyện", `${hint && `<p class="hint">${hint}</p>`}<p class="say">${text}</p><div class="acts">${button("hackList", "Cúp máy", "", "main")}</div>`);
  function hackCall(who, wrong = "", out = []) {
    const f = HIJACK.folks[who], x = e.list.find((y) => y.who === who);
    if (x.end) return hackList();
    e.call = who;
    // Đã hẹn câu hỏi từ trước thì nói một tiếng là tin
    if (run.game.did.hen?.includes(who) || (who === "di" && run.game.did.nha)) return (x.end = "safe"), Sound.play("win"), hackSay(who, f.safe, "Bạn đọc đúng câu đã hẹn từ trước.");
    const options = mixed(f.say).filter(([, i]) => !out.includes(i)).map(([label, i]) => button("hackAnswer", label, `${who}:${i}:${out.join(",")}`)).join("");
    callScreen(who, "Đang nói chuyện", `<p class="say">${wrong || f.ask}</p><div class="acts">${options}</div>`);
  }
  function hackAnswer(arg) {
    const [who, i, out] = arg.split(":"), x = e.list.find((y) => y.who === who);
    if (x.end) return hackList();
    if (i === "0") return (x.end = "safe"), Sound.play("win"), hackSay(who, HIJACK.folks[who].safe);
    Sound.play("wrong");
    x.t += 4;
    hackCall(who, `${HIJACK.wrong} ${HIJACK.folks[who].ask}`, [...out.split(",").filter(Boolean).map(Number), +i]);
  }

  const PLAY = { maqr: hunt, soatve: gate, tet: goHome, taikhoan: hack };

  function hint() {
    if (e.id === "maqr") {
      const left = nextCode() < 0;
      return left ? `Coi hết ${CODES.length} bảng rồi, vẫn còn ${FAKES - peeled()} mã giả lọt lưới. Quét lại thử` : "Tới bảng có dấu vàng, quét thử";
    }
    if (e.id === "tet") return `Lại hỏi thăm từng người trong mâm cơm (${family().filter(told).length}/${family().length})`;
    return "";
  }

  const actions = {
    lich: timeline,
    stageLeave: leave,
    // Từ đường thời gian đi thẳng tới chỗ làm việc đó
    stageGo(id) {
      const t = here().tasks.find((x) => x.id === id);
      if (t.fair) return t.fair.includes(fairMonth(run.game)) ? Fair.actions.goFair() : toast(`Sự kiện này mở ở công viên bờ kênh, tháng ${t.fair.map(calendarMonth).join(" và tháng ")}. Tới lúc đó game sẽ báo.`);
      if (id === "goime") return run.momReady ? phoneApp() : toast("Mẹ gọi vào tối đầu tháng. Thấy cuộc gọi thì nghe máy nha.");
      if (id === "quay" && !run.game.job) return Jobs.board();
      if (World.ok) return fade(id === "quay" ? "Tới chỗ làm" : t.go.split(",")[0], () => (closePhone(), World.goTo(id === "hoc" ? Lessons.spot() : id === "quay" ? Jobs.seat() : SPOT[id])));
      const flat = { chao: messagesApp, ban: contactsApp, hoc: portalApp, ve: () => act("ticket"), qua: () => act("giftMom"), abi: () => act("leaveAbi"), dan: () => act("poster"), hen: () => ask("", "Hẹn với ai?", [...Object.keys(PACT).filter((p) => !run.game.gone.includes(p) && !run.game.did.hen?.includes(p)).map((p) => ["pact", people[p].name, p]), ["stageLeave", "Để sau"]], "Câu hỏi bí mật") };
      if (id !== "quay") return flat[id]();
      if (work(run.game)) did("quay", "x"), timeline();
      else toast("Tuần này hết buổi để đi làm rồi.");
    },
    // Chặng 3: vé xe, quà, gửi chó
    ticket: () => ask("", wants("ve") ? `Màn hình ghi: vé về quê ${vnd(TET.ticket)}, có hóa đơn, chọn ghế liền. Máy đang chiếu quảng cáo: "Đừng mua vé của người nói nhỏ."` : "Bạn có vé rồi. Máy chúc bạn thượng lộ bình an, giọng hơi rè.", [...(wants("ve") ? [["ticketPay", `Mua một vé, ${vnd(TET.ticket)}`]] : []), ["stageLeave", "Để sau"]], "Máy bán vé Tết"),
    ticketPay: () => buy("ve", TET.ticket, "Vé xe về quê", () => ask("", "Máy nhả ra một tấm vé còn ấm: ghế 12, cạnh cửa sổ thật, và một tờ hóa đơn dài hơn tấm vé.", [["stageLeave", "Cất vô ví"]], "Máy bán vé Tết")),
    giftMom: () => buy("qua", TET.gift, "Hộp bánh Tết cho mẹ", () => ask("habibo", "Habibo gói giấy đỏ, thắt nơ, viết thiệp luôn. Trong thiệp ghi: \"Chúc mẹ của bạn mình ăn Tết vui!\"", [["stageLeave", "Cảm ơn Habibo"]])),
    leaveAbi: () => { ask("bac", "Để Abi đó bác coi cho. Nó ngủ với bác, bác ngáy nó ngáy, khỏi ai phiền ai.", [["stageLeave", "Dạ con cảm ơn bác"]]); did("abi", "x"); },
    // Chặng 4: hẹn câu hỏi bí mật, dán cảnh báo
    pact(who) { ask(who, PACT[who], [["stageLeave", "Chốt vậy nha"]]); did("hen", who); },
    poster() { ask("", POSTER, [["stageLeave", "Xong"]], "Bảng thông báo"); Sound.play("paper"); did("dan", "x"); },
    bigSkip() {
      const x = due();
      Fair.hide();
      endBig(run.game, x.id, "skip");
      weekOver();
    },
    codeScan, codePick, gateSay,
    gateLamp() {
      const x = GUESTS_AT_GATE[e.i];
      e.lamp -= 1;
      Sound.play("click");
      gateCard(isReal(x) ? "Soi kỹ rồi: vé thật, khớp hết." : `Soi ra rồi: ${x.why}`);
    },
    homeTalk: (who) => homeTalk(who), homeSay, homeNext, homePick,
    hackList, hackCall: (who) => hackCall(who), hackAnswer,
    hackLock() { e.lock = 0.01; hackList(); },
  };

  if (World.ok) {
    const event = (id) => () => e?.id === id && !e.stop;
    CODES.forEach(({ shop, at: [x, z] }, i) => World.thing(`Quét mã ${shop}`, [x, 0.5, z], [0.6, 1.35, 0.7], "codeScan", i, () => event("maqr")() && e.seen[i] !== "go"));
    for (const [who, label] of [["me", "Hỏi thăm mẹ"], ["di", "Hỏi thăm dì"], ["ngoai", "Hỏi thăm ngoại"]]) World.movingThing(label, World.cast[who].g, 0.8, 1.5, "homeTalk", who, () => event("tet")() && World.cast[who].g.visible);
    World.thing("Mua vé xe về quê", [MAYVE[0], 0.2, MAYVE[1]], [1, 1.9, 0.75], "ticket", "", tet);
  }

  return {
    actions, did, wants, goal, rest, holds, needsClass, hud, chapter, opens, due, ring, quit,
    // Cảnh nào phải bày sẵn khi đi loanh quanh: máy bán vé Tết trong chặng 3
    sync: () => World.stage(long() && here().id === "tet" && !run.game.big.tet ? "ve" : null),
    get on() { return !!e; },
    get clock() { return { maqr: "9 giờ tối", soatve: "7 giờ tối", tet: "Đêm giao thừa", taikhoan: "11 giờ đêm" }[e.id]; },
  };
})();
