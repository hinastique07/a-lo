// Luật của "Chuyện từng nhà": nghe chủ nhà kể, tìm đủ manh mối, quay lại khuyên một câu.
// Không tốn buổi, không có hạn chót, làm nhiều chuyện cùng lúc cũng được. Nội dung nằm ở js/content/places.js.

const Nha = (() => {
  const long = () => World.ok && run?.game.mode === "long" && !run.intro;
  const at = (id) => run.game.nha[id];
  const active = () => (long() ? PLACES.filter((p) => at(p.id) && !at(p.id).done) : []);
  const doneCount = () => PLACES.filter((p) => at(p.id)?.done).length;
  // Người đã dọn đi thì thôi khỏi hỏi người đó
  const left = (p) => p.clues.flatMap(([from], i) => (at(p.id).seen.includes(i) || run.game.gone.includes(from) ? [] : [i]));
  const nameOf = (who) => people[who]?.name ?? CONTENT.xom.names[who].replace(/^(?!Habibo)./, (c) => c.toLowerCase());
  const whereIs = (who) => PLACES.find((p) => p.who === who)?.house ?? PLACE_WHERE[who];
  // Việc kế tiếp của một chuyện, nói một câu
  function step(p) {
    const [i] = left(p);
    if (i === undefined) return `Quay lại khuyên ${nameOf(p.who)}, ${p.house}`;
    const [from, label] = p.clues[i];
    return typeof from === "string" ? `Hỏi ${nameOf(from)}, ${whereIs(from)}` : `Coi: ${label}, ${p.house}`;
  }

  // Nút thêm vào lúc nói chuyện với một người
  function offer(who) {
    if (!long()) return [];
    const own = PLACES.find((p) => p.who === who), s = own && at(own.id);
    return [
      ...(own && !s ? [["nhaOpen", `Nghe kể: ${own.name}`, own.id]] : []),
      ...(s && !s.done ? [left(own).length ? ["nhaOpen", `Nghe kể lại: ${own.name}`, own.id] : ["nhaAsk", `Mình biết rồi: ${own.name}`, own.id]] : []),
      ...active().flatMap((p) => left(p).filter((i) => p.clues[i][0] === who).map((i) => ["nhaClue", p.clues[i][1], `${p.id}:${i}`])),
    ];
  }
  // Xong chuyện rồi thì lâu lâu chủ nhà nhắc lại
  let told = "";
  function after(who) {
    const p = long() && PLACES.find((x) => x.who === who);
    if (!p || !at(p.id)?.done || told === who) return (told = ""), undefined;
    told = who;
    return p.done;
  }

  const actions = {
    nhaOpen(id) {
      const p = PLACES.find((x) => x.id === id), fresh = !at(id);
      if (fresh) run.game.nha[id] = { seen: [], miss: 0 }, Sound.play("paper");
      talk(p.who, p.open, [["endTalk", fresh ? "Để mình đi coi thử" : "Mình nhớ rồi"]]);
      if (fresh) toast(`Chuyện mới: ${p.name}. Cần ${left(p).length} manh mối. ${step(p)}.`);
      syncWorld();
    },
    nhaClue(arg) {
      const [id, i] = arg.split(":"), p = PLACES.find((x) => x.id === id), [from, label, text] = p.clues[i], s = at(id);
      if (!s.seen.includes(+i)) s.seen.push(+i), Sound.play("tingshort");
      talk(typeof from === "string" ? from : "", text, [["endTalk", "Ghi lại rồi"]], typeof from === "string" ? undefined : label);
      toast(left(p).length ? `Manh mối ${s.seen.length} trên ${s.seen.length + left(p).length}. ${step(p)}.` : `Đủ manh mối rồi. ${step(p)}.`);
      syncWorld();
    },
    nhaAsk(id) {
      const p = PLACES.find((x) => x.id === id);
      talk(p.who, p.ask, shuffle(p.picks.map(([text], i) => ["nhaPick", text, `${id}:${i}`]), Math.random));
    },
    nhaPick(arg) {
      const [id, i] = arg.split(":"), p = PLACES.find((x) => x.id === id), s = at(id), reply = p.picks[i][1];
      if (s.done) return;
      if (+i) {
        s.miss++;
        Sound.play("wrong");
        return talk(p.who, reply, [["nhaAsk", "Để mình nghĩ lại", id], ["endTalk", "Lát mình quay lại"]]);
      }
      const pay = s.miss ? p.money / 2 : p.money;
      s.done = run.game.week;
      move(run.game, pay, `Giúp ${p.house}`);
      Sound.play("win");
      const n = doneCount();
      thankAll(run.game); // tiếng lành đồn xa: bạn bè quý thêm một chút, tối cuối cùng dễ có người gọi tới hơn
      talk(p.who, reply, [["endTalk", "Vậy là yên tâm rồi"]]);
      toast(`Xong chuyện: ${p.name}, +${vnd(pay)}. Đã giúp ${n} trên ${PLACES.length} nhà.`);
      if (n === 1) Fun.award("nha_1");
      if (n === 10) Fun.award("nha_10");
      if (n === PLACES.length) Fun.award("nha_het");
      syncWorld();
    },
  };

  // ---------- Manh mối nằm trong nhà: vẽ tờ giấy, cái máy, hộp thuốc ----------

  const props = [];
  function build() {
    const c = document.createElement("canvas").getContext("2d");
    Object.assign(c.canvas, { width: 128, height: 176 });
    (c.fillStyle = "#fffdf4"), c.fillRect(0, 0, 128, 176), (c.fillStyle = "#c9242e"), c.fillRect(12, 12, 70, 12);
    c.fillStyle = "#6a6f78";
    for (let i = 0; i < 9; i++) c.fillRect(12, 38 + i * 14, 60 + ((i * 37) % 45), 4);
    const map = new THREE.CanvasTexture(c.canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const mat = (color, more) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...more });
    const white = mat("#fffdf4"), sheet = [white, white, mat("#ffffff", { map, roughness: 0.9 }), white, white, white], black = mat("#15171c", { roughness: 0.25 });
    const KINDS = {
      giay: () => new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.004, 0.21), sheet),
      hop: () => new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.07), mat("#c9862a")),
      may: () => new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.01, 0.155), [black, black, mat("#9fd8ff", { emissive: "#5cb4ee", emissiveIntensity: 0.7 }), black, black, black]),
    };
    const gem = new THREE.OctahedronGeometry(0.06), gold = new THREE.MeshBasicMaterial({ color: "#ffc93c" });
    for (const p of PLACES) p.clues.forEach(([from, label, , kind = "giay"], i) => {
      if (typeof from === "string") return;
      const g = new THREE.Group(), sign = new THREE.Mesh(gem, gold);
      if (kind) {
        const m = KINDS[kind]();
        (m.position.y = m.geometry.parameters.height / 2), (m.rotation.y = 0.35), g.add(m);
      }
      sign.scale.y = 1.5, (sign.position.y = 0.3), g.add(sign), g.position.set(...from), (g.visible = false), World.scene.add(g);
      const here = () => long() && !run.scene && !Shift.on && !!at(p.id) && !at(p.id).done && !at(p.id).seen.includes(i);
      props.push([g, here]);
      World.thing(`Coi: ${label}`, [from[0], from[1] - 0.05, from[2]], [0.45, 0.45, 0.45], "nhaClue", `${p.id}:${i}`, here);
    });
  }
  if (World.ok) build();
  const sync = () => props.forEach(([g, here]) => (g.visible = here()));

  // Ai đang cần gặp, và chủ nhà nào còn chuyện chưa kể
  const marks = () => active().flatMap((p) => { const l = left(p); return l.length ? l.map((i) => p.clues[i][0]).filter((x) => typeof x === "string") : [p.who]; });
  const news = () => (long() ? PLACES.filter((p) => !at(p.id)).map((p) => p.who) : []);

  // Chuyện mới nhận gần đây nhất, hiện ở góc trái
  function hud() {
    const last = long() && Object.keys(run.game.nha).reverse().find((id) => !at(id).done), p = last && PLACES.find((x) => x.id === last);
    return p ? `<p class="nha"><b>${p.name}</b> ${step(p)}</p>` : "";
  }
  // Danh sách trong app Nhiệm vụ: chuyện đang làm trước, rồi từng khu
  function list() {
    if (!World.ok) return "";
    let from = 0;
    const row = (p) => `<li class="${at(p.id)?.done ? "ok" : ""}"><b>${p.house} <span>${at(p.id)?.done ? "Xong" : at(p.id) ? "Đang giúp" : ""}</span></b><small>${at(p.id)?.done ? p.done : at(p.id) ? `${p.name}. ${step(p)}.` : `Ghé nói chuyện với ${nameOf(p.who)}.`}</small></li>`;
    return `<h2>Chuyện từng nhà, đã giúp ${doneCount()} trên ${PLACES.length}</h2><p class="small">Chủ nhà có dấu xanh trên đầu là đang có chuyện. Dấu vàng là người cần gặp tiếp. Muốn làm lúc nào cũng được.</p>${PLACE_AREAS.map(([name, n]) => {
      const part = PLACES.slice(from, (from += n)), ok = part.filter((p) => at(p.id)?.done).length;
      return `<details${part.some((p) => at(p.id) && !at(p.id).done) ? " open" : ""}><summary>${name} <span>${ok}/${n}</span></summary><ul class="todo">${part.map(row).join("")}</ul></details>`;
    }).join("")}`;
  }
  return { actions, offer, after, sync, marks, news, hud, list, count: () => (run ? doneCount() : 0) };
})();
