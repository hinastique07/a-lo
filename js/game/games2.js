// Trò chơi cần ngồi vào hay cầm lên: đàn, trống, micro, cờ ca rô, phòng tập, vẽ phấn, máy tính, ngồi chòi.

if (World.ok) (() => {
  const { clamp, mix, ease, finish, score, tell, bar, group, foe, seat, pad } = Mini, { dye, M } = Scenery, PI = Math.PI, place = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
  const gloss = (q) => dye("gloss", q), rand = (a, b) => a + Math.random() * (b - a), play = (name) => Sound.play(name), swing = (k) => Math.sin(PI * clamp(k)), spray = (x, y, z, name) => World.moves.spray(new THREE.Vector3(x, y, z), name);
  const middle = (s) => s.thing.area.getCenter(new THREE.Vector3()), HOLD = (text) => [[["Space", "␣"]], text];
  const INK = "#17191c", LANES = ["#d8453f", "#ffb400", "#48a35b", "#2f78c4"];

  // ---------- Đàn piano: bấm theo phím sáng, hết bài thì đàn tự do ----------

  // Hai bài dân ca ai cũng biết, không của riêng ai
  const TUNES = [["Kìa con bướm vàng", "01200120234234454320454320040040"], ["Ông sao sáng", "004455433221104433221443322100445543322110"]], KEY_X = (i) => 7.83 - i * 0.18;
  const keys = Array.from({ length: 8 }, (_, i) => group((m) => m.box(M.trang, 0, 0, 0, 0.17, 0.035, 0.34), KEY_X(i), 0.72, 83.65, 14));
  group((m) => { for (const i of [0, 1, 3, 4, 5]) m.box(M.than, KEY_X(i) - 0.09 - 7.2, 0, 0, 0.085, 0.03, 0.2); }, 7.2, 0.757, 83.73, 14);
  const lamp = group((m) => m.add(gloss("#ffb400"), new THREE.CylinderGeometry(0.045, 0.045, 0.006, 28), place(0, 0, 0)), 0, -9, 0, 0), finger = group((m) => m.add(gloss("#2f78c4"), new THREE.TorusGeometry(0.034, 0.007, 8, 28).rotateX(PI / 2), place(0, 0, 0)), 0, -9, 0, 0);
  MINI_GAMES.piano = {
    name: "Đàn piano", button: "Bấm phím",
    how: [[[["Digit1", "1"], ["Digit8", "8"]], "tám phím từ Đô tới Đô", "Kéo ngón tay để chọn phím, rồi bấm"], [[], "phím nào có chấm vàng thì bấm phím đó"]],
    start(s) { s.song = ((this.turn = (this.turn ?? -1) + 1)) % TUNES.length, Object.assign(s, { at: 0, good: 0, bad: 0, cur: 3.5, down: Array(8).fill(9) }), score(`Bài: ${TUNES[s.song][0]}`); },
    now: (s) => TUNES[s.song][1][s.at] ?? "",
    hit(s, i) {
      s.down[i] = 0, (s.cur = i), play("phim" + i), (s.hand = 0);
      const song = TUNES[s.song][1];
      if (s.over || s.at >= song.length) return;
      if (+song[s.at] !== i) return s.bad++, void tell("Lạc nốt rồi.");
      s.at++, s.good++;
      if (s.at % 4 === 0) spray(KEY_X(i), 0.95, 83.7, "not");
      if (s.at === song.length) { const right = Math.round((s.good / (s.good + s.bad)) * 100); Fun.count("dan"), play("votay"), finish(right > 90 ? `Đúng ${right} phần trăm. Mời khán giả vỗ tay!` : `Xong bài, đúng ${right} phần trăm.`, right); }
    },
    key(s, code) { const n = /^(?:Digit|Numpad)([1-8])$/.exec(code); return n && (this.hit(s, n[1] - 1), true); },
    press(s) { this.hit(s, clamp(Math.round(s.cur), 0, 7)); },
    step(s, dt, I) {
      s.cur = clamp(s.cur + I.x * 5, 0, 7), (s.hand = (s.hand ?? 1) + dt);
      keys.forEach((g, i) => { const k = (s.down[i] += dt), dip = k < 0.05 ? k / 0.05 : Math.max(0, 1 - (k - 0.05) / 0.18); g.position.y = 0.72 - dip * 0.016, (g.rotation.x = dip * 0.05); });
      const now = +TUNES[s.song][1][s.at], sure = !s.over && s.at < TUNES[s.song][1].length;
      lamp.visible = sure, lamp.position.set(KEY_X(now || 0), 0.76 + Math.abs(Math.sin(s.t * 4)) * 0.012, 83.56);
      finger.visible = !s.over, finger.position.set(KEY_X(Math.round(s.cur)), 0.764, 83.52);
      const x = mix(7.2, KEY_X(s.cur), 0.45), hand = World.moves.pose("phimdan");
      (hand.k = clamp(s.hand * 4)), (hand.to = World.camera.worldToLocal(new THREE.Vector3(KEY_X(Math.round(s.cur)), 0.76, 83.56)).multiplyScalar(0.62).add(new THREE.Vector3(0.02, -0.035, 0.1)));
      return { eye: [x, 1.24 + Math.sin(s.t * 1.3) * 0.004, 82.98], at: [x, 0.74, 83.66], zoom: 0.95 };
    },
    end() { lamp.position.y = finger.position.y = -9; },
  };

  // ---------- Nhịp rơi: dàn trống và ghi ta ----------

  // rows: bốn đường, mỗi chữ số là một nốt ở đường đó, dấu chấm là nghỉ
  function beat(name, o) {
    return {
      name, button: o.button,
      how: [[[["KeyA", "A"], ["KeyS", "S"], ["KeyD", "D"], ["KeyF", "F"]], "bấm đúng đường khi nốt chạm vạch", "Bấm khi nốt chạm vạch"], [[["Space", "␣"]], "hoặc chỉ cần bấm đúng nhịp", "Chỉ cần đúng nhịp"]],
      start(s) {
        s.notes = [];
        [...o.song.repeat(2)].forEach((c, i) => c !== "." && s.notes.push({ lane: +c, t: 2.2 + i * o.gap }));
        Object.assign(s, { m: middle(s), good: 0, perfect: 0, combo: 0, top: 0, flash: [9, 9, 9, 9], arm: 1, side: 0 }), (s.end = s.notes.at(-1).t + 1.2), score("Nghe nhịp, rồi vô");
      },
      key(s, code) { const i = ["KeyA", "KeyS", "KeyD", "KeyF"].indexOf(code), j = ["ArrowLeft", "ArrowDown", "ArrowUp", "ArrowRight"].indexOf(code), n = Math.max(i, j); return n >= 0 && (this.hit(s, n), true); },
      press(s) { const next = s.notes.filter((q) => !q.done).sort((a, b) => Math.abs(a.t - s.t) - Math.abs(b.t - s.t))[0]; this.hit(s, next && Math.abs(next.t - s.t) < 0.3 ? next.lane : 0); },
      hit(s, lane) {
        s.flash[lane] = 0, (s.arm = 0), (s.side = 1 - s.side), play(o.sounds[lane]);
        const q = s.notes.find((n) => !n.done && n.lane === lane && Math.abs(n.t - s.t) < 0.2);
        if (!q) return (s.combo = 0);
        const off = Math.abs(q.t - s.t);
        (q.done = true), s.good++, s.combo++, (s.top = Math.max(s.top, s.combo)), off < 0.075 && s.perfect++;
        tell(off < 0.075 ? "Chuẩn!" : q.t > s.t ? "Hơi sớm" : "Hơi trễ", off < 0.075);
        if (s.combo % 8 === 0) spray(s.m.x, 1.5, s.m.z, "not");
        score(`Liền tay ${s.combo} nốt`);
      },
      end: o.end,
      step(s, dt) {
        s.arm += dt, s.flash.forEach((_, i) => (s.flash[i] += dt));
        for (const q of s.notes) if (!q.done && s.t - q.t > 0.2) (q.done = q.miss = true), (s.combo = 0);
        if (s.t > s.end && !s.over) { const right = Math.round((s.good / s.notes.length) * 100); play(right > 60 ? "votay" : "badum"), finish(right > 85 ? `Trúng ${right} phần trăm, liền tay ${s.top} nốt!` : right > 50 ? `Trúng ${right} phần trăm.` : `Trúng ${right} phần trăm. Hàng xóm xin chỉnh nhỏ lại.`, right); }
        const c = pad(true), W = 560, H = 360, line = 300;
        c.clearRect(0, 0, W, H), (c.fillStyle = "rgb(23 25 28 / 0.72)"), c.beginPath(), c.roundRect(0, 0, W, H, 22), c.fill();
        for (let i = 0; i < 4; i++) {
          const x = 70 + i * 140, hot = Math.max(0, 1 - s.flash[i] / 0.18);
          (c.fillStyle = `rgb(255 255 255 / ${0.05 + hot * 0.16})`), c.fillRect(x - 58, 0, 116, H);
          (c.strokeStyle = LANES[i]), (c.lineWidth = 5 + hot * 5), c.beginPath(), c.roundRect(x - 50, line - 20, 100, 40, 20), c.stroke();
          (c.fillStyle = "#fff"), (c.font = "600 20px system-ui"), (c.textAlign = "center"), c.fillText(isTouch ? "" : "ASDF"[i], x, line + 48);
        }
        for (const q of s.notes) {
          const y = line - (q.t - s.t) * 175;
          if (q.done && !q.miss) continue;
          if (y < -30 || y > H) continue;
          (c.globalAlpha = q.miss ? 0.25 : 1), (c.fillStyle = LANES[q.lane]), c.beginPath(), c.roundRect(20 + q.lane * 140, y - 18, 100, 36, 18), c.fill(), (c.globalAlpha = 1);
        }
        return o.view(s, dt);
      },
    };
  }
  MINI_GAMES.danttrong = beat("Dàn trống", {
    button: "Gõ", gap: 0.29, song: "0.1.0.1.0.102.1.0.120012", sounds: ["trongcai", "tronglung", "chumnho", "chumto"],
    view(s) {
      const hand = World.moves.pose("trong", "dui"), k = clamp(s.arm / 0.2);
      hand.k = (s.side ? 0 : 0.1208) + k * 0.1208;
      return { eye: [11.4, 1.36 - swing(s.arm / 0.16) * 0.012, 83.72], at: [11.4, 0.78, 82.72] };
    },
  });
  const axe = group((m) => {
    const wood = gloss("#d98a3a"), dark = M.goToi;
    m.add(wood, new THREE.CylinderGeometry(0.19, 0.19, 0.085, 40).rotateX(PI / 2), place(0.2, 0, 0)), m.add(wood, new THREE.CylinderGeometry(0.145, 0.145, 0.085, 40).rotateX(PI / 2), place(-0.03, 0, 0));
    m.add(M.than, new THREE.CylinderGeometry(0.056, 0.056, 0.004, 32).rotateX(PI / 2), place(0.05, 0, 0.0435)), m.add(M.trang, new THREE.TorusGeometry(0.06, 0.004, 8, 36), place(0.05, 0, 0.043));
    m.box(dark, 0.24, -0.05, 0.05, 0.022, 0.1, 0.014), m.box(dark, -0.42, -0.026, 0.035, 0.62, 0.052, 0.026), m.box(dark, -0.79, -0.036, 0.03, 0.14, 0.072, 0.022);
    for (let i = 0; i < 11; i++) m.box(M.inox, -0.16 - i * 0.05, -0.026, 0.0615, 0.003, 0.052, 0.002);
    for (const q of [-1, 1]) for (let i = 0; i < 2; i++) m.ball(M.inox, -0.76 - i * 0.055, q * 0.048, 0.03, 0.011);
  }, 0, -9, 0, 0), strings = [0, 1, 2, 3].map((i) => { const g = group((m) => m.rod(M.trang, [-0.72, 0.018 - i * 0.012, 0], [0.24, 0.018 - i * 0.012, 0], 0.0011 + i * 0.0003, 5), 0, 0, 0.066, 0); return axe.add(g), g; });
  MINI_GAMES.dan = beat("Ghi ta", {
    button: "Gảy", gap: 0.3, song: "0.1.2.3.2.1.0.2.1.3.2.0.123.3210", sounds: ["day0", "day1", "day2", "day3"],
    view(s) {
      const hand = World.moves.pose("gay"), q = s.m, far = Math.hypot(s.me.x - q.x, s.me.z - q.z) || 1, sx = (s.me.x - q.x) / far, sz = (s.me.z - q.z) / far;
      hand.k = 0.05 + swing(s.arm / 0.25) * 0.08;
      // Cây đàn nhỏ dựa vách thì cầm hẳn lên, dây nào vừa gảy thì dây đó rung
      if (!s.took) (s.took = true), s.thing.area.max.z - s.thing.area.min.z < 1 && (s.own = World.moves.grab(s.thing, {})), s.own && (s.own.visible = false);
      const yaw = Math.atan2(-sx, -sz), ex = q.x + sx * 0.75, ez = q.z + sz * 0.75;
      axe.visible = true, axe.position.set(ex + sx * 0.46 - sz * -0.02, 1.13 + Math.sin(s.t * 1.7) * 0.004, ez + sz * 0.46), (axe.rotation.order = "YXZ"), axe.rotation.set(-0.75, yaw, 0.1);
      strings.forEach((g, i) => (g.position.y = Math.sin(s.flash[i] * 210) * 0.005 * Math.max(0, 1 - s.flash[i] / 0.5)));
      return { eye: [ex, 1.5, ez], at: [ex + sx * 1.2, 1.13, ez + sz * 1.2], roll: Math.sin(s.t * 1.7) * 0.01 };
    },
    end(s) { axe.position.y = -9; if (s.own) s.own.visible = true; },
  });

  // ---------- Micro: giữ để lên giọng ----------

  MINI_GAMES.hatthu = {
    name: "Hát thử", button: "Giữ để lên giọng",
    how: [HOLD("giữ thì giọng lên cao, thả thì giọng xuống")],
    start(s) { Object.assign(s, { m: middle(s), y: 0.4, v: 0, good: 0, all: 0, trail: [] }), (s.line = (t) => 0.5 + Math.sin(t * 0.9) * 0.2 + Math.sin(t * 0.37 + 2) * 0.16 + Math.sin(t * 2.1) * 0.05), score("Giữ chấm trắng nằm trong dải vàng"); },
    step(s, dt, I) {
      const long = 24, sing = s.t > 1.5 && !s.over;
      (s.v = clamp(s.v + (I.down ? 1.9 : -1.9) * dt, -0.62, 0.62)), (s.y = clamp(s.y + s.v * dt, 0.03, 0.97)), (s.y === 0.03 || s.y === 0.97) && (s.v = 0);
      const near = Math.abs(s.y - s.line(s.t)) < 0.105;
      if (sing && dt) s.all += dt, near && (s.good += dt), Sound.hum(220 * 2 ** (s.y * 1.25), near ? 1 : 0.55);
      if (s.t > long && !s.over) { const right = Math.round((s.good / s.all) * 100); Sound.hum(0), play(right > 55 ? "votay" : "badum"), finish(right > 80 ? `Đúng giọng ${right} phần trăm. Sân khấu này nhỏ rồi.` : right > 50 ? `Đúng giọng ${right} phần trăm.` : `Đúng giọng ${right} phần trăm. Cái loa xin nghỉ sớm.`, right); }
      s.trail.push(s.y), s.trail.length > 60 && s.trail.shift();
      if (sing) { const now = Math.floor((s.good / Math.max(0.1, s.all)) * 100); if (Math.floor(s.t * 2) !== s.tick) (s.tick = Math.floor(s.t * 2)), score(`Đúng giọng ${now} phần trăm`), near && s.tick % 4 === 0 && spray(s.m.x, 1.7, s.m.z, "not"); }
      const c = pad(true), W = 560, H = 360, X = 190, Y = (v) => H - 20 - v * (H - 40);
      c.clearRect(0, 0, W, H), (c.fillStyle = "rgb(23 25 28 / 0.72)"), c.beginPath(), c.roundRect(0, 0, W, H, 22), c.fill(), (c.lineCap = c.lineJoin = "round");
      (c.strokeStyle = near ? "#ffcf4d" : "#d79a00"), (c.lineWidth = 62), c.beginPath();
      for (let x = 24; x <= W - 24; x += 8) c.lineTo(x, Y(s.line(s.t + (x - X) / 130)));
      c.stroke(), (c.strokeStyle = "rgb(255 255 255 / 0.7)"), (c.lineWidth = 7), c.beginPath();
      s.trail.forEach((v, i) => c.lineTo(X - (s.trail.length - 1 - i) * 2.7, Y(v)));
      c.stroke(), (c.fillStyle = near ? INK : "#fff"), (c.strokeStyle = "#fff"), (c.lineWidth = 6), c.beginPath(), c.arc(X, Y(s.y), 15, 0, 7), c.fill(), c.stroke();
      World.moves.pose("hat", "micro").k = (s.t * 0.15) % 1;
      return { eye: [s.m.x, 1.55, s.m.z - 0.5], at: [s.m.x + Math.sin(s.t * 0.4) * 0.4, 1.3, s.m.z - 6] };
    },
    end() { Sound.hum(0); },
  };

  // ---------- Cờ ca rô ----------

  const N = 9, CELL = 0.054, BOARDS = { clbco: { x: 8, z: 114.6, y: 0.675, sx: -1, sz: 0 }, coituong: { x: 11.45, z: -4.15, y: 0.712, sx: 1, sz: 0, foe: "ongdao" }, coco: { x: -26.4, z: -71, y: 0.745, sx: 0.7, sz: 0.7, foe: "ongdao" } };
  const board = group((m) => { m.box(M.goSang, 0, 0, 0, 0.56, 0.022, 0.56), m.box(M.goToi, 0, -0.002, 0, 0.58, 0.016, 0.58); for (let i = 0; i <= N; i++) m.box(M.goToi, (i - N / 2) * CELL, 0.0222, 0, 0.002, 0.001, N * CELL), m.box(M.goToi, 0, 0.0222, (i - N / 2) * CELL, N * CELL, 0.001, 0.002); }, 0, -9, 0, 0);
  const pick = group((m) => m.add(gloss("#ffb400"), new THREE.TorusGeometry(0.023, 0.003, 8, 28).rotateX(PI / 2), place(0, 0, 0)), 0, -9, 0, 0), stones = [[], []];
  // Quân cờ vua bày sẵn trên bàn câu lạc bộ, lúc chơi ca rô thì cất qua một bên
  const chess = group((m) => { for (const [i, j, k] of [[0, 1, 0], [2, 1, 0], [3, 0, 0], [5, 2, 0], [6, 1, 0], [1, 6, 1], [3, 5, 1], [4, 7, 1], [6, 6, 1], [7, 5, 1]]) m.tube(k ? M.than : M.trang, -0.28 + i * 0.08, 0, -0.28 + j * 0.08, 0.012, 0.026, 0.09, { sides: 14 }), m.ball(k ? M.than : M.trang, -0.28 + i * 0.08, 0.103, -0.28 + j * 0.08, 0.018); }, 8, 0.672, 114.6, 16);
  function stone(who, n) {
    return (stones[who][n] ??= group(who ? (m) => m.add(gloss("#2f78c4"), new THREE.TorusGeometry(0.0155, 0.0052, 10, 30).rotateX(PI / 2), place(0, 0, 0)) : (m) => { for (const q of [-1, 1]) m.add(gloss("#d8453f"), new THREE.CapsuleGeometry(0.0052, 0.036, 5, 12).rotateZ(PI / 2), place(0, 0, 0, 0, (q * PI) / 4)); }, 0, -9, 0, 0));
  }
  const WAYS = [[1, 0], [0, 1], [1, 1], [1, -1]], inside = (x, z) => x >= 0 && z >= 0 && x < N && z < N;
  const run5 = (b, x, z, who) => WAYS.map(([dx, dz]) => { const line = [[x, z]]; for (const q of [-1, 1]) for (let i = 1; inside(x + dx * i * q, z + dz * i * q) && b[x + dx * i * q][z + dz * i * q] === who; i++) line.push([x + dx * i * q, z + dz * i * q]); return line; }).find((l) => l.length >= 5);
  // Máy chấm điểm từng ô trống: đi vô đó thì mình nối được mấy con, chặn được đối thủ mấy con
  function think(b) {
    const worth = (x, z, who) => WAYS.reduce((sum, [dx, dz]) => { let n = 0, open = 0; for (const q of [-1, 1]) { let i = 1; for (; inside(x + dx * i * q, z + dz * i * q) && b[x + dx * i * q][z + dz * i * q] === who; i++) n++; if (inside(x + dx * i * q, z + dz * i * q) && b[x + dx * i * q][z + dz * i * q] == null) open++; } return sum + (n >= 4 ? 1e6 : open ? 10 ** n * open * open : 0); }, 0);
    const care = Math.random() < 0.75 ? 1 : 0.15; // thỉnh thoảng lo đánh mà quên chặn, như người thật
    let top = -1, cell = [4, 4];
    for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (b[x][z] == null) { const v = worth(x, z, 1) * 1.15 + worth(x, z, 0) * care + Math.random() * 4 - Math.hypot(x - 4, z - 4) * 0.4; if (v > top) (top = v), (cell = [x, z]); }
    return cell;
  }
  const caro = {
    name: "Cờ ca rô", button: "Đặt quân",
    how: [[[["KeyW", "W"], ["KeyA", "A"], ["KeyS", "S"], ["KeyD", "D"]], "chọn ô, hoặc đưa chuột", "Kéo ngón tay để chọn ô"], HOLD("đặt quân"), [[], "năm con liền là thắng"]],
    start(s) {
      const o = (s.o = BOARDS[s.kind]), far = Math.hypot(o.sx, o.sz), k = [o.sx / far, o.sz / far];
      Object.assign(s, { k, b: Array.from({ length: N }, () => Array(N).fill(null)), x: 4, z: 4, n: [0, 0], turn: 0, wait: 0, falling: [] }), score("Tới lượt bạn");
      board.visible = true, board.position.set(o.x, o.y, o.z), (board.rotation.y = Math.atan2(k[0], k[1])), (chess.userData.gone = s.kind === "clbco"), (chess.visible = !chess.userData.gone);
      if (o.foe) foe(o.foe, o.x - k[0] * 0.78, o.z - k[1] * 0.78, Math.atan2(k[0], k[1]), { sit: true, doing: "sit" });
    },
    cell: (s, x, z, y = 0.032) => board.localToWorld(new THREE.Vector3((x - 4) * CELL, y, (z - 4) * CELL)),
    drop(s, x, z, who) {
      const g = stone(who, s.n[who]++);
      s.b[x][z] = who, s.falling.push({ g, t: 0, to: this.cell(s, x, z) }), (g.visible = true), (g.rotation.y = board.rotation.y);
      const line = run5(s.b, x, z, who);
      if (line) { s.line = line, score(""), play(who ? "badum" : "votay"); finish(who ? "Bên kia nối được năm con. Xin thua, xin đánh lại." : "Năm con liền! Bạn thắng.", who ? 0 : 1); }
      else if (s.n[0] + s.n[1] === N * N) finish("Kín bàn, hòa. Hai bên bắt tay.", 0);
      else (s.turn = 1 - who), (s.wait = 0.65), score(who ? "Tới lượt bạn" : "Đối thủ đang nghĩ");
    },
    press(s) { if (s.turn || s.b[Math.round(s.x)][Math.round(s.z)] != null) return void (s.turn || play("wrong")); this.drop(s, Math.round(s.x), Math.round(s.z), 0); },
    key(s, code) { const go = { KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0], KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1] }[code]; if (!go) return false; (s.x = clamp(Math.round(s.x) + go[0], 0, 8)), (s.z = clamp(Math.round(s.z) + go[1], 0, 8)); return true; },
    step(s, dt, I) {
      (s.x = clamp(s.x + I.x * 7, 0, 8)), (s.z = clamp(s.z + I.y * 7, 0, 8));
      if (s.turn === 1 && !s.over && (s.wait -= dt) < 0) this.drop(s, ...think(s.b), 1);
      for (const q of s.falling) { const k = Math.min(1, (q.t += dt) / 0.24); q.g.position.copy(q.to), (q.g.position.y += (1 - k * k) * 0.16); if (k === 1 && !q.down) (q.down = true), play("clack"); }
      if (s.line) s.line.forEach(([x, z], i) => { const g = s.falling.find((q) => q.to.distanceTo(this.cell(s, x, z)) < 0.01)?.g; g && s.falling.every((q) => q.down) && (g.position.y = board.position.y + 0.032 + Math.max(0, Math.sin(s.t * 6 - i * 0.6)) * 0.018); });
      pick.visible = !s.over && !s.turn, pick.position.copy(this.cell(s, Math.round(s.x), Math.round(s.z), 0.028));
      const { o, k } = s;
      return { eye: [o.x + k[0] * 0.44, o.y + 0.62, o.z + k[1] * 0.44], at: [o.x - k[0] * 0.03, o.y, o.z - k[1] * 0.03], zoom: 0.95 };
    },
    end() { board.position.y = pick.position.y = -9, stones.flat().forEach((g) => (g.position.y = -9)), (chess.userData.gone = false), (chess.visible = true); },
  };
  for (const at of Object.keys(BOARDS)) MINI_GAMES[at] = caro;

  // ---------- Giữ nhịp: máy chạy bộ, bánh xoay vai ----------

  // Bấm đều tay thì lực lên, ngưng thì tụt. Giữ cho nằm trong khúc xanh, khúc xanh thì cứ dời chỗ
  const pace = (name, o) => ({
    name, button: o.button,
    how: [[[["Space", "␣"]], o.verb, o.verb]],
    start(s) { Object.assign(s, { m: middle(s), v: 0, far: 0, left: 25, mid: 0.4, goal: 0.4, tap: 9, foot: 0 }), o.start?.(s), score("Giữ vạch trắng trong khúc xanh"); },
    press(s) { (s.v = Math.min(1, s.v + 0.115)), (s.tap = 0), (s.foot = 1 - s.foot), play(o.sound); },
    step(s, dt) {
      (s.v = Math.max(0, s.v - (0.16 + s.v * 0.42) * dt)), (s.tap += dt);
      if (!s.over) {
        if (Math.floor(s.left / 5) !== Math.floor((s.left - dt) / 5)) s.goal = rand(0.32, 0.72);
        s.mid = mix(s.mid, s.goal, dt * 1.4);
        const good = Math.abs(s.v - s.mid) < 0.13, was = Math.ceil(s.left);
        if (good) s.far += s.v * o.rate * dt;
        bar(s.v, [s.mid - 0.13, s.mid + 0.13]);
        if (Math.ceil((s.left -= dt)) !== was) score(o.score(Math.round(s.far), Math.max(0, Math.ceil(s.left))));
        if (s.left <= 0) finish(o.done(Math.round(s.far)), Math.round(s.far));
      }
      return o.view(s, dt);
    },
    end(s) { o.end?.(s); },
  });
  const belt = group((m) => { for (let i = 0; i < 7; i++) m.box(gloss("#3a3f48"), i * 0.2, 0, 0, 0.035, 0.002, 0.48); }, 0, -9, 0, 0);
  MINI_GAMES.maychay = pace("Máy chạy bộ", {
    button: "Bước", verb: "bấm đều tay để chạy", sound: "step", rate: 9, score: (n, left) => `${n} mét, còn ${left} giây`, done: (n) => (n > 90 ? `Chạy ${n} mét mà vẫn ở chỗ cũ.` : `Được ${n} mét. Máy báo đốt bốn calo.`),
    start(s) { s.z = Math.abs(s.me.z + 46) < Math.abs(s.me.z + 47.5) ? -46 : -47.5; },
    view(s, dt) {
      s.roll = ((s.roll ?? 0) + s.v * dt * 2.6) % 0.2, belt.position.set(-9.55 + s.roll, 0.194, s.z), (belt.visible = true);
      s.walk = (s.walk ?? 0) + s.v * dt * 15;
      return { eye: [-8.75, 1.62 + Math.abs(Math.sin(s.walk)) * 0.045 * clamp(s.v * 2), s.z + Math.sin(s.walk) * 0.02], at: [-9.75, 1.16 + Math.abs(Math.sin(s.walk)) * 0.03, s.z], roll: Math.sin(s.walk) * 0.012 * s.v };
    },
    end() { belt.position.y = -9; },
  });
  MINI_GAMES.xoayvai = pace("Bánh xoay vai", {
    button: "Xoay", verb: "bấm đều tay để giữ bánh quay", sound: "squeak", rate: 2, score: (n, left) => `${n} vòng, còn ${left} giây`, done: (n) => (n > 18 ? `${n} vòng! Vai kêu rắc rắc, nghe khỏe.` : `${n} vòng. Cái vai cảm ơn.`),
    view(s, dt) {
      const side = s.me.z > -4.3 ? 1 : -1;
      World.street.town.out.moving.wheels.forEach((w) => (w.spin = Math.max(w.spin ?? 0, s.v * 9)));
      (s.ang = (s.ang ?? 0) + s.v * dt * 9), (World.moves.pose("quay").k = (s.ang / 22) % 1);
      return { eye: [-10.7, 1.52, -4.3 + side * 0.95], at: [-10.7, 1.3, -4.3] };
    },
  });

  // ---------- Bao cát, đẩy tạ ----------

  MINI_GAMES.baocat = {
    name: "Bao cát", button: "Đấm", how: [[[["Space", "␣"]], "đấm lúc bao cát văng trở lại", "Đấm lúc bao cát văng trở lại"]],
    start(s) {
      const m = middle(s), far = Math.hypot(s.me.x - m.x, s.me.z - m.z) || 1;
      Object.assign(s, { m, d: [(s.me.x - m.x) / far, (s.me.z - m.z) / far], g: World.moves.grab(s.thing, { pivot: "tren" }), a: 0, w: 0, combo: 0, top: 0, pts: 0, left: 25, fist: 9, side: 0, shake: 0 }), score("Đợi nó về rồi đấm");
    },
    press(s) {
      if (s.fist < 0.2) return;
      (s.fist = 0), (s.side = 1 - s.side);
      if (s.a < -0.1) return (s.combo = 0), play("whoosh"), tell("Hụt, nó đang bay ra.");
      const back = s.w > 0.25, sweet = back && Math.abs(s.a) < 0.12;
      (s.combo = back || !s.pts ? s.combo + 1 : 1), (s.top = Math.max(s.top, s.combo)), (s.pts += sweet ? 3 : back ? 2 : 1), (s.w = sweet ? -3.1 : -2.1), (s.shake = 1), play("bonk");
      sweet && tell(`Trúng tâm! Liền ${s.combo} cú`, true), spray(s.m.x + s.d[0] * 0.25, 1.4, s.m.z + s.d[1] * 0.25, sweet ? "sao" : "bui");
    },
    step(s, dt) {
      (s.w += (-8.5 * Math.sin(s.a) - s.w * 0.55) * dt), (s.a += s.w * dt), (s.fist += dt), (s.shake *= 1 - dt * 7);
      if (s.g) s.g.rotation.set(-s.a * s.d[1], 0, s.a * s.d[0]);
      if (!s.over) { const was = Math.ceil(s.left); if (Math.ceil((s.left -= dt)) !== was) score(`${s.pts} điểm, còn ${Math.max(0, Math.ceil(s.left))} giây`); if (s.left <= 0) finish(`${s.pts} điểm, liền tay ${s.top} cú.`, s.pts); }
      const k = clamp(s.fist / 0.3), hand = World.moves.pose("dam");
      hand.k = (s.side ? 0 : 0.1653) + k * 0.1653;
      const far = 1.02 - swing(s.fist / 0.3) * 0.1, side = (s.side ? 1 : -1) * swing(s.fist / 0.3) * 0.04;
      return { eye: [s.m.x + s.d[0] * far - s.d[1] * side, 1.5, s.m.z + s.d[1] * far + s.d[0] * side], at: [s.m.x, 1.34, s.m.z], roll: Math.sin(s.t * 60) * 0.006 * s.shake + side * 0.3 };
    },
    end(s) { s.g?.quaternion.identity(); },
  };
  MINI_GAMES.nangta = {
    name: "Đẩy tạ", button: "Giữ để đẩy", how: [HOLD("giữ để đẩy lên, thả khi vạch nằm trong khúc xanh")],
    start(s) { Object.assign(s, { m: middle(s), g: World.moves.grab(s.thing, {}), up: 0, reps: 0, miss: 0, held: false, rest: 0 }), (s.y0 = s.g?.position.y), score("Lần 1 trên 8"); },
    press(s) { if (s.up < 0.06) s.held = true; },
    release(s) {
      if (!s.held) return;
      s.held = false;
      const [a, b] = this.zone(s), good = s.up >= a && s.up <= b;
      good ? (s.reps++, play("clang"), tell(["Gọn!", "Nữa!", "Khỏe!"][s.reps % 3], true)) : (s.miss++, play("bonk"), tell(s.up < a ? "Chưa tới. Đẩy thêm chút." : "Quá tay, tạ nó rung."));
      if (s.reps + s.miss >= 8) finish(s.reps === 8 ? "Đủ tám cái! Huấn luyện viên ghi sổ." : `Đẩy chuẩn ${s.reps} trên 8 cái.`, s.reps);
      else score(`Lần ${s.reps + s.miss + 1} trên 8`);
    },
    zone: (s) => { const n = s.reps + s.miss, mid = 0.62 + ((n * 7) % 4) * 0.08, half = 0.12 - n * 0.008; return [mid - half, mid + half]; },
    step(s, dt) {
      const n = s.reps + s.miss;
      if (s.held) (s.up = Math.min(1, s.up + dt * (0.62 + n * 0.055))), s.up === 1 && this.release(s); else s.up = Math.max(0, s.up - dt * 1.9);
      if (!s.over) bar(s.up, this.zone(s));
      const shake = s.held ? Math.sin(s.t * 48) * 0.0035 * (1 + n * 0.3) * s.up : 0;
      if (s.g) s.g.position.y = s.y0 + s.up * 0.34 + shake, (s.g.rotation.z = shake * 2);
      World.moves.pose("nang").k = Math.asin(s.up) / 19;
      return { eye: [s.m.x, 1.24 + shake * 2, s.m.z + 1.15], at: [s.m.x, 1.12 + s.up * 0.12, s.m.z] };
    },
    end(s) { if (s.g) s.g.position.y = s.y0, (s.g.rotation.z = 0); },
  };

  // ---------- Vẽ phấn lên tường: vẽ thật, lưu lại trong máy ----------

  const WALL = "ting-ting-ve", chalk = ["#f6f3ea", "#ffe08a", "#ff9a8a", "#9fd0f5", "#b9e6a8"], beam = new THREE.Raycaster();
  let wall = null;
  function findWall() {
    if (wall) return wall;
    World.scene.traverse((o) => { if (!wall && o.isMesh && o.material.map?.isCanvasTexture) { const p = o.getWorldPosition(new THREE.Vector3()); if (Math.abs(p.x - 25.92) < 0.1 && Math.abs(p.z - 57.75) < 0.12 && p.y > 0.3 && p.y < 1.4) wall = o; } });
    return wall;
  }
  function repaint(image) { const cv = findWall().material.map.image; const c = cv.getContext("2d"); c.save(), c.setTransform(1, 0, 0, 1, 0, 0), c.drawImage(image, 0, 0, cv.width, cv.height), c.restore(), (wall.material.map.needsUpdate = true); }
  if (localStorage[WALL]) { const old = new Image(); (old.onload = () => findWall() && repaint(old)), (old.src = localStorage[WALL]); }
  const tip = group((m) => m.add(gloss("#ffffff"), new THREE.TorusGeometry(0.014, 0.003, 6, 22), place(0, 0, 0)), 0, -9, 0, 0);
  MINI_GAMES.vephan = {
    name: "Vẽ phấn", button: "Giữ để vẽ",
    how: [[[], "đưa chuột để dời viên phấn", "Kéo ngón tay để dời viên phấn"], HOLD("giữ để vẽ"), [[["Digit1", "1"], ["Digit5", "5"]], "đổi màu", ""], [[["Digit6", "6"]], "khăn lau", ""]],
    start(s) { findWall(), Object.assign(s, { u: 0.5, v: 0.5, q: 0, last: null, ink: 0 }), score("Muốn vẽ gì thì vẽ, vẽ xong nó ở đó luôn"); },
    key(s, code) { const n = /^Digit([1-6])$/.exec(code); if (!n) return false; (s.q = n[1] - 1), play("click"), tell(s.q === 5 ? "Khăn lau" : ["Phấn trắng", "Phấn vàng", "Phấn hồng", "Phấn xanh dương", "Phấn xanh lá"][s.q], true); return true; },
    step(s, dt, I) {
      if (!wall) return { eye: [25.92, 1.3, 59.4], at: [25.92, 1, 57.7] };
      (s.u = clamp(s.u + I.x * 0.38, 0.02, 0.98)), (s.v = clamp(s.v - I.y * 1.2, 0.05, 0.95));
      const { width: w, height: h } = wall.geometry.parameters, p = wall.localToWorld(new THREE.Vector3((s.u - 0.5) * w, (s.v - 0.5) * h, 0.012));
      tip.visible = true, tip.position.copy(p), (tip.rotation.y = wall.rotation.y);
      if (I.down) {
        const cv = wall.material.map.image, c = cv.getContext("2d"), x = s.u * cv.width, y = (1 - s.v) * cv.height, rub = s.q === 5;
        if (!s.last || s.last[0] !== x || s.last[1] !== y) {
          c.save(), c.setTransform(1, 0, 0, 1, 0, 0), (c.lineCap = c.lineJoin = "round"), (c.strokeStyle = rub ? "#2b4a40" : chalk[s.q]), (c.lineWidth = cv.height * (rub ? 0.13 : 0.022)), c.beginPath(), c.moveTo(...(s.last ?? [x - 0.5, y])), c.lineTo(x, y), c.stroke(), c.restore();
          (wall.material.map.needsUpdate = true), (s.dirty = true), (s.ink += dt), (s.last = [x, y]);
          if (s.t - (s.heard ?? -1) > 0.22) (s.heard = s.t), play("paper");
          if (Math.random() < dt * 5) spray(p.x, p.y, p.z + 0.03, "bui");
        }
      } else s.last = null;
      World.moves.pose(s.q === 5 ? "vuot" : "viet", s.q === 5 ? undefined : "phan").k = I.down ? (s.t * 0.3) % 0.5 : 0.1;
      const x = mix(25.92, p.x, 0.75);
      return { eye: [x, 1.18, 58.95], at: [x, mix(1.1, p.y, 0.6), 57.75] };
    },
    end(s) { tip.position.y = -9; if (s.dirty) try { localStorage[WALL] = wall.material.map.image.toDataURL("image/jpeg", 0.7); } catch { /* đầy bộ nhớ thì bức vẽ còn tới lúc tắt game */ } },
  };

  // ---------- Máy tính: hứng thư thật, né thư lừa ----------

  // Ảnh trò chơi dán ngay lên mặt màn hình của cái máy đang ngồi
  const sheet = document.createElement("canvas"), W = (sheet.width = 768), H = (sheet.height = 420), c = sheet.getContext("2d"), skin = new THREE.CanvasTexture(sheet);
  skin.colorSpace = THREE.SRGBColorSpace;
  const glass = new THREE.Group();
  glass.add(new THREE.Mesh(new THREE.PlaneGeometry(0.534, 0.292), new THREE.MeshBasicMaterial({ map: skin, toneMapped: false }))), (glass.rotation.y = PI / 2), (glass.visible = false), World.scene.add(glass);
  const inbox = (x, y, seats) => ({
    name: "Lọc thư rác", button: "Dọn màn hình",
    how: [[[["KeyA", "A"], ["KeyD", "D"]], "hứng thư trắng, né thư đỏ", "Kéo ngón tay để hứng thư trắng, né thư đỏ"], HOLD("dọn hết thư đỏ, ba lần")],
    end() { glass.visible = false; },
    start(s) { const z = seats.reduce((a, b) => (Math.abs(a - s.me.z) < Math.abs(b - s.me.z) ? a : b));
      glass.position.set(x + 0.004, y, z), (glass.visible = true), Object.assign(s, { z, x: 0.5, list: [], next: 0.6, got: 0, lives: 3, clean: 3, hurt: 0 }), this.hud(s); },
    hud(s) { score(`${s.got} thư, còn ${s.lives} mạng`); },
    press(s) { if (!s.clean) return play("wrong"); s.clean--, play("whoosh"), (s.list = s.list.filter((q) => !q.bad)), tell(`Dọn sạch! Còn ${s.clean} lần`, true); },
    step(s, dt, I) {
      s.x = clamp(s.x + I.x * 0.75, 0.06, 0.94), (s.hurt = Math.max(0, s.hurt - dt));
      const fast = 0.3 + s.t * 0.011;
      if (!s.over && (s.next -= dt) < 0) (s.next = Math.max(0.26, 0.8 - s.t * 0.014)), s.list.push({ x: rand(0.11, 0.89), y: -0.1, bad: Math.random() < 0.45, v: rand(0.85, 1.25), w: rand(0, 6), word: ["BẤM NHẬN QUÀ", "KHÓA TÀI KHOẢN", "GỬI MÃ OTP", "TRÚNG XE", "VAY NÓNG"][Math.floor(Math.random() * 5)] });
      for (const q of s.list) {
        q.y += q.v * fast * dt;
        if (q.done || q.y < 0.83 || q.y > 0.95 || Math.abs(q.x - s.x) > 0.095) continue;
        q.done = true;
        if (!q.bad) s.got++, play("tingshort"); else if (!s.over) (s.hurt = 0.4), play("wrong"), --s.lives || finish(`Hứng được ${s.got} thư thật trước khi máy dính đầy thư rác.`, s.got);
        this.hud(s);
      }
      s.list = s.list.filter((q) => !q.done && q.y < 1.1);
      (c.textAlign = "center"), (c.textBaseline = "middle"), (c.fillStyle = s.hurt ? "#5a2024" : "#12324a"), c.fillRect(0, 0, W, H), (c.fillStyle = "rgb(255 255 255 / 0.06)");
      for (let i = 0; i < 9; i++) c.fillRect(0, ((i * 52 + s.t * 30) % 468) - 30, W, 24);
      for (const q of s.list) {
        const x = q.x * W + Math.sin(s.t * 2 + q.w) * 5, y = q.y * H, w = q.bad ? 78 : 30;
        (c.fillStyle = q.bad ? "#e0392f" : "#ffffff"), c.beginPath(), c.roundRect(x - w, y - 17, w * 2, 34, 6), c.fill();
        if (q.bad) (c.fillStyle = "#fff"), (c.font = "700 17px system-ui"), c.fillText(Lang.t?.(q.word) ?? q.word, x, y); else (c.strokeStyle = "#2f78c4"), (c.lineWidth = 3), c.beginPath(), c.moveTo(x - 24, y - 13), c.lineTo(x, y + 4), c.lineTo(x + 24, y - 13), c.stroke();
      }
      (c.fillStyle = "#ffb400"), c.beginPath(), c.roundRect(s.x * W - 48, H * 0.9, 96, 26, 8), c.fill(), (c.fillStyle = INK), c.fillRect(s.x * W - 38, H * 0.9 + 6, 76, 5), (skin.needsUpdate = true);
      return { eye: [x + Math.max(0.44, 0.34 / World.camera.aspect), y + 0.05, s.z], at: [x, y - 0.01, s.z], zoom: 0.95 };
    },
  });
  MINI_GAMES.maytinh = inbox(-17.368, 1.099, [94.26, 95.56, 96.86]);
  MINI_GAMES.choinet = inbox(20.822, 1.089, [52.9, 53.9, 54.9, 55.9]);

  // ---------- Ngồi chòi: ngồi thật, ngó quanh, rải đồ ăn cho cá ----------

  MINI_GAMES.choi = {
    name: "Ngồi chòi", button: "Rải đồ ăn",
    how: [[[["KeyA", "A"], ["KeyD", "D"]], "ngó quanh, hoặc đưa chuột", "Kéo ngón tay để ngó quanh"], HOLD("rải đồ ăn cho cá")],
    start(s) { const m = middle(s), side = m.x < -9 ? 1 : -1; Object.assign(s, { m, side, yaw: 0, pitch: -0.12, fed: 0, hand: 9, line: 6 }), score("Ngồi bao lâu cũng được"); },
    press(s) { if (s.hand < 0.9) return; (s.hand = 0), s.fed++, (World.street.campus.yard.fed = 9), play("pour"), score(`Đã cho ăn ${s.fed} lần`), spray(s.m.x - s.side * 1.6, 0.5, 93.2, "vun"); },
    step(s, dt, I) {
      (s.yaw = clamp(s.yaw - I.x, -2.3, 2.3)), (s.pitch = clamp(s.pitch - I.y, -0.9, 0.7)), (s.hand += dt);
      if ((s.line -= dt) < 0) (s.line = 14), tell(["Gió từ hồ thổi vô, mát rượi.", "Con cá chép to nhất ngó mình, chắc nhớ mặt.", "Lá sen động. Một con ếch vừa đổi chỗ ngồi.", "Ngồi yên một chút cũng là làm một việc."][(s.n = ((s.n ?? -1) + 1) % 4)]);
      if (s.hand < 1) World.moves.pose("rai", "hat").k = s.hand; else World.moves.pose(null);
      // Gác chân dọc theo ghế, mặt quay ra hồ sen, thở nhẹ
      const look = s.side * 0.75 + s.yaw, x = s.m.x + s.side * 0.05, y = 1.18 + Math.sin(s.t * 1.4) * 0.006;
      seat(x, 0.6, 95.3, 0, 0, Math.PI / 2 - 0.14 + Math.sin(s.t * 1.1) * 0.05);
      return { eye: [x, y, 95.4], at: [x - Math.sin(look) * 3, y + Math.tan(s.pitch) * 3, 95.4 - Math.cos(look) * 3] };
    },
  };
})();
