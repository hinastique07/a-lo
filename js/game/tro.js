// Đi tìm trọ, đoạn mở đầu của ván 9 tháng: mở điện thoại chọn phòng, tới gặp chủ, ngó kỹ hai chỗ, rồi thuê.
// Trong năm tin có một tin giả. Nội dung nằm ở js/content/tro.js.

const Tro = (() => {
  const { khang: K, rooms: ROOMS_FOR_RENT, fake: FAKE } = TRO;
  const on = () => !!run?.intro && run.game.mode === "long" && !run.game.home;
  const at = () => run.game.tro;
  const roomOf = (id) => ROOMS_FOR_RENT.find((r) => r.id === id);
  const short = (money) => `${(money / 1000).toLocaleString("vi-VN")}K`;
  const left = (r) => r.look.flatMap((_, i) => (at().seen.includes(`${r.id}:${i}`) ? [] : [i]));
  const spotOf = (r, i) => { const [x, y, z] = r.look[i][0], [dx, dz] = World.homes[r.id] ?? [0, 0]; return [x + dx, y, z + dz]; };

  // ---------- Bắt đầu, và đi tiếp ván đang dở ----------

  function begin(film) {
    run.intro = true;
    document.body.classList.remove("dark");
    if (!World.ok) return list();
    World.setHome("");
    const { khang } = World.cast;
    khang.g.position.set(25.7, 0, -69.2), (khang.g.rotation.y = 0), (khang.doing = "phone");
    sync();
    const arrive = () => {
      World.setTime("chieu", true);
      World.goTo("benxe");
      closePhone();
      syncWorld();
    };
    film ? Film.play("timTro", arrive) : arrive();
  }

  // ---------- Trong điện thoại ----------

  // Hình phòng chụp thẳng từ thế giới của game, mỗi phòng một lần. Tin giả lấy hình chung cư rồi lật ngược
  const shots = {};
  function photo(id) {
    if (!World.ok) return "";
    const [x, z] = World.homes[id === "gia" ? "chungcu" : id] ?? [0, 0];
    if (shots[id]) return shots[id];
    props.forEach(([g]) => (g.visible = false));
    shots[id] = id === "gia" ? photo("chungcu") : World.photo(480, 270, 66, [x - 6.1, 1.6, z + 21.9], [-0.08, -0.84]);
    sync();
    return shots[id];
  }
  const picture = (id, cls = "") => (World.ok ? `<img class="${cls} ${id === "gia" ? "flip" : ""}" src="${photo(id)}" alt="Ảnh phòng">` : "");
  const stateOf = (r) => (at().met.includes(r.id) ? (left(r).length ? "Đã gặp chủ" : "Đã coi kỹ") : "");

  function list() {
    const row = (r, price, tag) => `<li><button class="row" data-act="troRoom" data-arg="${r.id}">${picture(r.id)}<span class="grow"><b>${r.name}</b><span>${short(price)} một tháng, ${r.at}</span>${tag ? `<em class="tag ${r.id === "gia" ? "bad" : "good"}">${tag}</em>` : ""}</span></button></li>`;
    const rows = ROOMS_FOR_RENT.map((r) => row(r, HOMES[r.id].rent, stateOf(r)));
    rows.splice(1, 0, row(FAKE, FAKE.price, at().flagged ? "Đã gỡ" : at().know ? "Tin giả" : ""));
    app("Tìm trọ", `<p class="small">${World.ok ? "Chọn phòng, bấm Chỉ đường, rồi tới coi tận nơi." : "Đọc kỹ từng tin rồi chọn một phòng."} Trong ví có ${vnd(run.game.money)}.</p><ul class="list">${rows.join("")}</ul>`, { back: World.ok ? "closePhone" : "title", cls: "tro" });
  }

  const bubbles = (id, asks) => asks.flatMap(([q, a], i) => (at().asked.includes(`${id}:${i}`) ? [`<div class="msg me">${q}</div>`, `<div class="msg them">${a}</div>`] : [])).join("");
  const questions = (id, asks, show = () => true) => asks.map(([q], i) => (at().asked.includes(`${id}:${i}`) || !show(i) ? "" : button("troAsk", q, `${id}:${i}`, "wide"))).join("");

  function page(id) {
    if (id === "gia") return fakePage();
    const r = roomOf(id), { rent, free } = HOMES[id], met = !World.ok || at().met.includes(id);
    app(r.name, `${picture(id, "big-photo")}<p class="lead">${r.ad}</p>
      <ul class="rows"><li><span>Tiền phòng</span><b>${vnd(rent)} một tháng</b></li><li><span>Giờ rảnh mỗi buổi</span><b>${free} phút</b></li><li><span>Được</span><span>${r.good}</span></li><li><span>Chưa được</span><span>${r.bad}</span></li><li><span>Gặp</span><span>${r.owner}, ${r.at}</span></li></ul>
      <div class="log">${bubbles(id, r.ask)}</div><div class="asks">${questions(id, r.ask)}</div>
      ${World.ok ? button("troGo", at().go === id ? "Đang chỉ đường tới đây" : "Chỉ đường", id, "main") : button("troRent", "Thuê phòng này", id, "main")}
      ${World.ok && met ? `<p class="small">Muốn thuê thì nói thẳng với ${r.owner}.</p>` : ""}`, { back: "troList", cls: "tro" });
  }
  function fakePage() {
    const t = at(), asked = (i) => t.asked.includes(`gia:${i}`);
    app(FAKE.name, `${picture("gia", "big-photo")}<p class="lead">${FAKE.ad}</p>
      <ul class="rows"><li><span>Tiền phòng</span><b>${vnd(FAKE.price)} một tháng</b></li><li><span>Đăng bởi</span><span>${FAKE.owner}, lập hôm qua</span></li><li><span>Địa chỉ</span><span>${asked(1) ? "Số 9 Bờ Bắc" : FAKE.at}</span></li></ul>
      <div class="log">${FAKE.open.map((m) => `<div class="msg them">${m}</div>`).join("")}${bubbles("gia", FAKE.ask)}${t.lost ? `<div class="msg note receipt out">${icon("bank")}<span>Bạn đã chuyển ${vnd(t.lost)}</span></div><div class="msg them">${FAKE.paid[0]}</div><p class="msg day">${FAKE.paid[1]}</p>` : ""}${t.flagged ? `<p class="msg day">${FAKE.flagged}</p>` : ""}${t.flagged || t.lost ? `<p class="msg day"><b>${FAKE.lesson}</b></p>` : ""}</div>
      ${t.flagged || t.lost ? "" : `<div class="asks">${questions("gia", FAKE.ask, (i) => i < 2 || t.asked.some((k) => k.startsWith("gia:") || k.startsWith("chungcu:")) || t.met.includes("chungcu"))}</div>${World.ok && asked(1) ? button("troGo", t.go === "gia" ? "Đang chỉ đường tới số 9" : "Tới số 9 coi thử", "gia", "main") : ""}${t.know ? "" : button("troPay", `Chuyển cọc ${vnd(RULES.deposit)}`, "", "pay")}`}
      ${t.know && !t.flagged ? button("troFlag", "Báo cáo tin giả", "", "main") : ""}`, { back: "troList", cls: "tro" });
  }

  const lastLine = () => screenEl.querySelector(".log").lastElementChild?.scrollIntoView({ block: "center" });

  // ---------- Gặp người, coi phòng ----------

  const hint = (text) => talkEl.querySelector(".line").insertAdjacentHTML("afterend", `<p class="hint">${text}</p>`);
  function host(id, text) {
    const r = roomOf(id), rest = left(r).length;
    talk(r.who, text, [["troDeal", `Mình thuê phòng này, ${short(HOMES[id].rent)} một tháng`, id], ["endTalk", rest ? "Để mình vô coi đã" : "Để mình nghĩ thêm"]]);
    hint(rest ? TRO.ready : TRO.haggle);
  }

  const actions = {
    troList: () => list(),
    troRoom: page,
    troAsk(arg) {
      const [id] = arg.split(":");
      if (!at().asked.includes(arg)) at().asked.push(arg);
      if (arg === "gia:2") at().know = true;
      Sound.play("message");
      page(id), lastLine();
    },
    troGo(id) {
      at().go = id;
      closePhone();
      lockMouse();
    },
    troPay() {
      if (!loseDeposit(run.game)) return toast("Trong ví không đủ tiền.");
      Sound.play("wrong");
      fakePage(), lastLine();
    },
    troFlag() {
      at().flagged = true;
      if (at().go === "gia") at().go = "";
      Sound.play("win");
      Fun.award("tro_gia");
      fakePage(), lastLine();
    },
    troKhang() {
      const first = !at().told;
      at().told = true;
      talk("khang", first ? K.hello : K.again, [...K.tips.map(([q], i) => ["troTip", q, i]), ["endTalk", K.go]]);
      syncWorld();
    },
    troTip(i) {
      talk("khang", K.tips[i][1], [...K.tips.flatMap(([q], k) => (k === +i ? [] : [["troTip", q, k]])), ["endTalk", K.go]]);
    },
    troNine() {
      at().know = true;
      talk("bong", FAKE.nine, [["endTalk", "Vậy là tin giả rồi, để con báo sàn"]]);
      hint("Mở điện thoại, vào tin đó, bấm Báo cáo tin giả.");
      syncWorld();
    },
    troHost(id) {
      if (!at().met.includes(id)) at().met.push(id);
      at().go = id;
      host(id, roomOf(id).hello);
      syncWorld();
    },
    troLook(arg) {
      const [id, i] = arg.split(":"), r = roomOf(id), [, label, text] = r.look[i];
      if (!at().seen.includes(arg)) at().seen.push(arg);
      at().go = id;
      Sound.play("tingshort");
      talk("", text, [["endTalk", "Ghi lại rồi"]], label);
      hint(left(r).length ? "Còn một chỗ nữa nên ngó." : at().met.includes(id) ? `Coi kỹ rồi. Ưng thì nói với ${r.owner}.` : `Coi kỹ rồi. Giờ đi gặp ${r.owner}.`);
      syncWorld();
    },
    troDeal(id) {
      const r = roomOf(id), { rent, free } = HOMES[id];
      talk(r.who, left(r).length ? TRO.hurry : TRO.haggle, [["troRent", "Chốt, đưa mình cái chìa", id], ["troHost", "Khoan, hỏi lại chút", id]]);
      hint(`${vnd(rent)} một tháng, mỗi buổi rảnh ${free} phút. Ở luôn tới hết năm học.`);
    },
    troRent(id) {
      Sound.play("win");
      if (!World.ok) return actions.troMove(id);
      talk(roomOf(id).who, TRO.done[id], [["troMove", "Kêu Khang kéo vali qua", id]]);
    },
    troMove(id) {
      rentRoom(run.game, id, World.ok && !left(roomOf(id)).length);
      if (World.ok) endTalk(), World.setHome(id), sendHome("khang");
      act("dayOne");
    },
  };

  // ---------- Trong thế giới ----------

  const props = [];
  if (World.ok) {
    const { cast } = World, gem = new THREE.OctahedronGeometry(0.06), gold = new THREE.MeshBasicMaterial({ color: "#ffc93c" });
    World.movingThing("Nói chuyện với Khang", cast.khang.g, 0.8, 1.4, "troKhang", "", on);
    for (const r of ROOMS_FOR_RENT) {
      World.movingThing(`Hỏi ${r.owner} về phòng trọ`, cast[r.who].g, 0.8, 1.75, "troHost", r.id, on);
      r.look.forEach(([, label], i) => {
        const [x, y, z] = spotOf(r, i), g = new THREE.Mesh(gem, gold), here = () => on() && !at().seen.includes(`${r.id}:${i}`);
        (g.scale.y = 1.5), g.position.set(x, y, z), (g.visible = false), World.scene.add(g), props.push([g, here]);
        const t = World.thing(`Ngó kỹ: ${label}`, [0, 0, 0], [0, 0, 0], "troLook", `${r.id}:${i}`, here);
        (t.home = false), t.area.setFromCenterAndSize(new THREE.Vector3(x, y, z), new THREE.Vector3(0.7, 0.9, 0.7));
      });
    }
    World.movingThing("Hỏi thăm số 9", cast.bong.g, 0.8, 1.7, "troNine", "", () => on() && at().asked.includes("gia:1") && !at().flagged);
    // Hành lý Khang đang giữ
    const g = new THREE.Group(), m = Scenery.makeBatch(g), { M, dye } = Scenery;
    for (const [x, z, h, color] of [[0.62, 0.34, 0.62, "#d8453f"], [1.06, 0.3, 0.5, "#2f78c4"]]) {
      const shell = dye("gloss", color);
      m.box(shell, x, 0.06, z, 0.4, h, 0.24), m.box(M.than, x, 0.06 + h * 0.5, z, 0.408, 0.014, 0.248);
      for (const s of [-1, 1]) m.box(M.than, x + s * 0.15, 0, z, 0.05, 0.06, 0.16), m.rod(M.inox, [x + s * 0.1, h + 0.06, z - 0.08], [x + s * 0.1, h + 0.34, z - 0.08], 0.009, 7), m.box(shell, x + s * 0.12, 0.1, z + 0.123, 0.03, h - 0.08, 0.012);
      m.box(M.than, x, h + 0.33, z - 0.08, 0.24, 0.03, 0.035);
    }
    m.ball(dye("cloth", "#3f6b4a"), -0.62, 0.24, 0.3, 0.23, 1.05), m.box(dye("cloth", "#335a3d"), -0.62, 0.06, 0.5, 0.26, 0.2, 0.07), m.box(M.inox, -0.62, 0.2, 0.538, 0.16, 0.012, 0.008);
    m.tube(M.inox, 1.06, 0.56, 0.3, 0.11, 0.1, 0.12, { sides: 20 }), m.tube(M.than, 1.06, 0.68, 0.3, 0.115, 0.115, 0.02, { sides: 20 }); // cái nồi cơm
    m.flush(), g.position.set(25.7, 0, -69.2), (g.visible = false), World.scene.add(g), props.push([g, on]);
  }
  const sync = () => props.forEach(([g, here]) => (g.visible = here()));

  // Đang cần tới đâu: người cần gặp hoặc chỗ cần coi
  function target() {
    const spot = (who, name) => { const { x, z } = World.cast[who].g.position; return [x, z, name, who]; };
    if (!at().told && !at().go) return spot("khang", "Khang");
    if (at().go === "gia") return at().know ? null : spot("bong", "Số 9 Bờ Bắc");
    const r = roomOf(at().go);
    if (!r) return null;
    const [i] = left(r);
    if (!at().met.includes(r.id) || i === undefined) return spot(r.who, r.owner);
    const [x, , z] = spotOf(r, i);
    return [x, z, r.look[i][1]];
  }
  const marks = () => [target()?.[3]].filter(Boolean);
  function goal() {
    const key = isTouch ? "Chạm nút điện thoại" : "Bấm F mở điện thoại", r = roomOf(at().go);
    if (!at().told && !at().go) return "Lại nói chuyện với Khang, người đang ngồi giữ vali";
    if (at().go === "gia" && !at().know) return "Tới số 9 Bờ Bắc hỏi thử có phòng cho thuê không";
    if (at().know && !at().flagged && !r) return `${key}, báo cáo tin giả, rồi chọn phòng khác`;
    if (!r) return `${key}, chọn một phòng để đi coi`;
    if (!at().met.includes(r.id)) return `Tới ${r.name}, gặp ${r.owner}`;
    if (left(r).length) return `${r.room}: ngó kỹ ${left(r).length} chỗ có dấu vàng`;
    return `Ưng thì nói với ${r.owner} để thuê. Chưa ưng thì mở điện thoại chọn phòng khác`;
  }
  return { actions, on, begin, app: list, sync, marks, target, goal };
})();
