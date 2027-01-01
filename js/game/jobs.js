// Việc làm thêm và nhiệm vụ. Nội dung nằm ở js/content/jobs.js, tiền công và nhánh truyện tính ở rules.js.
// Ca cà phê chạy ở shift.js. File này lo thẻ chọn việc, ba ca còn lại (giao hàng, tiệm 11/7, dạy kèm), trang Nhiệm vụ và kết của từng nghề.

const Jobs = (() => {
  const { list, orders, door, goods, buyers, buySay, tricks, till, sheets, asks, quests, ends, path } = JOBS;
  Object.assign(STORY.arcs, JOBS.arcs);
  Object.assign(STORY.threadOf, JOBS.threads);

  const long = () => run?.game.mode === "long";
  const mine = () => list[run.game.job];
  const trial = () => run.game.week <= TRIAL;
  const pick = (from, n) => shuffle([...from], Math.random).slice(0, n);
  const roll = (from) => from[Math.floor(Math.random() * from.length)];
  const small = (name) => (/^(Habibo|Linh|Quân)/.test(name) ? name : name[0].toLowerCase() + name.slice(1));
  const nameOf = (who) => people[who]?.name ?? CONTENT.xom.names[who];

  // ---------- Chọn việc ----------

  function board() {
    if (!long() || run.intro || run.scene || Shift.on) return;
    if (run.game.job && !trial()) return questPage();
    talkEl.hidden = true;
    if (World.ok) speakUp(null); // máy quay thôi nhìn người vừa nói, hậu cảnh nét lại
    const rows = Object.entries(list).map(([id, x]) => `<li><img src="${portrait(x.boss)}" alt=""><div><h3>${x.name}</h3><p class="small">${x.at}</p><p>${x.play}</p><p class="small">${x.fit}</p></div>${id === run.game.job ? "<b>Đang làm</b>" : button("takeJob", "Chọn", id, "main")}</li>`).join("");
    Fair.show("chapter jobs", `<div><h2 tabindex="-1">Chọn việc làm thêm</h2>
      <p class="lead">Mỗi ca bốn tiếng, công ${vnd(RULES.shiftPay)}, cuối tháng lãnh. Trong tháng 9 còn đổi được, sang tháng 10 là làm tới hết năm nhất. Truyện chính và cái kết của bạn đi theo nghề này.</p>
      <ul>${rows}</ul>${button("cardClose", run.game.job ? "Thôi, làm chỗ cũ" : "Để nghĩ thêm")}</div>`);
  }
  function take(id) {
    const g = run.game, x = list[id];
    if (!long() || (g.job && !trial()) || g.job === id || !x) return;
    g.job = id;
    act("cardClose");
    say(x.boss, "them", x.hi);
    Sound.play("win");
    toast(`Bạn nhận việc: ${x.name}. ${x.at}.`);
    if (phoneIsOn()) homeScreen();
    syncWorld();
  }
  // Sáng đầu tuần mà chưa có việc thì hỏi lại
  const morning = () => long() && !run.game.job && run.game.week > 1 && !Fair.showing && board();
  // Mấy câu nói thêm được với chủ chỗ làm
  function offer(who) {
    if (!long()) return [];
    const g = run.game;
    if (!g.job) return !Object.values(list).some((x) => x.boss === who) ? [] : [["jobBoard", "Hỏi xin việc làm thêm"]];
    const boss = who === "na" ? "duyen" : who; // ngồi học là nhìn thấy Na trước, nên Na cũng mở ca được
    return mine().boss === boss && canWork(g) ? [["askShift", `${mine().ask}, 4 tiếng, ${vnd(payNow(g))}`]] : [];
  }

  // ---------- Khung chung của một ca ----------

  let j = null; // ca đang làm: { id, left, all, still, i, total, right, lost, tips, ... }
  let ticker;
  const SEEN = "ting-ting-nghe"; // những nghề đã qua ca tập sự
  const timerEl = document.getElementById("timer");

  function draw() {
    const on = !!j && !j.still;
    timerEl.hidden = !on;
    document.body.classList.toggle("on-shift", on);
    if (!on) return;
    if (!timerEl.querySelector("b")) timerEl.innerHTML = "<p><b></b><span></span></p><i><i></i></i>";
    const part = Math.max(0, j.left / j.all);
    timerEl.querySelector("b").textContent = Lang.t(`Còn ${Math.max(0, Math.ceil(j.left))} giây`);
    timerEl.querySelector("span").textContent = Lang.t(j.id === "ship" ? `Còn ${j.bags.length} gói` : j.id === "tiem" ? `Khách ${j.i + 1}/${j.total}` : `Bài ${j.i + 1}/${j.total}`);
    timerEl.querySelector("i > i").style.transform = `scaleX(${part})`;
    timerEl.className = part > 0.5 ? "" : part > 0.22 ? "soon" : "late";
  }
  function tick() {
    if (!j || j.still || isPaused() || fadeEl.classList.contains("on")) return;
    const before = j.left;
    j.left -= 0.25;
    if (before > 10 && j.left <= 10) Sound.play("hurry");
    draw();
    if (j.left <= 0) PLAY[j.id].late();
  }
  function ask() {
    const g = run.game, x = mine();
    if (g.job === "cafe") return null;
    if (!canWork(g)) return talk(x.boss, "Tháng này làm đủ ca rồi. Nghỉ đi, tháng sau tính tiếp.", [["endTalk", "Dạ"]]);
    talk(x.boss, `${x.brief}<br><span class="small">${x.play}</span>`, [["jobStart", "Vô ca"], ["jobFast", "Làm nhanh cho xong ca"], ["endTalk", "Để sau"]]);
  }
  function start() {
    const id = run.game.job, x = mine(), first = !(store.get(SEEN) ?? []).includes(id);
    if (!canWork(run.game) || !PLAY[id]) return;
    if (!World.ok) return actions.jobFast(); // không có cảnh 3D thì không có ai để đi tới
    j = { id, first, still: true, i: -1, right: 0, lost: 0, tips: 0, left: 1, all: 1 };
    PLAY[id].set();
    World.goTo(PLAY[id].spot);
    clearInterval(ticker);
    ticker = setInterval(tick, 250);
    talk(x.boss, first ? x.first : x.brief, [["jobGo", "Bắt đầu"]]);
    syncWorld();
  }
  const clock = (seconds) => Object.assign(j, { left: seconds, all: seconds, still: false });
  function quit() {
    if (!j) return;
    clearInterval(ticker);
    j = null;
    draw();
    for (const id of buyers.concat("ngoai")) sendHome(id), (World.cast[id].g.visible = false);
  }
  // Xong một lượt: ngưng đồng hồ, nói kết quả, rồi mời lượt sau
  function result(who, text, ok, lost = 0, name) {
    j.still = true;
    draw();
    if (ok) j.right += 1;
    else j.lost += lost;
    Sound.play(ok ? "tingshort" : "wrong");
    talk(who, text, [["jobGo", j.i + 1 < j.total ? "Tiếp theo" : "Hết ca"]], name);
    syncWorld();
  }
  function finish(note = "") {
    const { id, right, total, tips } = j, x = list[id], lost = Math.min(j.lost, 120000);
    quit();
    store.set(SEEN, [...new Set([...(store.get(SEEN) ?? []), id])]);
    worked(id, lost, tips);
    if (right === total) Fun.count("ca_dep");
    shiftOver(() => {
      World.goTo(x.seat);
      const money = [tips && `Khách cho thêm ${vnd(tips)}.`, lost && `Trừ ${vnd(lost)} vì mấy chỗ sai.`, bookLine()].filter(Boolean).join(" ");
      talk(x.boss, `${note ? note + " " : ""}Đúng ${right} trên ${total} ${x.unit}. ${right === total ? x.good : x.bad}<br>${money}`, [["endTalk", "Dạ, em về"]]);
    });
  }
  function worked(id, lost, tips) {
    work(run.game, lost, tips);
    Stage.did("quay", "x");
    Fun.count("ca");
    Fun.count("ca_" + id);
  }

  // ---------- Giao hàng: chạy trong xóm, so nhãn với lời khách ----------

  const label = (o) => `<span class="label"><b>${nameOf(o.to)}</b>${o.what}. ${o.cod ? `Thu hộ ${vnd(o.cod)}` : "Đã trả trước"}</span>`;
  const bagOf = (who) => j?.id === "ship" && j.bags.find((o) => o.to === who);
  function atDoor(who, called = false) {
    const o = bagOf(who);
    if (!o) return;
    talk(who, `${label(o)}${o.say}${called ? `<br><b>Kho nói:</b> ${o.rec}` : ""}`, [
      ["shipDo", o.cod ? door.giao.replace("{tiền}", vnd(o.cod)) : door.giao0, `${who}:giao`], ["shipDo", door.khoi, `${who}:khoi`], ["shipDo", door.tra, `${who}:tra`],
      ...(called ? [] : [["shipDo", door.goi, `${who}:goi`]]),
    ]);
  }
  function shipDo(arg) {
    const [who, what] = arg.split(":"), o = bagOf(who);
    if (!o) return;
    if (what === "goi") return (j.left -= 10), Sound.play("ring"), atDoor(who, true);
    const ok = what === o.right;
    j.bags = j.bags.filter((b) => b !== o);
    ok ? ((j.right += 1), (j.tips += 10000)) : (j.lost += 40000);
    Sound.play(ok ? "tingshort" : "wrong");
    if (!j.bags.length) j.still = true;
    draw();
    talk(who, ok ? o.win : (o.lose ?? "Nhãn ghi một đằng, bạn làm một nẻo. Khách gọi về kho hỏi."), [j.bags.length ? ["endTalk", "Chạy tiếp"] : ["jobDone", "Hết hàng, về kho"]], ok ? "Giao đúng" : "Chưa đúng");
    syncWorld();
  }

  // ---------- Tiệm 11/7: thối tiền và mấy vị khách lạ ----------

  const CASH = [200000, 100000, 50000, 20000, 10000, 5000, 2000, 1000];
  function basket(fake) {
    const items = pick(goods, 2 + Math.floor(Math.random() * 2)), sum = items.reduce((n, x) => n + x[1], 0);
    return { who: roll(buyers), items, sum, fake, note: fake ? roll([200000, 500000]) : roll([50000, 100000, 200000].filter((n) => n > sum)), say: roll(buySay) };
  }
  function buyer(who) {
    for (const id of buyers.concat("ngoai")) World.cast[id].g.visible = false;
    const p = World.cast[who];
    if (!p) return;
    p.g.position.set(17.75, 0, 34.7), (p.g.rotation.y = -Math.PI / 2), (p.g.visible = true);
    Object.assign(p, { doing: "stand", goal: null, walking: false });
  }
  function showTill(note = "") {
    const r = j.now;
    talk(r.who, `${r.say} <span class="till">${r.items.map(([name, price]) => `<span>${name}<i>${vnd(price)}</i></span>`).join("")}<span class="sum">Cộng<i>${vnd(r.sum)}</i></span><span>Khách đưa tờ<i>${vnd(r.note)}</i></span><span class="thoi">Bạn đang thối<i>${vnd(j.give)}</i></span></span>${note ? `<em>${note}</em>` : ""}`, [
      ...CASH.map((n) => ["tillAdd", `${n / 1000}K`, n]), ["tillClear", "Đếm lại"], ["tillLamp", "Soi đèn tờ tiền"], ["tillSwap", "Nhờ đổi tờ khác"], ["tillGive", "Đưa tiền thối"],
    ]);
    talkEl.classList.add("counter");
  }
  function tillGive() {
    const r = j.now, due = r.note - r.sum;
    if (r.fake) return result(r.who, till.ate.replace("{tiền}", vnd(r.note)), false, 40000);
    result(r.who, j.give === due ? till.ok : till.off.replace("{tiền}", vnd(due)), j.give === due, 15000);
  }
  // Chuyện lạ ở quầy và chuyện Na gặp trên mạng: cùng một kiểu, hai câu trả lời
  function strange(t, seen = false) {
    const who = t.who ?? "na", two = [["oddDo", t.good, "good"], ["oddDo", t.bad, "bad"]];
    talk(who, `${t.say}${seen ? `<br><b>Nhìn kỹ:</b> ${t.look}` : ""}`, [...(j.flip ? two.reverse() : two), ...(t.look && !seen ? [["oddLook", "Nhìn kỹ lại"]] : [])], t.name ?? nameOf(who));
  }

  const PLAY = {
    ship: {
      spot: "kho",
      set() {
        const open = orders.filter((o) => World.cast[o.to]?.g.visible && World.isUp(o.to));
        j.bags = shuffle([...pick(open.filter((o) => !o.hard), 1), ...pick(open.filter((o) => o.hard), 2)], Math.random);
        j.total = j.bags.length;
      },
      go() {
        clock(j.first ? 260 : 170);
        endTalk();
      },
      late() {
        const n = j.bags.length;
        j.lost += n * 20000;
        finish(`Hết giờ rồi, còn ${n} gói đem về kho.`);
      },
    },
    tiem: {
      spot: "quay117",
      set() {
        const buys = Array.from({ length: j.first ? 2 : 3 }, (_, i) => basket(i === 0));
        j.rounds = shuffle([...buys, ...pick(tricks, j.first ? 1 : 2)], Math.random);
        j.total = j.rounds.length;
      },
      go() {
        const r = (j.now = j.rounds[++j.i]);
        if (!r) return finish();
        j.give = 0;
        j.flip = Math.random() < 0.5;
        clock((r.items ? 50 : 40) * (j.first ? 2.5 : 1));
        buyer(r.who);
        r.items ? showTill() : strange(r);
      },
      late: () => result(j.now.who, "Khách đợi lâu quá, để đồ lại rồi đi.", false, 15000),
    },
    day: {
      spot: "nhana",
      set() {
        j.rounds = [...pick(sheets, j.first ? 2 : 4)];
        j.rounds.splice(1 + Math.floor(Math.random() * (j.rounds.length - 1)), 0, roll(asks));
        j.total = j.rounds.length;
      },
      go() {
        const r = (j.now = j.rounds[++j.i]);
        if (!r) return finish();
        j.flip = Math.random() < 0.5;
        clock(35 * (j.first ? 2.5 : 1));
        if (!r.lines) return strange(r);
        talk("na", `Bài của Na: <b>${r.title}</b>. Dòng nào sai vậy?`, r.lines.map((line, i) => ["sheetPick", line, i]));
      },
      late: () => result("na", "Hết giờ mất rồi. Na cắn bút chì, bài này để mai.", false, 10000),
    },
  };

  // Dòng chỉ việc và mấy người đang chờ hàng
  const goal = () => (j.id === "ship" ? `Giao cho: ${j.bags.map((o) => `${small(nameOf(o.to))} (${o.where})`).join(", ")}` : mine().play);
  const marks = () => (j.id === "ship" ? j.bags.map((o) => o.to) : []);

  // ---------- Nhiệm vụ ----------

  const chapters = () => Object.keys(JOBS.arcs).filter((id) => JOBS.arcs[id].job === run.game.job);
  const has = (q) => { const v = run.fun[q.count]; return Math.min(q.need, Array.isArray(v) ? v.length : v ?? 0); };
  const isDone = (q) => run.game.quests.includes(q.id);
  // Gọi sau mỗi hành động: nhiệm vụ phụ nào vừa đủ thì thưởng liền
  function check() {
    if (!long() || run.intro) return;
    for (const q of quests) {
      if (isDone(q) || has(q) < q.need) continue;
      run.game.quests.push(q.id);
      move(run.game, q.money, `Nhiệm vụ phụ: ${q.name}`);
      Sound.play("win");
      toast(`Xong nhiệm vụ phụ: ${q.name}, +${vnd(q.money)}. ${q.done}`);
      if (quests.every(isDone)) Fun.award("viec_phu_het");
      else if (run.game.quests.length === 3) Fun.award("viec_phu_3");
    }
  }
  const PATH_TAG = { sang: "ok", im: "open", dinh: "bad" };
  const clues = () => Object.values(run.game.story).filter((x) => x.clue).length;
  function chapterRow(id) {
    const g = run.game, a = JOBS.arcs[id], s = g.story[id], now = s && !s.end;
    const text = s?.end ? arcEnd(g, id, STORY.arcs).news : now ? "Đang diễn ra. Coi tin nhắn, kiểm tra rồi hãy quyết." : g.week > a.week ? "Chương này bạn đã bỏ lỡ." : `Mở vào ${weekName({ week: a.week }).toLowerCase()}`;
    return `<li class="${now ? "now" : s?.end ? "done" : ""}"><i>${a.ch}</i><div><h2>${s ? a.title : `Chương ${a.ch}`}</h2><p>${text}</p>${now ? button("thread", "Mở tin nhắn", a.who, "main") : ""}</div></li>`;
  }
  function questPage() {
    const g = run.game, x = mine(), n = clues();
    const main = x
      ? `<div class="boss"><img src="${portrait(x.boss)}" alt=""><p><b>${x.name}</b><small>${x.at}</small></p></div><ol class="way">${chapters().map(chapterRow).join("")}</ol>${trial() ? button("jobBoard", "Đổi việc, chỉ trong tháng 9") : ""}
        <p class="small">${g.path ? `Bạn đang ở nhánh <b>${path[g.path]}</b>.` : n ? `Đang giữ ${n} bằng chứng. Tới chương 3 bạn có thêm một đường đi.` : "Giữ được bằng chứng ở chương 1 hoặc 2 thì chương 3 dễ thở hơn. Chương 3 quyết định cái kết."}</p>`
      : `<p>Chưa có việc làm thêm nên chưa có lương, truyện chính cũng chưa bắt đầu.</p>${button("jobBoard", "Chọn việc làm thêm", "", "main")}`;
    const side = quests.filter((q) => World.ok || q.id === "cakhia").sort((a, b) => isDone(a) - isDone(b)).map((q) => `<li class="${isDone(q) ? "ok" : ""}"><b>${q.name} <span>${isDone(q) ? "Xong" : `${has(q)}/${q.need}`}</span></b><small>${isDone(q) ? q.done : `${nameOf(q.who)} nhờ. ${q.text} Thưởng ${vnd(q.money)}.`}</small></li>`).join("");
    if (World.ok) openPhone();
    app("Nhiệm vụ", `<h2>Nhiệm vụ chính</h2>${main}${button("lich", "Xem năm chặng của năm nhất")}
      ${Bac.list()}${Nha.list()}<h2>Nhiệm vụ phụ, làm cũng được, không làm cũng được</h2><ul class="todo">${side}</ul><p class="small">Kết đã mở qua các ván: ${opened().length} trên 12.</p>`, { cls: "timeline quests" });
  }
  // Một dòng trong ô nhiệm vụ ở góc màn hình
  function hud() {
    if (!run.game.job) return "Truyện chính: chọn một việc làm thêm";
    const id = chapters().find((x) => run.game.story[x] && !run.game.story[x].end);
    if (id) return `Truyện chính: ${JOBS.arcs[id].title}`;
    const soon = chapters().find((x) => !run.game.story[x] && JOBS.arcs[x].week > run.game.week);
    return soon ? `Truyện chính: chương ${JOBS.arcs[soon].ch} mở vào ${weekName({ week: JOBS.arcs[soon].week }).toLowerCase()}` : "";
  }

  // ---------- Kết của từng nghề ----------

  const KEPT = "ting-ting-ket";
  const opened = () => store.get(KEPT) ?? [];
  // Danh sách kết đã mở, hiện dưới trang danh hiệu. Kết nào chưa mở thì chỉ thấy nghề
  const kept = () => `<h2>Kết đã mở, ${opened().length} trên 12</h2><ul class="awards">${Object.keys(ends).flatMap((id) => Object.keys(path).map((way) => opened().includes(`${id}-${way}`) ? `<li class="got"><b>${ends[id][way][0]}</b>${list[id].name}, nhánh ${path[way]}</li>` : `<li>${list[id].name}, nhánh ${path[way]}</li>`)).join("")}</ul>`;
  function ending() {
    const { job, path: way } = run.game;
    if (!long() || !ends[job]?.[way]) return null;
    const key = `${job}-${way}`;
    if (!opened().includes(key)) store.set(KEPT, [...opened(), key]);
    Fun.award("ket_" + way, true);
    if (opened().length >= 6) Fun.award("ket_6", true);
    const [title, text] = ends[job][way];
    return { title, text, tag: `${list[job].name}, nhánh ${path[way]}. Kết đã mở: ${opened().length} trên 12` };
  }

  // ---------- Đồ trong xóm: tờ rơi, chiếc dép ----------

  // x, y, z, hướng quay mặt
  const FLYERS = [[13.86, 1.45, 74.9, -Math.PI / 2], [35.42, 1.5, 54.6, Math.PI / 2], [41.59, 1.6, 71.9, -Math.PI / 2], [2.38, 1.32, 29.78, -Math.PI / 2], [-2.29, 1.5, 31.4, Math.PI / 2], [14.14, 1.45, 72.4, Math.PI / 2]];
  const SANDAL = [39.9, 0, 79.4];
  const free = () => long() && !run.intro && !run.scene && !Shift.on;
  const torn = (i) => (run.fun.roi ?? []).includes(i);
  let papers = [], sandal;
  function build() {
    const c = document.createElement("canvas").getContext("2d");
    Object.assign(c.canvas, { width: 256, height: 340 });
    (c.fillStyle = "#ffe066"), c.fillRect(0, 0, 256, 340);
    (c.fillStyle = "#c9242e"), c.fillRect(0, 0, 256, 118);
    c.textAlign = "center";
    const [head, ...rest] = JOBS.flyer, [a, b] = [head.split(" ").slice(0, 2).join(" "), head.split(" ").slice(2).join(" ")];
    (c.fillStyle = "#fff6c8"), (c.font = '800 44px "Segoe UI", sans-serif'), c.fillText(a, 128, 52), c.fillText(b, 128, 100);
    (c.fillStyle = "#2b1c14"), (c.font = '700 25px "Segoe UI", sans-serif'), rest.forEach((t, i) => c.fillText(t, 128, 165 + i * 40));
    (c.fillStyle = "#c9242e"), (c.font = '800 34px "Segoe UI", sans-serif'), c.fillText("0417 XXX XXX", 128, 275);
    for (let i = 0; i < 8; i++) (c.fillStyle = i % 2 ? "#ffd23a" : "#fff0a0"), c.fillRect(i * 32, 300, 30, 40); // mấy mẩu giấy xé lấy số
    const map = new THREE.CanvasTexture(c.canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const paper = new THREE.MeshStandardMaterial({ map, roughness: 0.9 }), shape = new THREE.PlaneGeometry(0.42, 0.56);
    papers = FLYERS.map(([x, y, z, turn], i) => {
      const m = new THREE.Mesh(shape, paper);
      m.position.set(x, y, z), m.rotation.set(0, turn, ((i * 5) % 7 - 3) * 0.02, "YXZ"), World.scene.add(m);
      const side = Math.abs(Math.sin(turn)) > 0.5;
      World.thing("Gỡ tờ rơi cho vay", [x, y - 0.35, z], side ? [0.24, 0.7, 0.6] : [0.6, 0.7, 0.24], "tearFlyer", i, () => free() && !torn(i));
      return m;
    });
    sandal = new THREE.Group();
    const blue = new THREE.MeshStandardMaterial({ color: "#2f78c4", roughness: 0.6 }), sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.17, 6, 14), blue);
    sole.rotation.x = Math.PI / 2, sole.scale.set(1, 1, 0.22), (sole.position.y = 0.014);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.011, 8, 18, Math.PI), blue);
    strap.position.set(0, 0.016, 0.045), sandal.add(sole, strap), sandal.position.set(...SANDAL), (sandal.rotation.y = 0.9), World.scene.add(sandal);
    World.thing("Nhặt chiếc dép trái màu xanh", SANDAL, [0.45, 0.3, 0.45], "findSandal", "", () => free() && !run.fun.dep);
    // Người nhận hàng: đang trong ca giao hàng mới hiện
    for (const o of orders) World.movingThing(`Giao hàng cho ${small(nameOf(o.to))}`, World.cast[o.to].g, 0.9, 1.75, "shipTo", o.to, () => !!bagOf(o.to) && !j.still);
  }
  function sync() {
    papers.forEach((m, i) => (m.visible = long() && !torn(i)));
    if (sandal) sandal.visible = long() && !run.fun.dep;
  }
  if (World.ok) build();

  const actions = {
    jobBoard: board, takeJob: take, quests: questPage, jobStart: start,
    jobGo: () => j && PLAY[j.id].go(),
    jobDone: () => j && finish(),
    jobFast() {
      const x = mine();
      if (!canWork(run.game)) return;
      worked(run.game.job, 0, 0);
      shiftOver(() => talk(x.boss, `Xong ca rồi. ${bookLine()}`, [["endTalk", "Dạ, em về"]]));
    },
    shipTo: (who) => atDoor(who), shipDo,
    tillAdd: (n) => ((j.give += Number(n)), Sound.play("click"), (talkEl.querySelector(".till .thoi i").textContent = vnd(j.give))),
    tillClear: () => ((j.give = 0), showTill()),
    tillLamp: () => ((j.left -= 3), showTill(j.now.fake ? till.fake : till.real)),
    tillSwap() {
      const r = j.now;
      if (r.fake) return result(r.who, till.swap, true);
      j.left -= 6;
      showTill(till.hurt);
    },
    tillGive,
    oddLook: () => ((j.left -= 3), strange(j.now, true)),
    oddDo: (how) => j && result(j.now.who ?? "na", j.now[how === "good" ? "win" : "lose"], how === "good", 50000, how === "good" ? "Xử lý đúng" : "Hớ rồi"),
    sheetPick(i) {
      const r = j.now, ok = Number(i) === r.bad;
      result("na", ok ? `Na hiểu rồi! ${r.why}` : `Dòng đó đúng mà. Sai ở dòng ${r.bad + 1}: ${r.why}`, ok, 10000);
    },
    tearFlyer(i) {
      if (torn(Number(i))) return;
      (run.fun.roi ??= []).push(Number(i));
      Sound.play("paper");
      Fun.count("toroi");
      Fun.murmur(`Gỡ được ${run.fun.roi.length} trên ${FLYERS.length} tờ. Số điện thoại trên đó toàn chữ X.`);
      syncWorld();
    },
    findSandal() {
      Fun.count("dep");
      Sound.play("squeak");
      Fun.murmur("Dép trái, màu xanh, có dấu răng của Abi. Khang mà thấy chắc mừng lắm.");
      syncWorld();
    },
  };
  return {
    actions, board, morning, offer, ask, quit, goal, marks, check, sync, hud, ending, kept, questPage,
    get on() { return !!j; },
    // Ca bốn tiếng: giao được mấy gói, xong mấy khách thì giờ trôi tới đó
    get clock() { return hhmm(clockOf(run.game) + 240 * (j.id === "ship" ? 1 - j.bags.length / (j.all0 ??= Math.max(1, j.bags.length)) : Math.max(0, j.i) / (j.total || 1))); },
    boss: () => mine()?.boss ?? "vy",
    seat: () => mine().seat,
    paid: () => mine()?.paid,
    go: () => mine()?.go ?? "Chưa có việc làm thêm nên chưa có lương. Mở điện thoại, vào Nhiệm vụ để chọn việc",
  };
})();
