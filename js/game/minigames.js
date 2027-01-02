// Trò chơi nhỏ trong xóm: món nào phải ngồi vào, cầm lên mới chơi được thì là một trò thật, có luật và có điểm.
// Mọi trò dùng chung một kiểu điều khiển: chuột hoặc A D để ngắm, một nút để làm (bấm chuột, phím cách hay E), Q để nghỉ.
// File này là cái khung: máy quay, phím, bảng điểm. Luật của từng trò nằm ở games.js và games2.js, gắn vào MINI_GAMES.

const MINI_GAMES = {};

const Mini = (() => {
  const el = document.getElementById("mini"), BEST = "ting-ting-mini";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => ((k = clamp(k)), k * k * (3 - 2 * k));
  let s = null, def = null, kind = "", leaving = null, clock = 0;
  // Tay người chơi: dx, dy là chuột đi được bao nhiêu, down là đang giữ nút, held là giữ được mấy giây
  const I = { dx: 0, dy: 0, x: 0, y: 0, down: false, held: 0, keys: new Set() };
  const on = (...codes) => codes.some((c) => I.keys.has(c));
  const best = () => { try { return JSON.parse(localStorage[BEST] ?? "{}"); } catch { return {}; } };

  // ---------- Bảng điểm ----------

  const part = (name) => el.querySelector("." + name);
  const cap = (code, text) => `<kbd class="cap${text.length > 2 ? " wide" : ""}" data-key="${code}">${text}</kbd>`;
  const hint = ([keys, text, touch]) => `<span class="k">${isTouch ? "" : keys.map(([code, label]) => cap(code, label)).join("")}<b>${isTouch ? touch ?? text : text}</b></span>`;
  function put(name, text) { const p = part(name); if (p.dataset.now !== String(text)) (p.dataset.now = text), (p.innerHTML = text), (p.hidden = !text); }
  const score = (text) => put("score", text);
  function tell(text, good) {
    const p = part("tell");
    p.textContent = text, p.hidden = !text, p.classList.toggle("good", !!good), p.classList.remove("pop"), void p.offsetWidth, p.classList.add("pop");
    clearTimeout(tell.timer), (tell.timer = setTimeout(() => (p.hidden = true), 1500));
  }
  // Thanh lực: k từ 0 tới 1, band là khúc xanh [từ, tới]
  function bar(k, band) {
    const p = part("bar");
    p.hidden = k == null;
    if (k == null) return;
    p.style.setProperty("--k", k);
    p.classList.toggle("band", !!band);
    if (band) p.style.setProperty("--a", band[0]), p.style.setProperty("--b", band[1]);
  }
  const ALT = { xichdu: ["Nhảy ra", "Space"] };
  function draw() {
    const both = ALT[kind];
    el.innerHTML = `<header><h2>${def.name}</h2><p class="score" hidden></p></header>
      <p class="tell" hidden></p><canvas class="pad" width="560" height="360" hidden></canvas>
      <div class="bar" hidden><i></i><b></b></div>
      <div class="end" hidden></div>
      <footer>${def.how.map(hint).join("")}</footer>
      <button class="quit" data-mini="quit">${isTouch ? "" : cap("KeyQ", "Q")}<b>Nghỉ</b></button>
      ${isTouch ? `<div class="thumbs">${both ? `<button data-mini="alt">${both[0]}</button>` : ""}<button class="main" data-mini="main">${def.button ?? "Bấm"}</button></div>` : ""}`;
    el.hidden = false;
  }
  function finish(text, value) {
    if (s.over) return;
    s.over = true, s.overAt = clock, (I.down = false), bar(null);
    const all = best(), old = all[kind] ?? 0, record = value > old;
    if (record) (all[kind] = value), (localStorage[BEST] = JSON.stringify(all));
    Sound.play(record && value ? "win" : "tingshort");
    const p = part("end");
    p.innerHTML = `<h2>${text}</h2><p>${record && value ? "Kỷ lục mới của bạn!" : old ? `Kỷ lục của bạn: ${old}` : "Ván sau chắc tay hơn."}</p>
      <div><button class="main" data-mini="again">${isTouch ? "" : cap("Space", "␣")}<b>Chơi lại</b></button><button data-mini="quit">${isTouch ? "" : cap("KeyQ", "Q")}<b>Nghỉ</b></button></div>`;
    p.hidden = false;
  }

  // ---------- Đồ vật của trò chơi ----------

  const props = [];
  // Dựng một món có thể cử động. far: đứng xa hơn chừng này thì khỏi vẽ
  function group(build, x = 0, y = 0, z = 0, far = 30) {
    const g = new THREE.Group(), m = Scenery.makeBatch(g);
    g.position.set(x, y, z), build(m, g), m.flush(), World.scene.add(g);
    if (far) props.push({ g, far });
    return g;
  }
  if (World.ok) setInterval(() => { for (const { g, far } of props) g.visible = !g.userData.gone && g.position.distanceTo(World.camera.position) < far; }, 400);
  // Người chơi chung: chỉ hiện lúc đang chơi
  const foes = new Map();
  function foe(id, x, z, turn, options = {}) {
    const key = id + (options.sit ? "ngoi" : "");
    if (!foes.has(key)) { const p = People.make(id, options); World.scene.add(p.g), foes.set(key, p); }
    const p = foes.get(key);
    p.g.position.set(x, 0, z), (p.g.rotation.y = turn), (p.g.visible = true), (s.foes ??= []).push(p);
    return p;
  }
  // Đôi chân của mình khi ngồi: gốc nằm ngay hông, duỗi ra phía trước (-z)
  let legs = null;
  function seat(x, y, z, yaw, lean = 0, bend = 0) {
    if (!legs) {
      legs = new THREE.Group();
      const jean = Scenery.dye("cloth", "#3f5f8f"), shoe = Scenery.dye("matte", "#f3f1ea"), red = Scenery.dye("matte", "#d8453f");
      legs.shins = [-1, 1].map((side) => {
        const thigh = new THREE.Group(), m = Scenery.makeBatch(thigh), shin = new THREE.Group(), n = Scenery.makeBatch(shin);
        m.add(jean, new THREE.CapsuleGeometry(0.075, 0.36, 6, 16).rotateX(Math.PI / 2).translate(0, 0, -0.2), new THREE.Matrix4()), m.flush();
        n.add(jean, new THREE.CapsuleGeometry(0.06, 0.34, 6, 16).translate(0, -0.2, 0), new THREE.Matrix4()), n.add(shoe, new THREE.SphereGeometry(0.06, 18, 12).scale(0.85, 0.65, 1.9).translate(0, -0.43, -0.05), new THREE.Matrix4()), n.add(red, new THREE.SphereGeometry(0.06, 18, 8).scale(0.88, 0.3, 1.94).translate(0, -0.455, -0.05), new THREE.Matrix4()), n.flush();
        thigh.position.x = side * 0.1, shin.position.z = -0.42, thigh.add(shin), legs.add(thigh);
        return shin;
      });
      legs.rotation.order = "YXZ", World.scene.add(legs);
    }
    legs.visible = true, legs.position.set(x, y, z), legs.rotation.set(lean, yaw, 0);
    for (const q of legs.shins) q.rotation.x = bend;
  }

  // ---------- Vào, ra, từng khung hình ----------

  const from = { p: new THREE.Vector3(), q: new THREE.Quaternion(), zoom: 1 }, goal = new THREE.Object3D(), eye = new THREE.PerspectiveCamera(), at = new THREE.Vector3();
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  function shot() { from.p.copy(World.camera.position), from.q.copy(World.camera.quaternion); }
  function begin() {
    s = { t: 0, over: false, kind, thing: s?.thing, me: s?.me ?? { x: World.me.x, z: World.me.z, yaw: World.me.yaw }, foes: [] };
    Object.assign(I, { dx: 0, dy: 0, down: false, held: 0 }), I.keys.clear();
    draw(), shot();
    def.start(s);
  }
  function start(thing, as = World.moves.kindOf(thing)) {
    def = MINI_GAMES[as];
    if (!def || s) return false;
    if (def.fee && !def.fee()) return true; // không đủ tiền thì đứng ngoài coi
    World.input.keys.clear(), World.moves.stop(), Fun.hush();
    (kind = as), (s = { thing }), (leaving = null), (clock = 0);
    document.body.classList.add("on-mini");
    begin(), World.drive(frame);
    return true;
  }
  function tidyUp() {
    for (const p of s.foes) p.g.visible = false;
    if (legs) legs.visible = false;
    World.moves.pose(null), def.end?.(s);
  }
  function again() {
    if (def.fee && !def.fee()) return stop();
    tidyUp(), begin();
  }
  function stop() {
    if (!s) return;
    tidyUp();
    const [x, z, yaw = World.me.yaw, pitch = -0.05] = s.exit ?? [];
    if (s.exit) World.put(x, z, yaw, pitch);
    shot(), (leaving = { t: 0 }), (s = null), (I.down = false), I.keys.clear();
    el.hidden = true, document.body.classList.remove("on-mini");
    Fun.count("choi");
  }
  // World gọi mỗi khung hình thay cho việc đi bộ. Trả về độ phóng của máy quay
  function frame(dt) {
    const cam = World.camera;
    if (leaving) {
      const k = still.matches ? 1 : ease((leaving.t += dt) / 0.45);
      const home = World.stand(goal);
      cam.position.lerpVectors(from.p, home.position, k), cam.quaternion.slerpQuaternions(from.q, home.quaternion, k);
      if (k >= 1) (leaving = null), World.drive(null);
      return 1;
    }
    if (isPaused()) dt = 0;
    (clock += dt), (s.t += dt);
    const go = dt * 1.5;
    I.x = I.dx + (on("KeyD", "ArrowRight") ? go : 0) - (on("KeyA", "ArrowLeft") ? go : 0), I.y = I.dy + (on("KeyS", "ArrowDown") ? go : 0) - (on("KeyW", "ArrowUp") ? go : 0);
    I.dx = I.dy = 0;
    if (I.down) I.held += dt;
    const view = (s.view = def.step(s, dt, I) ?? s.view);
    for (const p of s.foes) People.animate(p, clock, dt, cam.position), p.after?.(p);
    if (!s || !view) return 1;
    eye.position.set(...view.eye), eye.up.set(0, 1, 0), eye.lookAt(at.set(...view.at)), view.roll && eye.rotateZ(view.roll);
    const k = still.matches ? 1 : ease(s.t / 0.6);
    cam.position.lerpVectors(from.p, eye.position, k), cam.quaternion.slerpQuaternions(from.q, eye.quaternion, k);
    return view.zoom ?? 1;
  }

  // ---------- Phím, chuột, ngón tay ----------

  const live = () => !!s && !isPaused();
  function press() {
    if (s.over) return clock - s.overAt > 0.6 && again();
    (I.down = true), (I.held = 0), def.press?.(s, I);
  }
  function release() {
    if (!I.down) return;
    (I.down = false), s.over || def.release?.(s, I.held, I);
  }
  const lit = (code, yes) => el.querySelectorAll(`[data-key="${code}"]`).forEach((k) => k.classList.toggle("down", yes));
  const MAIN = ["Space", "KeyE", "Enter"];
  const swallow = (e) => (e.preventDefault(), e.stopImmediatePropagation());
  addEventListener("keydown", (e) => {
    if (!live() || e.key === "Escape" || e.key === "F5" || e.key === "F12") return;
    swallow(e);
    if (e.repeat) return;
    const code = keyOf(e);
    lit(code, true);
    if (code === "KeyQ") return stop();
    if (!s.over && def.key?.(s, code, I)) return;
    if (code === "Space" && ALT[kind] && !s.over) return def.alt(s, I);
    if (MAIN.includes(code)) return press();
    I.keys.add(code);
  }, true);
  addEventListener("keyup", (e) => {
    if (!s) return;
    lit(e.code, false), I.keys.delete(e.code), s && def.keyup?.(s, e.code);
    if (MAIN.includes(e.code)) release();
  }, true);
  addEventListener("mousedown", (e) => {
    if (!live() || isTouch || e.button === 1 || e.target.closest?.("button, dialog")) return;
    swallow(e);
    if (!document.pointerLockElement) lockMouse();
    e.button === 2 && ALT[kind] ? def.alt(s, I) : press();
  }, true);
  addEventListener("mouseup", () => live() && !isTouch && release(), true);
  addEventListener("click", (e) => {
    if (!live()) return;
    const what = e.target.closest?.("[data-mini]")?.dataset.mini;
    if (what === "quit") stop();
    else if (what === "again") again();
    if (what || e.target === worldEl) e.stopImmediatePropagation();
  }, true);
  addEventListener("contextmenu", (e) => live() && e.preventDefault(), true);
  const slideBy = (x, y, k) => ((I.dx += x * k * settings.speed), (I.dy += y * k * settings.speed));
  addEventListener("mousemove", (e) => {
    if (!live() || isTouch) return;
    e.stopImmediatePropagation();
    if (Math.hypot(e.movementX, e.movementY) < 300) slideBy(e.movementX, e.movementY, 0.0024);
  }, true);
  const touch = { id: null, x: 0, y: 0 };
  addEventListener("pointerdown", (e) => {
    if (!live() || e.pointerType !== "touch") return;
    const what = e.target.closest?.("[data-mini]")?.dataset.mini;
    if (what === "main") return e.preventDefault(), press();
    if (what === "alt") return def.alt(s, I);
    if (what) return;
    e.stopImmediatePropagation(), Object.assign(touch, { id: e.pointerId, x: e.clientX, y: e.clientY });
  }, true);
  addEventListener("pointermove", (e) => {
    if (!live() || e.pointerId !== touch.id) return;
    slideBy(e.clientX - touch.x, e.clientY - touch.y, 0.005), (touch.x = e.clientX), (touch.y = e.clientY);
  }, true);
  for (const name of ["pointerup", "pointercancel"]) addEventListener(name, (e) => { if (!s || e.pointerType !== "touch") return; e.pointerId === touch.id ? (touch.id = null) : release(); }, true);
  addEventListener("blur", () => s && (release(), I.keys.clear()));

  return { start, stop, finish, score, tell, bar, group, foe, seat, clamp, mix, ease, down: on, I, get on() { return !!s; }, get state() { return s; }, get time() { return clock; }, pad: (side) => { const c = part("pad"); return (c.hidden = false), c.classList.toggle("side", !!side), c.getContext("2d"); }, has: (t) => !!MINI_GAMES[World.moves.kindOf(t)] };
})();
