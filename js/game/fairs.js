// Sự kiện mỗi tháng ở công viên bờ kênh: hỏi người, coi manh mối, rồi nói thẳng hoặc tin.
// Nội dung nằm ở js/content/fairs.js, luật nằm ở rules.js, cảnh dựng nằm ở js/world/park.js.
// Kèm hai thứ dùng chung cho cả năm: tấm thẻ lớn giữa màn hình (card, show), và từng dòng sự kiện tháng trong trang Đường năm nhất (row).

const Fair = (() => {
  const cardEl = document.getElementById("bigcard");
  const fairOf = (month) => FAIRS.find((f) => f.month === month);
  // Sự kiện đang mở, hoặc undefined. Khuya thì dọn, riêng ván nhanh chỉ có một tuần nên mở luôn
  function now() {
    const g = run?.game;
    return g && !run.intro && !Shift.on && World.ok && (g.mode === "quick" || timeOf(g) !== "khuya") ? fairOf(fairMonth(g)) : undefined;
  }
  const state = (f) => fairState(run.game, f);
  const left = (f) => !!state(f).end && !f.real; // hắn đi rồi
  let running = false; // đang diễn cảnh rượt đuổi

  // ---------- Người trong sân ----------

  const STANDS = { a: [-17.35, 7.35, Math.PI], b: [-11.75, 7.35, Math.PI] };
  const spot = (at = "a") => STANDS[at] ?? at;
  function folks(f) {
    const list = Object.fromEntries(f.folks.map((p) => [p.id, { at: spot(p.at), y: p.y, doing: p.doing, wear: p.wear }]));
    if (!left(f)) list[f.who] = { at: spot(f.at), doing: f.doing, wear: f.wear };
    if (f.month === 9) list.hau = { at: [-9.35, -0.35, -2.2], doing: "stand" };
    return list;
  }
  // Gọi mỗi lần màn hình đổi: dựng đúng gian hàng, gắn dấu vàng trên đầu người chưa hỏi
  function sync() {
    const f = now();
    if (!running) World.fair(f?.id ?? null, f && folks(f));
    if (!f || state(f).end || running) return [];
    return [f.who, ...f.folks.map((p) => p.id).filter((id) => !state(f).notes.includes(id))];
  }

  // ---------- Nói chuyện ----------

  const total = 3;
  const sources = (f) => [...f.folks.map((p) => [p.id, p.note]), ["look", f.look.note]];
  const met = () => FAIRS.some((f) => f.who === "mau" && !f.real && ["vach", "mat", "thoat"].includes(run.game.fairs[f.month]?.end));
  const count = (f) => `<br><span class="found">Manh mối: ${state(f).notes.length}/${total}</span>`;

  function main(f, text = f.open) {
    if (state(f).end) return talk(f.who, f.real ? f.good : "", [["endTalk", "Chào nha"]], f.as);
    const quen = f.who === "mau" && !f.real && met();
    talk(f.who, text, [
      ["fairJoin", f.join], ["fairAccuse", f.real ? "Khoan, chuyện này có thật không?" : "Khoan, chuyện này không đúng"],
      ...f.asks.map(([ask], i) => ["fairAsk", ask, i]), ...(quen ? [["fairAsk", "Nhìn anh quen quen...", "quen"]] : []),
      ["endTalk", "Để mình coi thêm đã"],
    ], f.as);
  }

  const actions = {
    // Đi thẳng tới công viên từ thông báo hay từ lịch
    goFair() {
      if (!now()) return toast("Giờ này công viên dọn rồi. Mai quay lại nha.");
      fade("Ra công viên bờ kênh", () => (closePhone(), World.goTo("congvien")));
    },
    fairTalk(id) {
      const f = now();
      if (!f || running) return;
      if (id === "hau") return talk("hau", state(f).end === "vach" ? "Bảy Màu ngồi trên phường, uống hết ba ly trà rồi mà chưa khai xong mấy cái tên." : "Chú canh cổng bữa nay. Nghe nói có người bán đề thi. Cháu thấy gì lạ thì cứ nói thẳng, chú đứng đây.", [["endTalk", "Dạ chú"]]);
      if (id === f.who) return main(f);
      const p = f.folks.find((x) => x.id === id);
      if (state(f).end) return talk(id, p.after, [["endTalk", "Chào nha"]], p.as);
      noteFair(run.game, f, id);
      talk(id, p.text + count(f), [["endTalk", "Cảm ơn nha"]], p.as);
    },
    fairLook() {
      const f = now(), { look } = f;
      noteFair(run.game, f, "look");
      Sound.play("paper");
      talk("", look.text + count(f), [["endTalk", "Mình nhớ rồi"]], look.name);
    },
    fairAsk(i) {
      const f = now();
      main(f, i === "quen" ? QUEN[f.month % QUEN.length] : f.asks[i][1]);
    },
    fairJoin() {
      const f = now(), poor = run.game.money < f.pay;
      if (poor) return main(f, "Thiếu tiền hả? Thôi về lấy thêm rồi ra đây, không ai giành đâu.");
      const end = joinFair(run.game, f);
      endTalk();
      Sound.play(end === "that" ? "win" : "wrong");
      result(f, end);
    },
    fairAccuse() {
      const f = now(), { notes } = state(f), list = sources(f).filter(([id]) => notes.includes(id));
      if (!list.length) return talk(f.who, "Ủa, không đúng chỗ nào? Nói có sách, mách có chứng nha.", [["endTalk", "Đi hỏi mấy người quanh đây đã"]], f.as);
      talk(f.who, "Không đúng chỗ nào, nói nghe coi?", [...list.map(([id, note]) => ["fairProof", note.say, id]), ["endTalk", "Để coi lại đã"]], f.as);
    },
    async fairProof(id) {
      const f = now(), note = sources(f).find(([x]) => x === id)[1], end = accuseFair(run.game, f, !!note.key);
      if (end === "khop") return main(f, "Thì đúng rồi đó! Giấy tờ ghi sao, mình làm y vậy. Bạn kỹ tính ghê, mình thích.");
      if (end === "truot") {
        Sound.play("wrong");
        return talk(f.who, note.miss, [["endTalk", "Nghe cũng... mà khoan, để tìm cái chắc hơn"]], f.as);
      }
      endTalk();
      if (end === "nham") return Sound.play("wrong"), result(f, end);
      const mine = run;
      running = true;
      World.face(f.who);
      World.cast[f.who].shock = 1e9;
      Fun.murmur(end === "vach" ? f.win : f.away, f.who, f.as);
      if (end === "vach") Sound.play("alarm");
      await wait(1500);
      const caught = f.month === 9 && end === "vach", ran = World.chase(f.who, caught);
      await wait(1500);
      if (end === "vach") Fun.murmur(caught ? "Đứng lại đó Bảy Màu! Chú chờ mày cả năm rồi." : "Bắt lấy ảnh! Abi, dí!", caught ? "hau" : "nhi");
      await (caught ? ran : wait(2100));
      if (run !== mine) return void (World.face(null), (World.cast[f.who].shock = 0), (running = false)); // vừa thoát ra trang đầu
      World.face(null);
      Sound.play(end === "vach" ? "win" : "wrong");
      result(f, end);
      await ran;
      World.cast[f.who].shock = 0;
      running = false;
      if (run) syncWorld();
    },
    // Đóng tấm thẻ
    cardClose() {
      const next = hide();
      next?.();
      lockMouse();
    },
  };
  const wait = (ms) => new Promise((done) => setTimeout(done, ms * (Fair.pace ?? 1)));

  // ---------- Tấm thẻ lớn ----------

  let after = null;
  const STAMP = { vach: ["Đã vạch mặt", "win"], that: ["Chuyện thật", "true"], mat: ["Mất tiền", "lose"], thoat: ["Hắn chuồn mất", "lose"], win: ["Làm tốt lắm", "win"], half: ["Tạm ổn", "true"], lose: ["Chưa kịp", "lose"], nham: ["Nghi oan", "lose"], bao: ["Đã chặn được", "win"] };
  // Hiện một tấm thẻ bất kỳ, đóng lại thì chạy done
  function show(cls, html, done = null) {
    if (document.pointerLockElement) document.exitPointerLock();
    after = done;
    cardEl.className = cls;
    cardEl.innerHTML = html;
    cardEl.hidden = false;
    cardEl.scrollTop = 0;
    cardEl.querySelector("h2").focus({ preventScroll: true });
  }
  function hide() {
    const next = after;
    cardEl.hidden = true;
    after = null;
    return next;
  }
  function card({ who, end, name, text, trick, next, tips, done }) {
    const [stamp, tone] = STAMP[end];
    show(tone, `<div><figure><img src="${portrait(LOOKS[who] ? who : "la")}" alt=""><figcaption>${stamp}</figcaption></figure>
      <div class="tell"><h2 tabindex="-1">${name}</h2><p>${text}</p>
      ${tips ? `<ul>${tips.map((c) => `<li>${c}</li>`).join("")}</ul>` : `<dl><dt>${end === "that" || end === "nham" ? "Chuyện này" : "Chiêu này"}</dt><dd>${trick}</dd><dt>Lần sau</dt><dd>${next}</dd></dl>`}
      ${button("cardClose", "Nhớ rồi", "", "main")}</div></div>`, done);
  }
  function result(f, end) {
    const st = state(f), n = unmasked(run.game);
    const text = { that: f.good, mat: f.lose, nham: f.nham, thoat: `"${f.away}" Hắn vừa nói vừa lùi, rồi mất hút.`, vach: `${n > 1 ? `Lại là Bảy Màu. Đây là lần thứ ${n} bạn lột mặt nạ hắn.` : "Tên thật của hắn là Bảy Màu, chuyên đổi tên đổi đồ." + (f.month === 9 ? "" : " Chắc sẽ còn gặp lại.")}` }[end]
      + (end === "mat" ? ` Bạn mất ${vnd(st.paid)}.` : "") + (st.back ? ` Hắn trả lại bạn ${vnd(st.back)}.` : "") + (f.month === 9 && end === "vach" ? " Lần này thì hắn hết chạy." : "");
    card({ who: f.who, end, name: f.as, text, trick: f.trick, next: f.next, done: syncWorld });
  }
  // Đầu mỗi tháng: tên chương và chuyện sắp tới
  function chapter() {
    const g = run.game, month = monthOf(g.week), f = fairOf(month);
    if (g.mode !== "long" || (g.week - 1) % 4 || run.chapter === month) return;
    run.chapter = month;
    const stage = Stage.opens(g.week);
    if (stage) return Film.play(stage.id, () => Stage.chapter(stage));
    show("chapter", `<div><p class="steps" aria-hidden="true">${FAIRS.map((x) => `<i class="${x.month < month ? "done" : x.month === month ? "now" : ""}"></i>`).join("")}</p>
      <h2 tabindex="-1">${monthName(month)}</h2><p class="lead">${f.intro}</p>
      ${World.ok ? `<p class="when"><b>${f.name}</b> Công viên bờ kênh, tuần ${fairOpens(month) + 1} và tuần ${fairOpens(month) + 2}</p>` : ""}
      ${button("cardClose", "Vô tháng mới", "", "main")}</div>`);
  }

  // Sáng đầu tuần: vụ lừa của tuần trước ngã ngũ ra sao, rồi mới tới tên tháng mới. Mỗi tuần nhiều nhất một thẻ, ưu tiên vụ mất tiền
  function morning() {
    const c = run.caught;
    run.caught = null;
    if (!c) return chapter();
    const show = () => card({ ...c, who: "la", done: chapter });
    Film.once(c.end === "mat" ? "sap" : "chan", show);
  }
  // Vụ giả vừa ngã ngũ. end: mat (mất tiền), bao (không mất gì)
  const caught = (end, name, text, tips) => (!run.caught || (end === "mat" && run.caught.end !== "mat")) && (run.caught = { end, name, text, tips });

  // ---------- Nhắc việc, tin tức, lịch ----------

  function weekly() {
    const g = run.game, f = World.ok && fairOf(fairMonth(g));
    if (f && !state(f).end) run.news.push(["lich", f.name, "Đang mở ở công viên bờ kênh. Bấm để ra đó", "goFair", ""]);
  }
  // Ván lưu từ bản cũ có thể lỡ nhiều tháng cùng lúc, chỉ báo tháng vừa rồi
  function close() {
    if (World.ok) for (const f of lateFairs(run.game, FAIRS)) if (f.month === monthOf(run.game.week - 1)) run.news.push(["feed", f.name, f.lo, "lich", ""]);
  }
  // Chưa ghé thì mời ra, đang đứng trong sân thì chỉ việc kế tiếp
  function goal() {
    const f = now();
    if (!f || state(f).end || running) return "";
    const n = state(f).notes.length;
    if (place !== "kenh") return n ? "" : `${f.name} đang mở ở công viên bờ kênh. Đi hết hẻm về phía kênh rồi quẹo trái`;
    if (n < total) return `${f.name}: hỏi chuyện người có dấu vàng, coi thử giấy tờ (${n}/${total} manh mối)`;
    return `Đủ manh mối rồi. Quay lại nói chuyện với ${f.as.split(",")[0]}, tin hay nói thẳng là tùy bạn`;
  }

  const RESULT = { vach: ["Đã vạch mặt", "ok"], that: ["Chuyện thật, đã góp vui", "ok"], mat: ["Bị lừa", "bad"], thoat: ["Hắn chuồn mất", "bad"], nham: ["Nghi oan người ta", "bad"], lo: ["Bỏ lỡ", ""] };
  function monthName(month) {
    return `Tháng ${calendarMonth(month)}`;
  }
  // Một dòng trong đường thời gian: tháng đó có sự kiện gì, mình xử lý lời nhờ ra sao
  function row(m) {
    const g = run.game, f = fairOf(m), long = g.mode === "long", month = long ? monthOf(Math.min(g.week, RULES.weeks)) : 1;
    const end = g.fairs[f.month]?.end, open = now() === f, [label, tone] = RESULT[end] ?? [open ? "Đang mở" : f.month < month || !World.ok ? "" : `Mở tuần ${fairOpens(f.month) + 1}`, open ? "open" : ""];
      const cases = run.seen.filter((d) => monthOf(g.cases[d.id].week) === f.month && g.cases[d.id].outcome), right = cases.filter((d) => (g.cases[d.id].outcome === "helped") === d.real).length;
      const tales = Object.keys(g.story).filter((id) => g.story[id].end && monthOf(g.story[id].week ?? 1) === f.month).map((id) => `${threadName(STORY.arcs[id].who)}: ${arcEnd(g, id, STORY.arcs).trap ? "dính bẫy" : "đã lo xong"}`);
      const more = [cases.length && `Xử lý đúng ${right} trên ${cases.length} lời nhờ`, ...tales].filter(Boolean);
      return `<li class="${f.month < month ? "done" : f.month === month ? "now" : ""}"><b>${long ? monthName(f.month) : "Tuần này"}</b>
        <div><p>${f.name}${label ? ` <span class="${tone}">${label}</span>` : ""}</p>${more.length ? `<p class="small">${more.join(". ")}</p>` : ""}
        ${open && !end ? button("goFair", "Ra công viên", "", "main") : ""}</div></li>`;
  }
  // Một dòng cho trang kết
  const recap = () => (World.ok ? `<li><span>Lột mặt nạ Bảy Màu</span><span>${unmasked(run.game)} trên ${FAIRS.filter((f) => !f.real).length} lần</span></li>` : "");

  if (World.ok) {
    const free = () => !!now() && !running;
    const HIGH = { nhi: 1.65, dat: 1.7, ut: 1.65, mau: 1.8, hau: 1.85 };
    for (const id of Object.keys(HIGH)) World.movingThing(() => (id === "hau" ? "Nói chuyện với chú Hậu" : `Nói chuyện với ${(now()?.who === id ? now().as : now()?.folks.find((p) => p.id === id)?.as ?? "").split(",")[0]}`), World.cast[id].g, 0.75, HIGH[id], "fairTalk", id, () => free() && World.cast[id].g.visible);
    for (const f of FAIRS) World.thing(f.look.label, f.look.at, f.look.size, "fairLook", "", () => free() && now() === f && !state(f).end);
  }

  return { actions, card, show, hide, row, sync, goal, weekly, close, morning, caught, recap, get showing() { return Film.on || !cardEl.hidden; }, cardEl };
})();
