// Chạy phần chuyện: hai câu hỏi trước khi chuyển tiền, hỏi ngược kẻ gọi, chuyện riêng của mẹ và bạn bè, tấm thẻ cho gia đình, bài đo.
// Câu chữ nằm trong js/content/story.js, cách tính điểm nằm trong js/game/rules.js.

const Story = (() => {
  const { arcs, backtalk, mom, card, quiz } = STORY;

  // ---------- Đúng người không, chuyện có thật không ----------

  // Nhắc lại những gì chính người chơi đã biết, ngay trước khi tiền đi
  function beforePay(d) {
    if (!run.game.cases[d.id].known) return "Bạn chưa hỏi ai ngoài khung chat này.";
    return d.real ? "Bạn đã hỏi rồi, chuyện này có thật." : "Khoan. Bạn vừa hỏi ra chuyện này là lừa đảo mà?";
  }

  // Xem lại một vụ ở cuối ván: hai câu hỏi, và nơi nào hỏi một câu là ra
  const tickMark = (name, ok) => `<span class="${ok ? "yes" : ""}">${name}: <b>${ok ? "có" : "không"}</b></span>`;
  function replay(d) {
    const missed = missedCheck(run.game, d);
    const place = missed && (missed.who === "portal" ? "Cổng trường" : (people[missed.who] ?? places[missed.who]).name);
    return `<p class="two-asks">${tickMark("Đúng người", d.isThem)}${tickMark("Chuyện có thật", d.real || d.truth === "muon")}</p>
      ${missed ? `<div class="missed"><b>${missed.inPerson ? `Nếu bạn tới gặp ${place}` : `Nếu bạn hỏi ${place}`}</b><p>"${missed.reply}"</p></div>` : ""}`;
  }
  // Vụ tới bất chợt của ván nhanh, luôn là bản giả
  const endedArcs = () => Object.keys(run.game.story).filter((id) => arcs[id]?.any && run.game.story[id].end);
  function arcReview() {
    return endedArcs().map((id) => {
      const { end } = run.game.story[id], ok = !arcEnd(run.game, id, arcs).trap, check = Object.values(arcs[id].nodes).flat().find((c) => c.slots);
      return `<li class="${ok ? "right" : "wrong"}"><b>${threadName(id)}: chuyện giả, bạn quyết định ${ok ? "đúng" : "sai"}</b>
      <p class="small">"${arcs[id].open.find((l) => !l.image)}"</p><p class="two-asks">${tickMark("Đúng người", false)}${tickMark("Chuyện có thật", false)}</p>
      ${end === "vach" ? "" : `<div class="missed"><p>${check.fake.note}</p></div>`}<ul>${arcs[id].clues.map((c) => `<li>${c}</li>`).join("")}</ul></li>`;
    }).join("");
  }
  const arcResults = () => endedArcs().map((id) => `<li class="story">${avatar(id)}<b>${threadName(id)}</b><p>${arcEnd(run.game, id, arcs).news}</p>${run.game.story[id].bust ? `<p class="good">${arcs[id].bust}</p>` : ""}</li>`).join("");
  // Bao nhiêu vụ giả mà bạn nói trúng lý do: người khác giả danh, hay người thật đang bị lừa
  const readRight = () => run.seen.filter((d) => !d.real && run.game.cases[d.id].reason === (d.isThem ? "lua" : "sai")).length;

  // ---------- Hỏi ngược kẻ gọi ----------

  const cracks = () => Object.values(run.asked ?? {}).filter((x) => x === "good").length;
  function talkBack(step) {
    const a = backtalk.asks[step], did = run.asked?.[step];
    if (!a || did) return "";
    const list = [["good", a.good], ["bad", a.bad]].filter(([, text]) => text);
    if (step === 1) list.reverse(); // không để câu đúng nằm hoài một chỗ
    return `<div class="asks wide">${list.map(([id, text]) => button("askBack", text, `${step}:${id}`)).join("")}</div>`;
  }
  // Mặt nạ của hắn nứt thêm một đường sau mỗi câu hỏi trúng
  const LINES = ["M48 2l-7 21 12 9-8 15", "M98 40l-22 5-6 15-17 1", "M12 84l17-11 13 6 9-15"];
  function drawCracks() {
    const face = screenEl.querySelector(".face.stranger");
    face?.querySelector("svg")?.remove();
    if (cracks()) face?.insertAdjacentHTML("beforeend", `<svg class="cracks" viewBox="0 0 100 100" aria-hidden="true">${LINES.slice(0, cracks()).map((l) => `<path d="${l}"/>`).join("")}</svg>`);
  }

  // ---------- Chuyện riêng trong khung chat ----------

  const arcIn = (key) => openArcs(run.game).find((id) => arcs[id].who === key);
  function weekly() {
    const g = run.game;
    for (const id of newArcs(g, arcs)) {
      openArc(g, id, arcs);
      if (arcs[id].call) continue; // chuyện này tới bằng cuộc gọi, xem policeRing
      const lost = run.seen.filter((d) => !d.real && g.cases[d.id].paid).at(-1);
      const paid = g.story[g.lastTrap]?.paid ?? (lost ? g.cases[lost.id].paid : 0);
      for (const line of arcs[id].open) say(arcs[id].who, "them", line.image ? line : line.replace("{tien}", vnd(paid)));
    }
  }
  // Vụ tới bất chợt: qua mỗi buổi thì xem có ai nhắn tới không, và người đang chờ mà bạn im thì hối thêm một câu
  function tick() {
    const g = run?.game;
    if (!g || run.intro || run.scene || run.over || run.back || run.billDue) return;
    const now = g.week * 10 + stepOf(g), passed = run.tick !== now, quick = g.mode === "quick";
    if (!passed && !quick) return;
    run.tick = now;
    const lines = (passed ? openArcs(g) : []).filter((id) => arcs[id].any).map((id) => [id, hush(g, id, arcs)]).filter(([, line]) => line);
    const id = surprise(g, arcs);
    if (id && (quick || [arcs[id].hour, "khuya"].includes(timeOf(g)))) {
      openArc(g, id, arcs);
      lines.push(...arcs[id][g.story[id].again ? "again" : "open"].map((line) => [id, line]));
    }
    if (!lines.length) return;
    for (const [from, line] of lines) say(arcs[from].who, "them", line);
    newMessage();
    if (screenEl.querySelector(".home")) homeScreen();
  }
  // Hết tuần: chuyện nào bỏ lâu quá thì khép lại, chuyện nào vừa xong thì lên tin
  function close() {
    const g = run.game;
    lateArcs(g, arcs);
    for (const id of Object.keys(arcs)) {
      const s = g.story[id];
      if (s?.bust === 1) {
        s.bust = 2; // đã lên tin
        run.news.push(["feed", STORY.report.title, arcs[id].bust, "home", ""]);
      }
      if (!s?.end || s.told) continue;
      s.told = true;
      if (s.end === "bo" && !s.real) Fun.award("mat_lanh");
      run.news.push(["feed", arcs[id].title ?? `Chuyện của ${people[id].name}`, arcEnd(g, id, arcs).news, "home", ""]);
      if (arcs[id].clues && !s.real) Fair.caught(arcEnd(g, id, arcs).trap ? "mat" : "bao", arcs[id].title, arcEnd(g, id, arcs).news, arcs[id].clues);
      if (id === "congan" && !g.gone.includes("me")) {
        const safe = ["bao", "me"].includes(s.end) || told();
        addPoints(g, "me", safe ? 5 : -5);
        for (const text of safe ? arcs.congan.momSafe : arcs.congan.momHit) say("me", "them", text);
      }
    }
  }
  function panel(key) {
    const id = arcIn(key);
    const done = Object.keys(arcs).find((x) => arcs[x].who === key && canReport(run.game, x, arcs));
    if (done) return `<p class="small wide">${STORY.report.ask}</p>${button("report", STORY.report.yes, done, "check")}${button("letGo", STORY.report.no, done)}`;
    if (!id) return "";
    const g = run.game, list = arcChoices(g, id, arcs), poor = list.some((c) => payOf(g, c) > g.money);
    const hint = arcs[id].hints?.[g.story[id].at] ?? (poor ? `Ví bạn còn ${vnd(g.money)}, không đủ để chuyển.` : "");
    return `${hint ? `<p class="hint wide">${hint}</p>` : ""}${list.map((c, i) => button("arc", c.label ?? c.say, `${id}:${i}`, "wide", !canPick(g, c))).join("")}${arcs[id].ward && !g.story[id].ward ? button("wardGo", { kien: "Ra đồn công an phường hỏi, 20 phút", van: "Ra đồn công an phường hỏi, 20 phút", lien: "Ra nhà tổ dân phố hỏi, 20 phút" }[arcs[id].ward.who], arcs[id].ward.who, "wide") : ""}`;
  }
  const goal = () => {
    const id = openArcs(run.game).find((x) => run.unread.includes(arcs[x].who));
    return id && arcs[id].goal;
  };

  // ---------- Kết giữa chừng: chơi lại được từ ngay trước lúc bấm sai ----------

  // Lựa chọn này mà kết ván thì chép lại ván trước khi bấm. Ghi vào run.back sau khi bấm xong
  const before = (id, c) => (arcs[id].ends[c?.end]?.over ? JSON.stringify(run) : null);
  function overScreen(back, id) {
    if (back) Object.assign(run, { back, lostBy: id, scene: false });
    Sound.play("wrong");
    const [heading, text] = CONTENT.endings[arcEnd(run.game, run.lostBy, arcs).over];
    show(`<section class="page end"><h1 tabindex="-1">${heading}</h1><p class="lead">${text}</p>
      ${button("goBack", "Quay lại ngay trước lúc đó", "", "main")}${button("goEnd", "Kết thúc ván ở đây")}</section>`);
  }

  // ---------- Cuộc gọi công an giả, lúc hết tuần ----------

  const { congan } = arcs;
  const policeDue = () => openArcs(run.game).includes("congan");
  function policeRing() {
    const g = run.game;
    run.scene = true;
    Object.assign(g.story.congan, { at: "start", used: [] }); // thoát giữa chừng thì hắn gọi lại từ đầu
    onPowerOff = () => policeEnd("chan");
    vibrate();
    ring();
    Sound.scene({ time: "toi", rain: isRainy(g), place: "phong", mood: "cang" });
    if (World.ok) {
      World.odd(null);
      World.mark([]);
      World.setTime("toi");
      World.goTo("ban");
    }
    callScreen("", `${weekName(g)}, 8 giờ tối`, `<p>Một số di động lạ gọi tới.</p><div class="acts">${button("policeTalk", "Nghe máy", "", "main")}</div>`);
    clockEl.textContent = "20:00";
  }
  // lines: những câu hắn vừa nói. Cứ 15 giây bạn im lặng thì hắn dọa thêm một câu, hết bốn câu thì tự cúp
  function policeTalk(lines) {
    const g = run.game, { at } = g.story.congan, photo = congan.show[at];
    callScreen("", "Cuộc gọi đang diễn ra", `${photo ? `<div class="photo">${Photos.draw(photo)}<span>${photo.caption}</span></div>` : ""}${lines.map((l) => `<p class="say">${l}</p>`).join("")}
      <div class="acts">${arcChoices(g, "congan", arcs).map((c, i) => button("policeSay", c.label ?? c.say, i)).join("")}</div>`);
    clockEl.textContent = "20:00";
    clearInterval(pressure);
    let quiet = 0;
    pressure = setInterval(() => {
      if (isPaused() || ++quiet % 15) return;
      const threat = congan.threats[quiet / 15 - 1];
      if (!threat) return policeEnd("het");
      Sound.play("thunder");
      screenEl.querySelectorAll(".say").forEach((el, i) => el.toggleAttribute("hidden", i > 0));
      screenEl.querySelector(".say").textContent = threat;
    }, 1000);
  }
  function policeEnd(end) {
    const g = run.game;
    clearInterval(pressure);
    onPowerOff = null;
    if (!g.story.congan.end) endArc(g, "congan", end, arcs);
    run.scene = false;
    Sound.scene({ mood: "binh" });
    const { page: [heading, text], trap } = arcEnd(g, "congan", arcs);
    if (trap) Sound.play("wrong");
    show(`<section class="page"><h1 tabindex="-1">${heading}</h1><p>${text.replace("{tien}", vnd(g.story.congan.paid ?? 0))}</p><p class="lesson">${congan.lesson}</p>
      ${button("finishWeek", "Đi ngủ, mai tính tiếp", "", "main")}</section>`, "20:15");
  }

  // ---------- Mẹ ướm hỏi ----------

  const told = () => run.game.story.me?.end === "ke";
  const momAsks = () => run.game.mode === "long" && mom.months.includes(monthOf(run.game.week)) && !told();
  // next: xong cuộc gọi thì đi đâu
  function momCall(next, label, when = "Gọi lúc 9 giờ tối") {
    const again = !!run.game.story.me;
    callScreen("me", when, `<p class="say">${again ? mom.again : mom.ask}</p>${[["ke", mom.kind], ["im", mom.busy]].map(([id, text]) => button("momSay", text, `${id}:${next}:${label}`)).join("")}`);
    clockEl.textContent = "21:00";
  }

  function endScreen() {
    const [heading, text] = mom.end[told() ? "ke" : "im"];
    show(`<section class="page"><h1 tabindex="-1">${heading}</h1><p class="lead">${text}</p><p class="lesson">${mom.lesson}</p>
      ${button("card", "Làm thẻ cho nhà mình", "", "main")}${button("file", "Xem hồ sơ hắn viết về bạn")}</section>`, "21:00");
  }

  // ---------- Tấm thẻ ----------

  let question = "";
  function cardScreen() {
    question ||= Lang.t(card.asks[0]);
    show(`<section class="page card-page"><h1 tabindex="-1">${card.title}</h1><p>${card.intro}</p>
      <canvas id="card" width="1080" height="1080" role="img" aria-label="${card.head}"></canvas>
      <label for="card-ask"><b>Câu hỏi của nhà mình</b></label><input id="card-ask" maxlength="80" autocomplete="off">
      <div class="chips">${card.asks.map((a, i) => button("cardPick", a, i, "chip")).join("")}</div>
      <p class="small">${card.warn}</p>
      ${button("cardSend", "Gửi hoặc tải thẻ", "", "main")}${button("file", "Xem hồ sơ hắn viết về bạn")}</section>`);
    const input = screenEl.querySelector("#card-ask");
    input.value = question;
    input.oninput = () => {
      question = input.value;
      drawCard();
    };
    drawCard();
  }
  // Vẽ thẻ: tường hai màu của xóm trọ, câu hỏi nằm trong bong bóng chat
  function drawCard() {
    const cv = screenEl.querySelector("#card"), x = cv.getContext("2d"), W = 1080;
    const font = (size, weight = 700) => (x.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`);
    const lines = (text, max) => text.split(/\s+/).reduce((out, w) => {
      const next = out.at(-1) ? out.at(-1) + " " + w : w;
      if (x.measureText(next).width > max && out.at(-1)) out.push(w);
      else out[out.length - 1] = next;
      return out;
    }, [""]);
    const write = (text, y, size, color, weight, max = 900) => {
      font(size, weight);
      x.fillStyle = color;
      for (const line of lines(Lang.t(text), max)) x.fillText(line, W / 2, (y += size * 1.24));
      return y;
    };
    x.textAlign = "center";
    x.fillStyle = "#dbe8df", x.fillRect(0, 0, W, W);
    x.fillStyle = "#1f6356", x.fillRect(0, 760, W, 320);
    x.fillStyle = "#f6c445", x.fillRect(0, 748, W, 12);
    const y = write(card.head, 70, 70, "#123f37", 800, 960);
    write(card.body, y + 30, 42, "#10261f", 600);
    // Câu dài thì chữ nhỏ lại cho vừa bong bóng
    let size = 66;
    while (font(size), lines(question, 800).length > 3) size -= 4;
    const n = lines(question, 800).length, high = n * size * 1.24 + 90;
    x.fillStyle = "#fff", x.beginPath(), x.roundRect(90, 370, 900, high, 48), x.fill();
    x.beginPath(), x.moveTo(180, 365 + high), x.lineTo(170, 430 + high), x.lineTo(270, 365 + high), x.fill();
    write(question, 400, size, "#b3262f", 800, 800);
    write(card.foot, 800, 46, "#fff", 700);
    write("À lố", 990, 34, "#f6c445", 800);
  }
  async function sendCard() {
    const blob = await new Promise((done) => screenEl.querySelector("#card").toBlob(done, "image/png"));
    const file = new File([blob], "a-lo.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {}); // bấm hủy thì thôi
    const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "a-lo.png" });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    toast("Đã tải thẻ về máy. Gửi cho nhà mình nha.");
  }

  // ---------- Bài đo trước và sau ----------

  const SAVE_QUIZ = "ting-ting-do";
  let test = null; // {set, picks, before}
  const score = (set, picks) => [quiz.sets[set].filter((m, i) => m.risky && picks[i] !== "lam").length, quiz.sets[set].filter((m, i) => !m.risky && picks[i] === "lam").length];
  function quizScreen() {
    const { set, picks } = test, i = picks.length, m = quiz.sets[set][i];
    show(`<section class="page quiz"><h1 tabindex="-1">${quiz.title}</h1><p class="small">Tin ${i + 1} trên ${quiz.sets[set].length}</p>
      <div class="quiz-msg"><b>${m.from}</b><p>${m.text}</p></div>
      ${Object.entries(quiz.picks).map(([id, text]) => button("quizPick", text, id)).join("")}
      ${test.before ? "" : button("title", "Thôi, về trang đầu", "", "plain")}</section>`);
  }
  function quizDone() {
    const now = score(test.set, test.picks), { before } = test;
    const all = store.get(SAVE_QUIZ) ?? [];
    all.push({ at: new Date().toISOString().slice(0, 10), before, after: now });
    store.set(SAVE_QUIZ, all.slice(-200));
    run.quiz = null;
    const sum = (key, i) => (all.reduce((n, x) => n + x[key][i], 0) / all.length).toFixed(1).replace(".0", "");
    const bar = (name, a, b, max) => `<li><span>${name}</span><span class="dots">${dots(a, max)}<i>thành</i>${dots(b, max)}</span></li>`;
    const dots = (n, max) => `<em aria-label="${n} trên ${max}">${Array.from({ length: max }, (_, i) => `<u class="${i < n ? "on" : ""}"></u>`).join("")}</em>`;
    show(`<section class="page quiz"><h1 tabindex="-1">Trước và sau khi chơi</h1>
      <ul class="rows">${bar("Tránh được tin nguy hiểm", before[0], now[0], 3)}${bar("Vẫn tin tin bình thường", before[1], now[1], 2)}</ul>
      <p>${now[1] < before[1] ? "Bạn bắt đầu nghi cả tin thật. Cẩn thận là hỏi lại một câu, không phải nghi hết mọi người." : now[0] > before[0] ? "Bạn tránh được nhiều tin nguy hiểm hơn, mà vẫn tin người thật." : "Điểm không đổi. Bài này chỉ có năm tin, nên đừng coi nó là điểm thi."}</p>
      <h2>Máy này đã có ${all.length} lượt đo</h2>
      <p>Tin nguy hiểm: trung bình ${sum("before", 0)} thành ${sum("after", 0)} trên 3. Tin bình thường: ${sum("before", 1)} thành ${sum("after", 1)} trên 2.</p>
      <p class="small">Chỉ lưu điểm trên máy này, không có tên ai.</p>
      ${button("title", "Về trang đầu", "", "main")}</section>`);
  }

  return {
    beforePay, replay, readRight, talkBack, drawCracks, cracks, weekly, close, panel, goal, momAsks, momCall, told, policeDue, policeRing, policeEnd, tick, overScreen, arcReview, arcResults,
    actions: {
      askBack(arg) {
        const [step, how] = arg.split(":");
        (run.asked ??= {})[step] = how;
        Sound.play(how === "good" ? "paper" : "thunder");
        // Câu trả lời thế chỗ những lời hắn vừa đọc, để không ai phải cuộn đi tìm
        const a = backtalk.asks[step], good = how === "good", talk = screenEl.querySelector(".talk");
        talk.querySelectorAll(":scope > .say, :scope > .crowd, .asks").forEach((el) => el.remove());
        talk.insertAdjacentHTML("afterbegin", `<p class="mine">${good ? a.good : a.bad}</p><p class="say">${good ? a.back : a.pull}</p>${good ? `<p class="crack">${a.crack} ${backtalk.count.replace("{n}", cracks())}</p>` : ""}`);
        screenEl.scrollTop = 0;
        drawCracks();
      },
      // Câu chốt: hắn hết đường trả lời
      askLast() {
        clearTimeout(callTimer);
        clearInterval(pressure);
        Sound.play("wrong");
        callScreen("", backtalk.hangNote, `<p class="say">${backtalk.hangUp}</p><div class="acts">${button("askWon", "Tắt máy luôn", "", "main")}</div>`);
        drawCracks();
        onPowerOff = () => endScene("asked");
      },
      askWon: () => endScene("asked"),
      policeTalk: () => policeTalk(congan.open),
      policeSay(i) {
        const back = before("congan", arcChoices(run.game, "congan", arcs)[i]);
        const c = pickArc(run.game, "congan", i, arcs);
        if (back) {
          clearInterval(pressure);
          onPowerOff = null;
          Sound.scene({ mood: "im" });
          return overScreen(back, "congan");
        }
        if (c?.end) return policeEnd(c.end);
        if (c) policeTalk(c.back);
      },
      arc(arg) {
        const [id, i] = arg.split(":"), key = arcs[id].who, g = run.game, had = g.money;
        const next = arcChoices(g, id, arcs)[i], back = before(id, next), paid = next && payOf(g, next);
        const c = pickArc(g, id, i, arcs);
        if (!c) return;
        if (back) return overScreen(back, id);
        say(key, "me", c.say);
        if (paid) say(key, "note", `Bạn đã chuyển ${vnd(paid)} cho ${threadName(key)}`);
        if (c.note) say(key, "note", c.note);
        const got = g.money - had + paid;
        if (got > 0) {
          say(key, "note", `Ting ting! +${vnd(got)}`);
          tingTing();
        }
        if (c.loan) say(key, "note", `Có khoản vay ${vnd(c.loan.each * c.loan.left)} đứng tên bạn. Mỗi tháng bạn bị trừ ${vnd(c.loan.each)}, trong ${c.loan.left} tháng.`);
        const enter = c.to ? arcs[id].enter?.[c.to]?.[g.story[id].real ? "real" : "fake"] ?? [] : [];
        const lines = [...c.back, ...enter], last = lines.at(-1), put = (t) => say(key, t.note ? "note" : "them", t.note ?? t);
        lines.slice(0, -1).forEach(put);
        tellGone();
        if (!last.note) return replyIn(key, last);
        put(last);
        threadApp(key);
      },
      report(id) {
        const { note, thanks, loan, from } = STORY.report, key = arcs[id].who, s = run.game.story[id];
        s.bust = 1;
        say(key, "note", note);
        replyIn(key, s.end === "no" ? [thanks, loan] : thanks, from);
      },
      letGo(id) {
        run.game.story[id].letGo = true;
        threadApp(arcs[id].who, true);
      },
      goBack() {
        const id = run.lostBy;
        run = loadRun(JSON.parse(run.back));
        if (id === "congan") policeRing();
        else threadApp(arcs[id].who);
      },
      goEnd() {
        run.back = null;
        endGame(arcEnd(run.game, run.lostBy, arcs).over);
      },
      // Gặp ngoài hẻm thì mở lại đúng khung chat đang nói dở
      talkArc(who) {
        endTalk();
        threadApp(who);
      },
      momNight() {
        ring();
        vibrate();
        momCall("eightMonths", "Tám tháng sau", mom.quick);
      },
      momSay(arg) {
        const [how, next, label] = arg.split(":"), g = run.game;
        if (how === "ke" && !told()) addPoints(g, "me", 10);
        g.story.me = { end: how };
        callScreen("me", "Đang nói chuyện", `${(how === "ke" ? [mom.told, mom.after] : [mom.hush]).map((t) => `<p class="say">${t}</p>`).join("")}${button(next, label, "", "main")}`);
      },
      momEnd: endScreen,
      card: cardScreen,
      cardPick(i) {
        question = screenEl.querySelector("#card-ask").value = Lang.t(card.asks[i]);
        drawCard();
      },
      cardSend: sendCard,
      startQuiz() {
        test = { set: Math.random() < 0.5 ? 0 : 1, picks: [] };
        quizScreen();
      },
      quizAgain() {
        test = { set: 1 - run.quiz.set, picks: [], before: run.quiz.score };
        quizScreen();
      },
      quizPick(id) {
        test.picks.push(id);
        if (test.picks.length < quiz.sets[test.set].length) return quizScreen();
        if (test.before) return quizDone();
        const { set, picks } = test;
        actions.startQuick();
        run.quiz = { set, score: score(set, picks) };
      },
    },
  };
})();
