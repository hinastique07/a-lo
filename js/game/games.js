// Trò chơi ngoài sân: bắn bi, tuột vòi voi, xích đu, bi lắc, các trò đánh qua đánh lại, lò cò, trượt ván, gắp thú, gà nhún.
// Mỗi trò: how (gợi ý phím), start (bày đồ), step (mỗi khung hình, trả về máy quay đứng đâu nhìn đâu), press và release (bấm, thả nút).

if (World.ok) (() => {
  const { clamp, mix, ease, finish, score, tell, bar, group, foe, seat } = Mini, { dye, M } = Scenery, PI = Math.PI, place = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
  const gloss = (q) => dye("gloss", q), matte = (q) => dye("matte", q), cloth = (q) => dye("cloth", q), rand = (a, b) => a + Math.random() * (b - a), play = (name) => Sound.play(name);
  const AIM = [[["KeyA", "A"], ["KeyD", "D"]], "ngắm, hoặc đưa chuột", "Kéo ngón tay để ngắm"], HOLD = (text) => [[["Space", "␣"]], text], spray = (x, y, z, name) => World.moves.spray(new THREE.Vector3(x, y, z), name);
  const swing = (k) => Math.sin(PI * clamp(k));

  // ---------- Bắn bi ----------

  const RING = [29.4, 75.2], R = 0.75, BI = 0.034, COLORS = ["#2f78c4", "#d8453f", "#48a35b", "#ffb400", "#8d5bb0"];
  const marble = (color, x, z) => group((m) => (m.add(gloss(color), new THREE.SphereGeometry(BI, 24, 18), place(0, 0, 0)), m.add(gloss("#ffffff"), new THREE.TorusGeometry(BI * 0.9, BI * 0.16, 8, 28), place(0, 0, 0, 0.5, 0.4))), x, 0.014 + BI, z);
  const rest = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = i ? 0.14 + i * 0.045 : 0; return [RING[0] + Math.cos(a) * r, RING[1] + Math.sin(a) * r]; });
  const marbles = rest.map(([x, z], i) => marble(COLORS[i % 5], x, z)), cue = marble("#4fd0e8", 30.3, 76.3);
  const dots = group((m) => { for (let i = 0; i < 9; i++) m.add(gloss("#ffffff"), new THREE.CircleGeometry(0.012, 14), place(0, 0, -0.22 - i * 0.13, -PI / 2)); }, 0, 0.02, 0, 0);
  dots.visible = false;
  const roll = (q, dt) => { const v = Math.hypot(q.vx, q.vz); if (v > 0.001) q.g.rotateOnWorldAxis(new THREE.Vector3(q.vz / v, 0, -q.vx / v), (v * dt) / BI); q.g.position.set(q.x, 0.014 + BI, q.z); };
  MINI_GAMES.banbi = {
    name: "Bắn bi", button: "Giữ để bắn",
    how: [AIM, HOLD("giữ lấy đà, thả ra là bắn")],
    start(s) {
      const side = s.me.z > RING[1] ? 1 : -1;
      Object.assign(s, { shots: 6, out: 0, aim: 0, side, home: [RING[0], RING[1] + side * 1.5], look: 0 });
      s.list = marbles.map((g, i) => ((g.userData.gone = false), { g, x: rest[i][0], z: rest[i][1], vx: 0, vz: 0 }));
      s.cue = { g: cue, x: 0, z: 0, vx: 0, vz: 0, mine: true };
      this.next(s);
    },
    next(s) {
      [s.cue.x, s.cue.z] = s.home, (s.cue.vx = s.cue.vz = 0), (s.ready = true), (s.power = null), (s.got = 0);
      score(`Còn ${s.shots} viên, ăn được ${s.out} trên 9`);
    },
    press(s) { if (s.ready) s.power = 0; },
    release(s) {
      if (s.power == null || !s.ready) return;
      const v = 1.1 + s.power * 3.9, a = s.aim;
      (s.cue.vx = Math.sin(a) * v), (s.cue.vz = -s.side * Math.cos(a) * v), (s.ready = false), (s.power = null), (s.fly = 0), s.shots--;
      bar(null), play("clack"), (s.flick = 0);
    },
    step(s, dt, I) {
      const all = [s.cue, ...s.list.filter((q) => !q.gone)];
      if (s.ready) {
        s.aim = clamp(s.aim + I.x * 0.35 * s.side, -0.6, 0.6);
        if (s.power != null) { const u = (I.held / 1.1) % 2; (s.power = u > 1 ? 2 - u : u), bar(s.power); }
      } else s.fly += dt;
      // Chia nhỏ bước tính để bi chạy nhanh không lọt qua nhau
      for (let n = 0; n < 6; n++) {
        const h = dt / 6;
        for (const q of all) {
          const v = Math.hypot(q.vx, q.vz), pad = Math.abs(q.x - 29.4) < 1.7 && Math.abs(q.z - 75.3) < 2.2, slow = Math.max(0, v - (pad ? 0.6 : 5) * h);
          if (v) (q.vx *= slow / v), (q.vz *= slow / v);
          q.x += q.vx * h, q.z += q.vz * h;
        }
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
          const a = all[i], b = all[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
          if (d >= BI * 2 || !d) continue;
          const nx = dx / d, nz = dz / d, push = (BI * 2 - d) / 2, hit = ((a.vx - b.vx) * nx + (a.vz - b.vz) * nz) * 1.95, [ma, mb] = a.mine ? [1, 2] : b.mine ? [2, 1] : [1.5, 1.5]; // bi cái nặng gấp đôi bi thường, húc mới văng
          a.x -= nx * push, a.z -= nz * push, b.x += nx * push, b.z += nz * push;
          if (hit <= 0) continue;
          a.vx -= (hit * ma * nx) / 3, a.vz -= (hit * ma * nz) / 3, b.vx += (hit * mb * nx) / 3, b.vz += (hit * mb * nz) / 3;
          if (hit > 0.15 && s.t - (s.heard ?? -1) > 0.05) (s.heard = s.t), play("clack");
        }
      }
      for (const q of all) {
        roll(q, dt);
        if (q.mine || q.out || Math.hypot(q.x - RING[0], q.z - RING[1]) < R + BI) continue;
        q.out = true, s.out++, s.got++, play("coin"), spray(q.x, 0.08, q.z, "sao"), tell(s.got > 1 ? `Ăn ${s.got} viên một phát!` : "Ra khỏi vòng, ăn!", true);
        score(`Còn ${s.shots} viên, ăn được ${s.out} trên 9`);
      }
      if (!s.ready && !s.over && s.fly > 0.5 && (s.fly > 5 || all.every((q) => Math.hypot(q.vx, q.vz) < 0.03))) {
        if (!s.got) tell("Trượt. Viên bi nhìn mình, mình nhìn viên bi.");
        for (const q of s.list) if (q.out && !q.gone) (q.gone = q.g.userData.gone = true), (q.g.visible = false); // bi ăn được thì bỏ túi
        if (s.out === 9) finish("Sạch vòng! Cả xóm phải đi mua bi mới.", 9);
        else if (!s.shots) finish(s.out ? `Ăn được ${s.out} viên bi.` : "Chưa ăn được viên nào. Bi vẫn là bi của người ta.", s.out);
        else this.next(s);
      }
      dots.visible = s.ready && !s.over, dots.position.set(s.cue.x, 0.022, s.cue.z), (dots.rotation.y = s.side > 0 ? -s.aim : PI + s.aim);
      // Ngồi chồm hổm sau viên bi, bắn xong thì chồm tới coi
      s.flick = Math.min(1, (s.flick ?? 1) + dt * 2.2);
      const pull = s.power ?? 0, hand = World.moves.pose("bunbi");
      hand.k = s.ready ? pull * 0.5 : 0.5 + s.flick * 0.5;
      s.look = mix(s.look, s.ready ? 0 : 1, 1 - Math.exp(-dt * 3));
      const [hx, hz] = s.home, far = 0.62 + pull * 0.08 - s.look * 0.5, a = s.aim * (1 - s.look);
      return { eye: [hx - Math.sin(a) * far, 0.56 + s.look * 0.5, hz + s.side * Math.cos(a) * far], at: [mix(hx + Math.sin(a) * 0.7, RING[0], s.look), 0.06, mix(hz - s.side * 0.75, RING[1], s.look)], zoom: 0.92 };
    },
    end(s) { dots.visible = false, marbles.forEach((g, i) => ((g.userData.gone = false), (g.visible = true), g.position.set(rest[i][0], 0.014 + BI, rest[i][1]))), cue.position.set(30.3, 0.014 + BI, 76.3); },
  };

  // ---------- Tuột vòi con voi ----------

  const VOI = [27.2, 61.5], chute = new THREE.CatmullRomCurve3([[0.35, 1.76], [-0.5, 1.74], [-1.15, 1.46], [-1.85, 0.82], [-2.4, 0.4], [-2.95, 0.26]].map(([x, y]) => new THREE.Vector3(VOI[0] + x, y, VOI[1]))), LONG = chute.getLength(), on = new THREE.Vector3(), way = new THREE.Vector3();
  MINI_GAMES.voituot = {
    name: "Cầu tuột con voi", button: "Leo, đẩy, phóng",
    how: [HOLD("leo lên, rồi giữ lấy đà và thả để tuột"), [[["Space", "␣"]], "bấm lúc tới đầu vòi để phóng xa", "Tới đầu vòi thì bấm để phóng xa"]],
    start(s) { Object.assign(s, { phase: "leo", up: 0, want: 1, d: 0, v: 0, roll: 0 }), score("Bấm để leo thang"); },
    press(s) {
      if (s.phase === "leo") (s.want = Math.min(6, s.want + 1)), play("step");
      else if (s.phase === "tuot") {
        const left = LONG - s.d;
        if (!s.kick && left < 1.1) (s.kick = clamp(1 - left / 1.1) * 0.75 + 0.25), play("boing");
      }
    },
    release(s, held) { if (s.phase === "ngoi") (s.phase = "tuot"), (s.v = 0.7 + clamp(held / 0.9) * 2), bar(null), play("slip"), score(""), (World.street.town.out.moving.gam.ears.wild = 4); },
    step(s, dt, I) {
      const [ex, ez] = VOI;
      s.roll = mix(s.roll, clamp(I.x * 6, -0.2, 0.2), 0.1);
      if (s.phase === "leo") {
        if (I.down && s.up > s.want - 0.15) s.want = Math.min(6, s.want + 1), play("step"); // giữ luôn nút thì leo một mạch
        s.up = Math.min(s.want, s.up + dt * 3.4);
        const n = Math.floor(s.up), f = s.up - n;
        if (s.up >= 6) (s.phase = "ngoi"), (I.down = false), score("Giữ lấy đà, thả ra là tuột");
        const x = ex + 2.35 - s.up * 0.26, y = 0.26 * s.up + swing(f) * 0.05 + 1.5 - ease(s.up - 5) * 0.55;
        return { eye: [x, y, ez + Math.sin(s.up * PI) * 0.03], at: [x - 2, y - 0.75 + ease(s.up - 5) * 0.2, ez], roll: Math.sin(s.up * PI) * 0.025 };
      }
      if (s.phase === "ngoi") {
        if (I.down) bar(clamp(I.held / 0.9));
        const back = I.down ? clamp(I.held / 0.9) * 0.16 : Math.sin(s.t * 2) * 0.01;
        seat(ex + 0.42 + back, 1.86, ez, PI / 2, 0.05, 0.9);
        return { eye: [ex + 0.62 + back, 2.42, ez], at: [ex - 2.4, 0.9, ez] };
      }
      if (s.phase === "tuot") {
        chute.getTangentAt(clamp(s.d / LONG), way), chute.getPointAt(clamp(s.d / LONG), on);
        s.v = Math.max(0.5, s.v + (-way.y * 9.8 - 1.1 - s.v * 0.28) * dt), (s.d += s.v * dt);
        if (Math.random() < dt * 6) spray(on.x + 0.3, on.y + 0.1, ez + rand(-0.3, 0.3), "bui");
        if (s.d >= LONG) { const jump = s.kick ?? 0; Object.assign(s, { phase: "bay", x: on.x, y: 0.26, x0: on.x, vx: s.v * 0.85 + jump * 1.1, vy: 0.5 + jump * 2.2 }); play("whoosh"); }
        seat(on.x + 0.1, on.y + 0.1, ez, PI / 2, Math.asin(-way.y) * -0.9, 0.35);
        return { eye: [on.x + 0.34, on.y + 0.72, ez], at: [on.x - 1.2, on.y + 0.62 + way.y * 1.15, ez + s.roll], roll: s.roll, zoom: 1 + s.v * 0.035 };
      }
      if (s.phase === "bay") {
        (s.vy -= 9.8 * dt), (s.y += s.vy * dt), (s.x -= s.vx * dt);
        if (s.y <= 0) {
          s.x = Math.max(s.x, 22.6), (s.far = Math.round((s.x0 - s.x) * 10) / 10), (s.phase = "dung"), (s.land = 0), play("bonk"), spray(s.x, 0.1, ez, "bui");
          s.exit = [s.x, ez, PI / 2, -0.08]; // tuột tới đâu thì đứng dậy ở đó
          tell(s.kick > 0.8 ? `Phóng xa ${s.far} mét. Con voi vẫy tai vỗ tay.` : `Đáp đất, cách đầu vòi ${s.far} mét.`, true), score(`${s.far} mét`);
        } else seat(s.x + 0.1, s.y + 0.15, ez, PI / 2, -0.1, 0.6);
      }
      // Chạm đất: nhún xuống rồi đứng thẳng dậy
      const k = s.phase === "dung" ? (s.land += dt) : 0, dip = swing(k / 0.5) * 0.35, tall = ease((k - 0.15) / 0.5);
      if (s.phase === "dung") seat(s.x, -5, ez, 0);
      if (k > 1.5 && !s.done) (s.done = true), queueMicrotask(Mini.stop);
      return { eye: [s.x + 0.2 * (1 - tall), mix(Math.max(0, s.y) + 0.95, 1.52, tall) - dip, ez], at: [s.x - 2.2, mix(0.55, 1.38, tall) - dip, ez] };
    },
  };

  // ---------- Xích đu ----------

  const DU = [16.65, 2.35, 62.3], ROPE = 1.9;
  MINI_GAMES.xichdu = {
    name: "Xích đu", button: "Giữ để nhún",
    how: [[[["KeyE", "E"]], "giữ lúc bay tới, thả lúc lùi về", "Giữ lúc bay tới, thả lúc lùi về"], [[["Space", "␣"]], "nhảy ra xa", "Nhảy lúc đang bay tới"]],
    start(s) { const g = World.street.town.out.moving.gam.swings[0]; g.held = true, Object.assign(s, { g, a: g.g.rotation.x || 0.06, w: 0.3, top: 0, yaw: 0, pitch: 0, kick: 0 }), score("Nhún cho cao rồi nhảy"); },
    alt(s) {
      if (s.fly || s.t < 0.8) return;
      const v = s.w * ROPE;
      Object.assign(s, { fly: 0.001, y: DU[1] - Math.cos(s.a) * ROPE, z: DU[2] - Math.sin(s.a) * ROPE, vy: Math.sin(s.a) * v, vz: -Math.cos(s.a) * v }), play("whoosh");
    },
    step(s, dt, I) {
      // Bay tới là w âm vì mặt quay về phía z lớn
      const ahead = -s.w, pump = I.down ? (ahead > 0.05 ? 1.15 : -0.5) : ahead < -0.05 ? 0.35 : 0;
      const pushed = -Math.sign(ahead || 1) * pump;
      s.w += (-(9.8 / ROPE) * Math.sin(s.a) - s.w * 0.1 + pushed) * dt, (s.a += s.w * dt);
      if (Math.abs(s.a) > 1.2) (s.a = Math.sign(s.a) * 1.2), (s.w *= -0.3);
      s.g.g.rotation.x = s.a;
      if (Math.sign(s.w) !== Math.sign(s.old ?? s.w) && !s.fly) { const deg = Math.round(Math.abs(s.a) * 57.3); play("squeak"); if (deg > s.top) (s.top = deg), score(`Cao nhất ${deg} độ`); }
      s.old = s.w, s.kick = mix(s.kick, I.down ? 1 : 0, 1 - Math.exp(-dt * 8));
      if (!s.fly) {
        const y = DU[1] - Math.cos(s.a) * ROPE, z = DU[2] - Math.sin(s.a) * ROPE, lean = s.kick * 0.22;
        s.yaw = clamp(s.yaw - I.x, -1.2, 1.2), s.pitch = clamp(s.pitch - I.y, -0.8, 0.6);
        seat(DU[0], y + 0.1, z, PI, s.a * 0.9 + s.kick * 0.12, 1.25 - s.kick * 1.05 - (1 - s.kick) * 1.5);
        const eyeY = y + 0.72 * Math.cos(s.a), eyeZ = z - 0.72 * Math.sin(-s.a) * 1 - lean, tilt = -s.a * 0.55 + s.pitch - 0.08;
        return { eye: [DU[0], eyeY, eyeZ], at: [DU[0] + Math.sin(s.yaw) * 3, eyeY + Math.tan(clamp(tilt, -1.2, 1.2)) * 3, eyeZ + Math.cos(s.yaw) * 3], zoom: 1 + Math.abs(s.w) * 0.03 };
      }
      if (!s.land) {
        (s.fly += dt), (s.vy -= 9.8 * dt), (s.y += s.vy * dt), (s.z += s.vz * dt);
        if (s.y > 0) { seat(DU[0], s.y + 0.1, s.z, PI, 0.1, 0.5); return { eye: [DU[0], s.y + 0.8, s.z - 0.1], at: [DU[0], s.y + 0.55, s.z + 2.5] }; }
        s.far = Math.round((s.z - DU[2]) * 10) / 10, (s.land = 0.001), play("bonk"), spray(DU[0], 0.1, s.z, "bui");
        s.exit = [DU[0], s.z, PI, -0.05], seat(0, -5, 0, 0);
        finish(s.far > 2.4 ? `Bay ${s.far} mét! Mấy em nhỏ đứng hình.` : s.far > 0.4 ? `Nhảy được ${s.far} mét.` : "Nhảy lùi. Cũng là một trường phái.", Math.max(0, s.far));
      }
      const k = (s.land += dt), dip = swing(k / 0.5) * 0.4, tall = ease(k / 0.6);
      return { eye: [DU[0], mix(0.8, 1.52, tall) - dip, s.z], at: [DU[0], mix(0.5, 1.35, tall) - dip, s.z + 2.5] };
    },
    end(s) { s.g.held = false, (s.g.push = clamp(Math.abs(s.a), 0.05, 0.6)); },
  };

  // ---------- Bi lắc ----------

  const LAC = [20.1, 65.6], MEN = [1, 3, 3, 3, 3, 1], RODS = [];
  for (let i = 0; i < 6; i++) {
    const n = MEN[i], way = i % 2 ? 1 : -1, shirt = gloss(i % 2 ? "#2f78c4" : "#d8453f");
    RODS.push(group((m) => {
      m.rod(M.inox, [0, 0, -0.5], [0, 0, 0.5], 0.008, 10), m.rod(M.than, [0, 0, way * 0.5], [0, 0, way * 0.61], 0.02, 14);
      for (let k = 0; k < n; k++) {
        const d = (k - (n - 1) / 2) * 0.19;
        m.box(shirt, 0, -0.045, d, 0.03, 0.07, 0.048), m.box(M.trang, 0, -0.068, d, 0.027, 0.024, 0.042), m.ball(cloth("#e8b48a"), 0, 0.05, d, 0.024);
        for (const q of [-1, 1]) m.box(cloth("#e8b48a"), 0, -0.09, d + q * 0.011, 0.018, 0.024, 0.014), m.box(M.than, i % 2 ? -0.006 : 0.006, -0.098, d + q * 0.011, 0.032, 0.012, 0.016);
      }
    }, LAC[0] - 0.5 + i * 0.2, 0.87, LAC[1]));
  }
  const ball5 = group((m) => m.ball(M.trang, 0, 0, 0, 0.018), LAC[0], 0.77, LAC[1]);
  MINI_GAMES.bilac = {
    name: "Bi lắc", button: "Sút",
    how: [[[["KeyW", "W"], ["KeyS", "S"]], "kéo đẩy tay cầm, hoặc đưa chuột tới lui", "Kéo ngón tay lên xuống"], HOLD("sút")],
    start(s) { Object.assign(s, { me: 0, foe: 0, slide: 0, fs: 0, kick: 9, fk: 9, b: null, wait: 0.8 }), score("Bạn 0, đối thủ 0. Ai tới 3 trước thì thắng"); foe("bangai", LAC[0], LAC[1] - 0.95, 0, { doing: "stand" }); },
    press(s) { if (s.kick > 0.25) (s.kick = 0), play("squeak"); },
    goal(s, mine) {
      mine ? s.me++ : s.foe++, (s.b = null), (s.wait = 1.1), play(mine ? "tingshort" : "badum"), tell(mine ? "Vô! Bàn rung luôn." : "Thủng lưới. Thủ môn đang buộc dây giày.", mine);
      score(`Bạn ${s.me}, đối thủ ${s.foe}`);
      if (s.me === 3 || s.foe === 3) finish(s.me === 3 ? `Thắng ${s.me} trên ${s.foe}. Xoa tay, bắt tay.` : `Thua ${s.me} trên ${s.foe}. Cái bàn hơi nghiêng, chắc vậy.`, s.me);
    },
    step(s, dt, I) {
      const spin = (k) => (k < 0.06 ? (k / 0.06) * -0.7 : k < 0.14 ? -0.7 + ((k - 0.06) / 0.08) * 2.2 : 1.5 * Math.max(0, 1 - (k - 0.14) / 0.16));
      s.kick += dt, s.fk += dt, s.slide = clamp(s.slide + I.y * 0.42, -0.115, 0.115);
      if (!s.b && !s.over && (s.wait -= dt) < 0) s.b = { u: 0, d: rand(-0.2, 0.2), vu: rand(0.35, 0.6) * (Math.random() < 0.5 ? -1 : 1), vd: rand(-0.3, 0.3), still: 0 };
      const b = s.b;
      // Đối thủ dời cây gần bóng nhất cho khớp, chậm tay hơn mình một chút
      if (b && !s.over) {
        const near = [0, 2, 4].reduce((p, i) => (Math.abs(b.u + 0.5 - i * 0.2) < Math.abs(b.u + 0.5 - p * 0.2) ? i : p)), n = MEN[near], spots = Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * 0.19), d = spots.reduce((p, q) => (Math.abs(b.d - q - s.fs) < Math.abs(b.d - p - s.fs) ? q : p));
        s.fs = clamp(s.fs + clamp(b.d - d - s.fs, -0.3 * dt, 0.3 * dt), -0.115, 0.115);
        if (s.fk > 0.75 && Math.abs(b.u - (near * 0.2 - 0.5) - 0.02) < 0.045 && Math.random() < dt * 7) s.fk = 0;
        for (let q = 0; q < 4; q++) {
          const h = dt / 4;
          b.u += b.vu * h, b.d += b.vd * h, (b.vu *= 1 - 0.35 * h), (b.vd *= 1 - 0.35 * h);
          if (Math.abs(b.d) > 0.302) (b.d = Math.sign(b.d) * 0.302), (b.vd *= -0.8);
          if (Math.abs(b.u) > 0.582) { if (Math.abs(b.d) < 0.11) return this.goal(s, b.u < 0), s.view; (b.u = Math.sign(b.u) * 0.582), (b.vu *= -0.75), play("clack"); }
          for (let i = 0; i < 6; i++) {
            const blue = i % 2, a = spin(blue ? s.kick : s.fk), way = blue ? -1 : 1, foot = i * 0.2 - 0.5 + way * Math.sin(a) * 0.1, move = blue ? s.slide : s.fs;
            if (Math.abs(b.u - foot) > 0.034) continue;
            for (let k = 0; k < MEN[i]; k++) {
              const off = b.d - (k - (MEN[i] - 1) / 2) * 0.19 - move;
              if (Math.abs(off) > 0.042) continue;
              const kicking = (blue ? s.kick : s.fk) > 0.05 && (blue ? s.kick : s.fk) < 0.17;
              if (kicking) (b.vu = way * rand(1.7, 2.3)), (b.vd = off * 14 + rand(-0.15, 0.15)), (b.u = foot + way * 0.036), play("bonk");
              else { const side = Math.sign(b.u - foot) || way; (b.u = foot + side * 0.036), b.vu * side < 0 && (b.vu *= -0.45), (b.vd += off * 2); }
            }
          }
        }
        b.still = Math.hypot(b.vu, b.vd) < 0.09 ? b.still + dt : 0;
        if (b.still > 1.2) (b.still = 0), (b.vu = rand(-0.5, 0.5)), (b.vd = rand(-0.5, 0.5)); // bóng chết thì lắc bàn một cái
      }
      RODS.forEach((g, i) => { const blue = i % 2, a = spin(blue ? s.kick : s.fk); g.position.z = LAC[1] + (blue ? s.slide : s.fs), (g.rotation.z = (blue ? -1 : 1) * a); });
      ball5.visible = !!b, b && (ball5.position.set(LAC[0] + b.u, 0.77, LAC[1] + b.d), (ball5.rotation.z -= b.vu * dt * 50), (ball5.rotation.x += b.vd * dt * 50));
      const shake = s.kick < 0.15 ? Math.sin(s.kick * 90) * 0.004 : 0;
      return { eye: [LAC[0] + shake, 1.66, LAC[1] + 0.72], at: [LAC[0], 0.76, LAC[1] + 0.02], zoom: 0.95 };
    },
    end() { RODS.forEach((g) => ((g.position.z = LAC[1]), (g.rotation.z = 0))), (ball5.visible = true), ball5.position.set(LAC[0], 0.77, LAC[1]); },
  };

  // ---------- Đánh qua đánh lại: bóng bàn, cầu lông, đá cầu ----------

  const paddle = (q) => (m) => (m.add(gloss(q), new THREE.CylinderGeometry(0.085, 0.085, 0.014, 32).rotateX(PI / 2), place(0, 0.1, 0)), m.add(cloth("#d8b070"), new THREE.CylinderGeometry(0.014, 0.016, 0.11, 12), place(0, -0.03, 0)));
  const racket = (q) => (m) => { m.add(gloss(q), new THREE.TorusGeometry(0.11, 0.008, 10, 36).scale(0.88, 1.15, 1), place(0, 0.38, 0)), m.add(M.inox, new THREE.CylinderGeometry(0.005, 0.005, 0.22, 10), place(0, 0.15, 0)), m.add(M.than, new THREE.CylinderGeometry(0.013, 0.014, 0.16, 12), place(0, -0.03, 0)); for (let i = -4; i < 5; i++) m.rod(M.trang, [i * 0.02, 0.38 - Math.sqrt(1 - (i / 5) ** 2) * 0.12, 0], [i * 0.02, 0.38 + Math.sqrt(1 - (i / 5) ** 2) * 0.12, 0], 0.0012, 4), m.rod(M.trang, [-Math.sqrt(1 - (i / 5) ** 2) * 0.095, 0.38 + i * 0.025, 0], [Math.sqrt(1 - (i / 5) ** 2) * 0.095, 0.38 + i * 0.025, 0], 0.0012, 4); };
  const shuttle = (m) => { m.ball(M.trang, 0, 0, 0, 0.026); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; m.add(M.trang, new THREE.BoxGeometry(0.018, 0.075, 0.002), place(Math.sin(a) * 0.028, 0.05, Math.cos(a) * 0.028, 0.3 * Math.cos(a), a, -0.3 * Math.sin(a))); } };
  const feather = (m) => { m.add(M.than, new THREE.CylinderGeometry(0.026, 0.026, 0.014, 20), place(0, 0, 0)), m.add(M.do, new THREE.CylinderGeometry(0.02, 0.024, 0.01, 20), place(0, 0.012, 0)); for (let i = 0; i < 4; i++) { const a = i * 1.57; m.add(cloth(i % 2 ? "#ff8ab0" : "#ffffff"), new THREE.BoxGeometry(0.03, 0.12, 0.003), place(Math.sin(a) * 0.02, 0.08, Math.cos(a) * 0.02, 0.22 * Math.cos(a), a, -0.22 * Math.sin(a))); } };
  const sole = (m) => (m.add(matte("#f3f1ea"), new THREE.SphereGeometry(0.07, 20, 14).scale(0.85, 0.62, 1.9), place(0, 0, -0.06)), m.add(matte("#d8453f"), new THREE.SphereGeometry(0.07, 20, 8).scale(0.88, 0.28, 1.94), place(0, -0.03, -0.06)));
  const shoe = (m) => (m.add(cloth("#3f5f8f"), new THREE.CapsuleGeometry(0.062, 0.34, 6, 16), place(0, 0.24, 0)), sole(m));
  // Vợt với banh để sẵn trên hai cái bàn, có người chơi thì cầm lên
  const sets = [[8.4, 0.784, 71.2, 0], [-29.2, 0.768, -74.2, PI / 2]].map(([x, y, z, turn]) => { const g = group((m) => { for (const [a, b, q] of [[-0.9, 0.3, "#c9303a"], [0.95, -0.35, "#25272a"]]) m.add(gloss(q), new THREE.CylinderGeometry(0.08, 0.08, 0.012, 28), place(a, 0.006, b)), m.box(M.goSang, a + 0.11, 0, b, 0.1, 0.016, 0.028); m.ball(gloss("#ff8a2e"), 0.4, 0.02, 0.2, 0.02); }, x, y, z, 24); return (g.rotation.y = turn), g; });
  const lay = (on) => sets.forEach((g) => ((g.userData.gone = !on), (g.visible = on)));
  const spare = {}, tool = (key, build) => (spare[key] ??= group(build, 0, -9, 0, 0));
  const ring = group((m) => m.add(gloss("#ffb400"), new THREE.TorusGeometry(0.12, 0.007, 8, 40), new THREE.Matrix4()), 0, -9, 0, 0);
  // half: từ giữa sân tới chỗ đánh. w: nửa bề ngang. top: mặt bàn, bóng nảy một cái. peak: bóng vồng cao mấy. reach: với được bao xa
  function rally(name, o) {
    return {
      name, button: o.button ?? "Đánh",
      how: [[[["KeyA", "A"], ["KeyD", "D"]], "qua trái, qua phải, hoặc đưa chuột", "Kéo ngón tay qua lại"], HOLD(o.verb)],
      start(s) {
        const c = o.court(s), flip = (s.me.x - c.x) * c.d[0] + (s.me.z - c.z) * c.d[1] > 0 ? -1 : 1, d = [c.d[0] * flip, c.d[1] * flip];
        Object.assign(s, { c, d, r: [-d[1], d[0]], a: 0, b: 0, x: 0, vx: 0, fx: 0, n: 0, serve: "me", shot: null, hit: 9, fhit: 9, wait: 0 });
        s.P = (a, l, y) => [c.x + d[0] * a + s.r[0] * l, y, c.z + d[1] * a + s.r[1] * l];
        s.ball = tool(o.ball, { bong: (m) => m.ball(gloss("#ff8a2e"), 0, 0, 0, 0.022), cau: shuttle, quacau: feather }[o.ball]);
        s.mine = tool(o.hand + 1, { vot: paddle("#c9303a"), votcau: racket("#d8453f"), chan: shoe }[o.hand]);
        const [x, , z] = s.P(o.half + o.back, 0, 0);
        s.foe = foe(o.foe, x, z, Math.atan2(-d[0], -d[1]));
        if (o.hand !== "chan") {
          const t = tool(o.hand + 2, { vot: paddle("#25272a"), votcau: racket("#2f78c4") }[o.hand]);
          t.position.set(...(s.foe.grip ?? [0, -0.225, 0.02])), t.rotation.set(1.4, 0, 0), s.foe.fore[1].add(t);
        }
        s.foe.after = (p) => { const k = swing(s.fhit / 0.35); o.hand === "chan" ? (p.thighs[1].rotation.x = -k * 1.1) : ((p.arms[1].rotation.x = -0.75 - k * 1.3), (p.fore[1].rotation.x = -0.9 + k * 0.5)); };
        lay(false), this.hud(s);
      },
      hud(s) { score(s.n > 2 ? `Bạn ${s.a}, đối thủ ${s.b}, qua lại ${s.n} lần` : `Bạn ${s.a}, đối thủ ${s.b}. Ai tới ${o.win} trước thì thắng`); },
      fire(s, by, to, T) { const p = s.at; s.shot = { by, t: 0, T, from: { a: p[0], l: p[1], y: p[2] }, to: { a: by === "me" ? o.half : -o.half, l: to, y: o.y } }; },
      press(s) {
        if (s.hit < 0.28) return;
        s.hit = 0;
        const q = s.shot;
        if (!q && s.serve === "me" && s.wait <= 0) return play(o.sound), this.fire(s, "me", clamp(s.vx * 0.3 + rand(-0.2, 0.2), -o.w, o.w), o.slow);
        if (!q || q.by === "me") return play("whoosh");
        const e = (q.t / q.T - 1) * q.T, off = Math.abs(s.x - q.to.l);
        if (e < -0.3 || e > 0.16 || off > o.reach) return play("whoosh"), tell(off > o.reach ? "Với không tới." : e < 0 ? "Sớm quá." : "Trễ mất rồi.");
        s.n++, play(o.sound);
        const neat = 1 - Math.min(1, Math.abs(e) / 0.2);
        if (neat > 0.75) tell("Chuẩn!", true), spray(...s.P(s.at[0], s.at[1], s.at[2]), "sao");
        s.neat = neat, this.fire(s, "me", clamp(q.to.l * 0.25 + s.vx * 0.32 + (s.x - q.to.l) * 1.2, -o.w, o.w), mix(o.slow, o.fast, neat)), this.hud(s);
      },
      point(s, mine) {
        mine ? s.a++ : s.b++, (s.shot = null), (s.wait = 1), (s.serve = mine ? "me" : "foe"), (s.n = 0), play(mine ? "tingshort" : "badum"), this.hud(s);
        tell(mine ? ["Ăn điểm!", "Đẹp!", "Đối thủ đứng nhìn theo."][s.a % 3] : ["Mất điểm.", "Trái này coi như khởi động."][s.b % 2], mine);
        if (s.a === o.win || s.b === o.win) finish(s.a === o.win ? `Thắng ${s.a} trên ${s.b}!` : `Thua ${s.a} trên ${s.b}. Đổi vợt chắc ăn hơn.`, s.a * 10 - s.b * 3);
      },
      step(s, dt, I) {
        const old = s.x;
        s.x = clamp(s.x + I.x * o.w * 1.5, -o.w - 0.25, o.w + 0.25), dt && (s.vx = mix(s.vx, (s.x - old) / dt, 0.3));
        s.hit += dt, s.fhit += dt, s.wait -= dt;
        const q = s.shot;
        if (q) {
          const k = (q.t += dt) / q.T, { from: f, to: g } = q;
          let y;
          if (k > 1) { const u = (k - 1) * q.T; y = g.y + o.fall * u - 4.9 * u * u; }
          else if (o.top) { const cut = 0.62, up = k < cut ? k / cut : (k - cut) / (1 - cut); y = k < cut ? mix(f.y, o.top, up) + 4 * o.peak * up * (1 - up) : mix(o.top, g.y, up) + 4 * 0.1 * up * (1 - up); if (k >= cut && !q.bounced) (q.bounced = true), play("clack"); }
          else y = mix(f.y, g.y, k) + 4 * o.peak * k * (1 - k);
          s.at = [mix(f.a, g.a, k), mix(f.l, g.l, k), y];
          if (q.by === "me") {
            s.fx += clamp(g.l - s.fx, -o.run * dt, o.run * dt);
            if (k >= 1 && !q.tried && !s.over) {
              q.tried = true;
              const miss = 0.05 + (s.neat ?? 0) * 0.13 + s.n * 0.03 + Math.abs(g.l) / o.w * 0.06;
              if (Math.abs(s.fx - g.l) < o.reach && Math.random() > miss) s.fhit = 0, play(o.sound), this.fire(s, "foe", rand(-o.w, o.w) * 0.85, Math.max(o.fast, o.slow - s.n * 0.03));
            }
          }
          const ground = o.top && Math.abs(s.at[0]) < o.half - 0.15 ? o.top : 0.03;
          if (s.shot === q && k > 1 && (y < ground || k > 1.9) && !s.over) this.point(s, q.by === "me");
        } else {
          const mine = s.serve === "me";
          s.at = mine ? [-o.half + 0.12, s.x + o.hold[0], o.hold[1] + Math.abs(Math.sin(s.t * 3)) * 0.05] : [o.half, s.fx, o.y];
          if (!mine && s.wait <= 0 && !s.over) s.fhit = 0, play(o.sound), this.fire(s, "foe", rand(-0.6, 0.6) * o.w, o.slow);
          if (!q) s.fx = mix(s.fx, 0, dt * 2);
        }
        s.ball.position.set(...s.P(...s.at));
        if (s.shot) { const g = s.shot; o.ball === "bong" ? (s.ball.rotation.x += dt * 20) : s.ball.rotation.set(0, Math.atan2(s.d[0], s.d[1]), 0), o.ball === "cau" && (s.ball.rotation.x = (g.by === "me" ? 1 : -1) * (PI / 2 - (g.t / g.T - 0.5) * 1.6) + PI); }
        else s.ball.rotation.set(0, 0, 0);
        const [fx, , fz] = s.P(o.half + o.back, s.fx - 0.3, 0);
        s.foe.walking = Math.hypot(fx - s.foe.g.position.x, fz - s.foe.g.position.z) > dt * 0.4, s.foe.g.position.set(fx, 0, fz);
        // Vòng vàng thu nhỏ: khít vô vợt là lúc đánh
        const due = s.shot?.by === "foe" && s.shot.t < s.shot.T * 1.15 && !s.over, left = due ? clamp(1 - s.shot.t / s.shot.T) : 0;
        ring.visible = due, due && (ring.position.set(...s.P(-o.half, s.shot.to.l, o.y)), ring.scale.setScalar(0.75 + left * 2.6), (ring.rotation.y = Math.atan2(s.d[0], s.d[1])));
        // Vợt theo tay, đánh thì vụt tới trước
        const k = swing(s.hit / 0.26), yaw = Math.atan2(-s.d[0], -s.d[1]);
        s.mine.visible = true, s.mine.position.set(...s.P(-o.half - 0.12 + k * 0.3, s.x + o.grip[0], o.grip[1] + k * o.lift)), (s.mine.rotation.order = "YXZ"), s.mine.rotation.set(o.hand === "chan" ? k * 1.15 : 0.35 - k * 1.25, yaw + k * 0.3, o.hand === "chan" ? 0 : -0.25 + k * 0.5);
        const e = s.P(-o.half - o.eye[0], s.x * 0.55, o.eye[1]), t = s.P(0, s.x * 0.3 + s.at[1] * 0.12, o.eye[2] + Math.max(0, s.at[2] - 1.6) * 0.35);
        return { eye: e, at: t };
      },
      end(s) { lay(true), (ring.visible = false), (s.ball.position.y = s.mine.position.y = -9), (s.foe.after = null), (s.foe.walking = false); },
    };
  }
  const nearest = (s, ...list) => list.reduce((a, b) => (Math.hypot(a.x - s.me.x, a.z - s.me.z) < Math.hypot(b.x - s.me.x, b.z - s.me.z) ? a : b));
  MINI_GAMES.bongban = rally("Bóng bàn", { court: (s) => nearest(s, { x: 8.4, z: 71.2, d: [1, 0] }, { x: -29.2, z: -74.2, d: [0, 1] }), foe: "hocsinh", hand: "vot", ball: "bong", verb: "đánh khi vòng vàng khít vợt", win: 5, half: 1.42, back: 0.45, w: 0.58, y: 0.98, top: 0.8, peak: 0.16, reach: 0.27, slow: 1.3, fast: 0.95, run: 1.1, fall: 0.3, grip: [0, 0.88], lift: 0.06, hold: [0, 1.02], eye: [0.75, 1.62, 0.78], sound: "clack" });
  MINI_GAMES.caulong = rally("Cầu lông", { court: () => ({ x: 17.6, z: 27.6, d: [1, 0] }), foe: "dihoc", hand: "votcau", ball: "cau", verb: "đánh khi vòng vàng khít vợt", win: 3, half: 2.9, back: 0.35, w: 1.5, y: 1.85, peak: 1.5, reach: 0.5, slow: 1.75, fast: 1.3, run: 2.3, fall: -2.4, grip: [0.02, 1.42], lift: 0.12, hold: [0.02, 1.7], eye: [1.15, 1.62, 1.72], sound: "whoosh" });
  MINI_GAMES.dacau = rally("Đá cầu", { court: () => ({ x: -14, z: -69.5, d: [1, 0] }), foe: "cauthu", hand: "chan", ball: "quacau", verb: "đá khi vòng vàng khít bàn chân", button: "Đá", win: 3, half: 2.1, back: 0.4, w: 1.2, y: 0.62, peak: 1.75, reach: 0.42, slow: 1.7, fast: 1.35, run: 2, fall: -2, grip: [0.02, 0.14], lift: 0.42, hold: [0.02, 0.75], eye: [1.5, 1.55, 0.72], sound: "clack" });

  // ---------- Nhảy lò cò ----------

  const CO = [0.1, 25.1], O = 0.405, rowZ = (r) => CO[1] - (r + 0.65) * O, pebble = group((m) => m.add(matte("#b0563a"), new THREE.CylinderGeometry(0.06, 0.065, 0.022, 9), place(0, 0, 0)), CO[0] + 0.5, 0.016, 24.9, 20), mark = group((m) => m.add(gloss("#ffb400"), new THREE.RingGeometry(0.085, 0.12, 36), place(0, 0, 0, -PI / 2)), 0, -9, 0, 0);
  MINI_GAMES.loco = {
    name: "Nhảy lò cò", button: "Giữ để nhảy",
    how: [HOLD("giữ để nhảy xa, thả khi vòng vàng nằm gọn trong ô"), [[], "ô nào có mảnh ngói thì nhảy qua luôn"]],
    start(s) { Object.assign(s, { round: 1, lives: 3, got: 0 }), this.begin(s); },
    begin(s) { Object.assign(s, { row: -1, z: rowZ(-1), hop: null, stone: 0 }), (s.skip = s.round % 5), this.hud(s); },
    hud(s) { score(`Vòng ${s.round}, còn ${s.lives} lượt`); },
    press(s) { if (!s.hop && !s.lost) s.load = true; },
    release(s) {
      if (!s.load || s.hop) return;
      s.load = false, mark.position.setY(-9), (s.hop = { t: 0, from: s.z, to: s.aim, far: s.z - s.aim }), play("jump");
    },
    step(s, dt, I) {
      const speed = 0.62 + s.round * 0.11;
      s.stone = Math.min(1, s.stone + dt * 1.8);
      pebble.position.set(CO[0] + mix(0.3, 0, s.stone) + ([2, 4].includes(s.skip) ? 0.2 : 0), 0.016 + swing(s.stone) * 0.5, mix(s.z - 0.2, rowZ(s.skip), s.stone)), (pebble.rotation.y = s.stone * 9);
      if (s.load) (s.aim = s.z - Math.min(1.3, 0.16 + I.held * speed)), mark.position.set(CO[0], 0.024, s.aim), (mark.visible = true);
      if (s.hop) {
        const h = s.hop, k = Math.min(1, (h.t += dt / (0.34 + h.far * 0.12)));
        (s.z = mix(h.from, h.to, k)), (s.air = swing(k) * (0.16 + h.far * 0.16));
        if (k === 1 && !s.over) {
          (s.hop = null), (s.dip = 0);
          const row = Math.round((CO[1] - s.z) / O - 0.65), off = Math.abs(s.z - rowZ(row));
          play("step"), spray(CO[0], 0.05, s.z, "bui");
          const sky = row >= 6, bad = !sky && (off > 0.155 ? "Đạp vạch!" : row === s.skip ? "Đạp trúng mảnh ngói!" : row <= s.row ? "Nhảy tại chỗ à?" : "");
          if (bad) { s.lives--, play("wrong"), tell(bad); if (!s.lives) return finish(s.got ? `Qua được ${s.got} vòng.` : "Rớt ngay vòng đầu. Phấn trơn thật.", s.got), s.view; s.lost = 0.9; }
          else if (sky) { s.got++, play("votay"), tell("Tới TRỜI!", true); if (s.round === 5) return finish("Đủ năm vòng! Con hẻm này có vô địch rồi.", 5), s.view; s.round++, (s.lost = 1); }
          else (s.row = row), tell(["Vô ô!", "Êm!", "Chuẩn!"][row % 3], true);
        }
      }
      if (s.lost && (s.lost -= dt) <= 0) (s.lost = 0), this.begin(s);
      s.dip = Math.min(1, (s.dip ?? 1) + dt * 3.2);
      const crouch = s.load ? clamp(I.held * 1.6) * 0.16 : 0, y = 1.5 + (s.hop ? s.air : 0) - swing(s.dip) * 0.14 - crouch, lean = s.hop ? Math.sin(s.hop.t * PI) * 0.03 : Math.sin(s.t * 2.2) * 0.008;
      return { eye: [CO[0], y, s.z + 0.12], at: [CO[0], 0.1, s.z - 1.15], roll: lean };
    },
    end(s) { mark.position.setY(-9), pebble.position.set(CO[0] + 0.5, 0.016, 24.9), (s.exit = [CO[0], Math.max(22.4, s.z), 0]); },
  };

  // ---------- Trượt ván: chạy qua chạy lại giữa hai con dốc ----------

  const LANE = -84.5, deck = group((m) => { m.add(gloss("#e0762f"), new THREE.BoxGeometry(0.62, 0.02, 0.21), place(0, 0.08, 0)); for (const q of [-1, 1]) m.add(gloss("#e0762f"), new THREE.CylinderGeometry(0.105, 0.105, 0.02, 24, 1, false, q > 0 ? 0 : PI, PI), place(q * 0.31, 0.08, 0)), m.box(M.than, q * 0.02, 0.0905, 0, 0.6, 0.002, 0.19); for (const a of [-0.24, 0.24]) { m.box(M.inox, a, 0.05, 0, 0.05, 0.02, 0.14); for (const b of [-0.085, 0.085]) m.add(M.trang, new THREE.CylinderGeometry(0.028, 0.028, 0.03, 16).rotateX(PI / 2), place(a, 0.028, b)); } }, 13.4, 0.42, -79.02);
  // Đôi giày đứng trên ván, chỉ hiện lúc đang chơi
  const feet = [-0.19, 0.17].map((x) => { const g = group(sole, x, 0.145, 0.03, 0); return deck.add(g), (g.visible = false), g; });
  // Ống quần: một đầu dính giày, đầu kia chạy về phía mình, khuất dưới mép màn hình
  const legs = feet.map(() => { const g = group((m) => m.add(cloth("#3f5f8f"), new THREE.CylinderGeometry(0.095, 0.062, 1, 20, 1, true), place(0, 0.5, 0)), 0, -9, 0, 0); return (g.visible = false), g; }), ankle = new THREE.Vector3(), hip = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const DOC = { 1: { x: 17, long: 2.4, h: 1.3 }, [-1]: { x: 11, long: 2, h: 1 } }, curve = (x) => { const side = x > 14 ? 1 : -1, q = DOC[side], u = (x - q.x) * side; if (u <= 0) return [0, 0]; const a = Math.asin(Math.min(1, (u / q.long) * Math.sin(1.1))), c = 1 - Math.cos(1.1); return [(q.h * (1 - Math.cos(a))) / c, side * Math.atan((q.h * Math.sin(1.1) * Math.tan(a)) / (c * q.long))]; };
  MINI_GAMES.truotvan = {
    name: "Trượt ván", button: "Đẩy, xoay",
    how: [[[["Space", "␣"]], "dưới đất thì bấm để đẩy chân", "Dưới đất: bấm để đẩy chân"], [[["Space", "␣"]], "trên không thì giữ để xoay, thả khi ván nằm ngang", "Trên không: giữ để xoay"]],
    start(s) { Object.assign(s, { x: 12, v: 1.6, air: null, turn: 0, base: 0, pts: 0, left: 45, falls: 0, push: 9, lean: 0, look: 0 }), [...feet, ...legs].forEach((g) => (g.visible = true)), this.hud(s); },
    hud(s) { score(`${s.pts} điểm, còn ${Math.ceil(Math.max(0, s.left))} giây`); },
    press(s) { if (!s.air && !s.down && s.push > 0.42 && curve(s.x)[0] < 0.12) (s.push = 0), (s.v = clamp(s.v + Math.sign(s.v || 1) * 1.05, -6.6, 6.6)), play("step"), spray(s.x, 0.05, LANE + 0.2, "bui"); },
    step(s, dt, I) {
      s.push += dt;
      if (!s.over) { const was = Math.ceil(s.left); (s.left -= dt), Math.ceil(s.left) !== was && this.hud(s); }
      if (s.left <= 0 && !s.air && !s.over) finish(s.pts ? `Được ${s.pts} điểm, té ${s.falls} lần.` : "Chưa bay được lần nào. Ván vẫn còn nguyên, mừng.", s.pts);
      let y, slope;
      if (s.down) { // té: lăn một vòng rồi leo lên lại
        if ((s.down -= dt) <= 0) (s.down = 0), (s.turn = s.base = 0), (s.v = -Math.sign(s.x - 14) * 1.4);
        [y, slope] = curve(s.x), (s.x = mix(s.x, 14 + Math.sign(s.x - 14) * 2.4, dt * 2));
      } else if (s.air) {
        const a = s.air;
        (a.vy -= 9.8 * dt), (a.y += a.vy * dt), (a.top = Math.max(a.top, a.y)), (y = a.h + a.y), (slope = a.side * 1.05 * (1 - clamp(a.y) * 0.5));
        if (I.down) (s.turn += dt * 7.4), (a.spun = true);
        if (a.y <= 0 && a.vy < 0) {
          const half = Math.round(s.turn / PI), off = Math.abs(s.turn - half * PI);
          s.air = null;
          if (off > 0.62) (s.down = 1.5), (s.fell = 1.5), s.falls++, play("bonk"), play("boing"), tell("Ván đi đường ván, mình đi đường mình."), spray(s.x, y + 0.1, LANE, "sao");
          else { const n = half * 180, pts = Math.round(a.top * 100) + half * 120 * Math.max(1, half); (s.pts += s.over ? 0 : pts), (s.v = -a.side * a.v * 0.94), play("clack"), pts > 15 && tell(n ? `Xoay ${n} độ, ${pts} điểm!` : `Bay ${Math.round(a.top * 100)} phân, ${pts} điểm`, true); s.base = half % 2 ? 1 - s.base : s.base, (s.turn = 0), this.hud(s); }
        }
      } else {
        [y, slope] = curve(s.x);
        s.v += (-9.8 * Math.sin(slope) * 0.8 - s.v * 0.05) * dt, (s.x += s.v * Math.cos(slope) * dt);
        const side = s.x > 14 ? 1 : -1, q = DOC[side];
        if ((s.x - q.x) * side > q.long - 0.02 && s.v * side > 0) {
          s.x = q.x + side * (q.long - 0.03);
          if (Math.abs(s.v) > 0.8) (s.air = { y: 0, top: 0, h: q.h, side, v: Math.abs(s.v), vy: Math.abs(s.v) * 0.93 }), play("whoosh"), (I.held = 0);
          else s.v *= -0.5;
        }
      }
      const spin = s.turn + s.base * PI, fell = s.down ? swing(1 - s.down / 1.5) : 0;
      deck.position.set(s.x, y, LANE), (deck.rotation.order = "YZX"), deck.rotation.set(0, 0, slope), s.air && deck.rotateY(spin);
      if (s.down) deck.position.set(s.x + fell * 0.9, y + 0.05, LANE + 0.5), (deck.rotation.y = 2 + fell * 3);
      feet.forEach((g, i) => ((g.position.y = 0.145 + (s.down ? 9 : 0)), i || ((g.position.z = 0.03 + swing(s.push / 0.4) * 0.22), (g.position.x = -0.19 - swing(s.push / 0.4) * 0.25 * Math.sign(s.v || 1)))));
      // Đứng ngang trên ván, mặt nhìn vô bức tường vẽ, đầu xoay theo hướng chạy
      s.look = mix(s.look, s.down ? 0 : clamp(s.v * 0.16, -0.75, 0.75), 1 - Math.exp(-dt * 3.2)), (s.lean = mix(s.lean, slope, 1 - Math.exp(-dt * 7)));
      const tall = 1.25 - swing(s.push / 0.4) * 0.12 - fell * 0.95, ex = s.x - Math.sin(s.lean) * tall * 0.55, ey = y + Math.cos(s.lean * 0.55) * tall + 0.06, turn = (s.air ? s.turn : 0) + s.look;
      deck.updateWorldMatrix(true, true);
      legs.forEach((g, i) => {
        const w = i ? 0.1 : -0.1;
        hip.set(ex - Math.sin(turn) * 0.62 + Math.cos(turn) * w, ey - 0.62, LANE + 0.05 + Math.cos(turn) * 0.62 + Math.sin(turn) * w).sub(feet[i].getWorldPosition(ankle));
        g.position.copy(ankle), (g.scale.y = hip.length()), g.quaternion.setFromUnitVectors(UP, hip.normalize());
      });
      return { eye: [ex - Math.sin(turn) * 0.75, ey, LANE + 0.05 + Math.cos(turn) * 0.75], at: [ex + Math.sin(turn) * 3, ey - 1.75 + fell * 1.5, LANE - Math.cos(turn) * 3], roll: -s.lean * 0.4 + fell * 0.5, zoom: 1.08 };
    },
    end(s) { [...feet, ...legs].forEach((g) => (g.visible = false)), deck.rotation.set(0, 0, 0), deck.position.set(13.4, 0.42, -79.02), (s.exit = [clamp(s.x, 11.4, 16.6), LANE, 0]); },
  };

  // ---------- Gắp thú ----------

  const TUI = [23.7, 39.2], FUR = ["#d8453f", "#2f78c4", "#eab63a", "#48a35b", "#8d5bb0", "#e07b2c", "#f6a8c0", "#8a5a34", "#4fd0e8"], toys = Array.from({ length: 14 }, (_, i) => {
    const g = group((m) => { const q = cloth(FUR[(i * 5) % 9]), light = cloth("#fff3dc"), rabbit = i % 3 === 1; m.ball(q, 0, 0.065, 0, 0.068, 0.95), m.ball(light, 0, 0.06, 0.036, 0.042), m.ball(q, 0, 0.165, 0.01, 0.056); for (const s of [-1, 1]) rabbit ? m.add(q, new THREE.CapsuleGeometry(0.014, 0.055, 5, 12), place(s * 0.026, 0.24, 0, 0, 0, -s * 0.16)) : m.ball(q, s * 0.042, 0.208, 0.005, 0.021), m.ball(q, s * 0.06, 0.085, 0.03, 0.024), m.ball(q, s * 0.036, 0.016, 0.048, 0.026), m.ball(M.than, s * 0.02, 0.172, 0.062, 0.0075); m.ball(light, 0, 0.15, 0.056, 0.022), m.ball(M.than, 0, 0.156, 0.077, 0.0075); }, TUI[0] - 0.3 + (i % 5) * 0.15, 0.82, TUI[1] - 0.24 + Math.floor(i / 5) * 0.2, 16);
    g.rotation.y = Math.sin(i * 7) * 0.5, (g.userData.home = g.position.clone());
    return g;
  });
  const chest = () => World.street.town.out;
  MINI_GAMES.gapthu = {
    name: "Gắp thú", button: "Hạ kẹp", fee: () => Toys.fee(5000, "Gắp thú"),
    how: [[[["KeyA", "A"], ["KeyD", "D"], ["KeyW", "W"], ["KeyS", "S"]], "đưa kẹp, hoặc dùng chuột", "Kéo ngón tay để đưa kẹp"], HOLD("hạ kẹp xuống")],
    start(s) {
      chest().clawHeld = true;
      if (toys.filter((g) => !g.userData.gone).length < 7) for (const g of toys) (g.userData.gone = false), (g.visible = true), g.position.copy(g.userData.home);
      Object.assign(s, { x: 0.3, z: 0.22, phase: "ngam", left: 15, down: 0, k: 0, sway: 0, vx: 0 }), score("Còn 15 giây để ngắm");
    },
    press(s) { if (s.phase === "ngam" && s.t > 0.5) (s.phase = "ha"), (s.k = 0), play("squeak"), score("Kẹp đang xuống"); },
    step(s, dt, I) {
      const c = chest().moving.claw, [gx, gz] = TUI;
      if (s.phase === "ngam") {
        const ox = s.x;
        s.x = clamp(s.x + I.x * 0.45, -0.33, 0.33), s.z = clamp(s.z + I.y * 0.45, -0.28, 0.26);
        s.vx = dt ? (s.x - ox) / dt : 0;
        const was = Math.ceil(s.left);
        s.left -= dt;
        if (Math.ceil(s.left) !== was && s.left > 0) score(`Còn ${Math.ceil(s.left)} giây để ngắm`);
        if (s.left <= 0) this.press(s);
      } else if (s.phase === "ha") {
        s.k += dt / 1.1, (s.down = ease(s.k) * 0.36), (s.vx = 0);
        if (s.k >= 1) {
          const near = toys.filter((g) => !g.userData.gone).map((g) => [Math.hypot(g.position.x - gx - s.x, g.position.z - gz - s.z), g]).sort((a, b) => a[0] - b[0])[0];
          s.toy = near && near[0] < 0.085 ? near[1] : null, (s.luck = s.toy ? 0.95 - near[0] * 6.5 : 0), (s.phase = "kep"), (s.k = 0), play("clack");
        }
      } else if (s.phase === "kep") { if ((s.k += dt / 0.45) >= 1) (s.phase = "keo"), (s.k = 0), (s.slip = s.toy && Math.random() > s.luck ? rand(0.35, 0.9) : 9), play("squeak"); }
      else if (s.phase === "keo") {
        s.k += dt / 1.2, (s.down = 0.36 * (1 - ease(s.k)));
        if (s.k >= 1) (s.phase = "ve"), (s.k = 0), (s.x0 = s.x), (s.z0 = s.z);
      } else if (s.phase === "ve") {
        s.k += dt / 1.1, (s.x = mix(s.x0, 0.3, ease(s.k))), (s.z = mix(s.z0, 0.24, ease(s.k))), (s.vx = (0.3 - s.x0) * swing(s.k));
        if (s.k >= 1) (s.phase = "tha"), (s.k = 0), play("click");
      } else if (s.phase === "tha" && (s.k += dt) > 0.7 && !s.over) {
        if (s.toy) s.toy.userData.gone = true, (s.toy.visible = false), Fun.count("gau"), spray(gx + 0.3, 0.95, gz + 0.5, "sao"), finish("Trúng rồi! Ôm về một bé bông.", 1); else finish(s.dropped ? "Lên được nửa đường thì con thú đổi ý." : "Hụt. Cái kẹp giơ lên như đang xin lỗi.", 0);
      }
      // Kẹp đong đưa trễ hơn cái ròng rọc
      s.sway = mix(s.sway, clamp(-s.vx * 0.5, -0.35, 0.35), dt * 6);
      const y = 1.7 - s.down;
      c.position.set(gx + s.x, y, gz + s.z), (c.rotation.z = s.sway + Math.sin(s.t * 5) * 0.02), c.scale.set(...(["ngam", "ha", "tha"].includes(s.phase) ? [1.35, 1, 1.35] : [0.85, 1.06, 0.85]));
      const g = s.toy;
      if (g && ["keo", "ve"].includes(s.phase)) {
        const gone = (s.phase === "keo" ? s.k : 1 + s.k) ;
        if (gone > s.slip && !s.dropped) (s.dropped = { g, v: 0 }), (s.toy = null), play("slip"), tell("Tuột mất!");
        else g.position.set(gx + s.x, y - 0.5, gz + s.z), (g.rotation.z = s.sway * 1.5);
      }
      if (g && s.phase === "tha") g.position.set(gx + 0.3, Math.max(0.62, 1.2 - 4.9 * s.k * s.k), gz + 0.24), (g.rotation.x = s.k * 4);
      if (s.dropped) { const q = s.dropped; q.v += 9.8 * dt, (q.g.position.y = Math.max(0.82, q.g.position.y - q.v * dt)), q.g.position.y === 0.82 && ((q.v *= -0.35), (q.g.rotation.z *= 0.8)); }
      return { eye: [gx + s.x * 0.35, 1.5, gz + 1.02], at: [gx + s.x * 0.3, 1.14 + (s.phase === "tha" ? -0.08 : 0), gz - 0.05], zoom: 0.95 };
    },
    end(s) { chest().clawHeld = false, chest().moving.claw.scale.set(1, 1, 1), (chest().moving.claw.rotation.z = 0); if (s.dropped) s.dropped.g.position.y = 0.82, (s.dropped.g.rotation.z = 0); if (s.toy && !s.toy.userData.gone) s.toy.position.copy(s.toy.userData.home), s.toy.rotation.set(0, 0, 0); },
  };

  // ---------- Gà nhún: giữ thăng bằng ----------

  const GA = [16.6, 0.27, 16.4], hen = group((m) => {
    m.add(gloss("#f3f1ea"), new THREE.SphereGeometry(0.32, 26, 18).scale(1.3, 0.9, 0.85), place(0, 0.45, 0)), m.add(gloss("#f3f1ea"), new THREE.SphereGeometry(0.17, 22, 16).scale(1, 1.25, 1), place(0.4, 0.79, 0)), m.add(gloss("#eab63a"), new THREE.ConeGeometry(0.06, 0.16, 12), place(0.61, 0.78, 0, 0, 0, -PI / 2)), m.tube(M.sat, 0, 0, 0, 0.07, 0.1, 0.2);
    for (let i = 0; i < 3; i++) m.ball(gloss("#d8352b"), 0.33 + i * 0.08, 1.01 - Math.abs(i - 1) * 0.03, 0, 0.055), m.add(gloss(["#2f78c4", "#48a35b", "#d8352b"][i]), new THREE.SphereGeometry(0.1, 14, 10).scale(1.8, 0.7, 0.4), place(-0.46, 0.57 + i * 0.07, (i - 1) * 0.08, 0, 0, -0.7));
    for (const s of [-1, 1]) m.ball(M.than, 0.51, 0.85, s * 0.12, 0.028), m.add(gloss("#eab63a"), new THREE.SphereGeometry(0.2, 16, 12).scale(1.1, 0.7, 0.3), place(-0.05, 0.49, s * 0.27)), m.rod(M.inox, [0.28, 0.71, 0], [0.28, 0.71, s * 0.25], 0.016, 10), m.ball(M.do, 0.28, 0.71, s * 0.26, 0.026);
    m.box(gloss("#a8242c"), 0, 0.71, 0, 0.3, 0.05, 0.24);
  }, ...GA);
  MINI_GAMES.xethu = {
    name: "Gà nhún", button: "Giữ chặt", fee: () => Toys.fee(2000, "Cưỡi gà nhún"),
    how: [[[["KeyA", "A"], ["KeyD", "D"]], "nghiêng người ngược lại để khỏi té", "Kéo ngón tay để giữ thăng bằng"]],
    start(s) { Object.assign(s, { lean: 0, w: 0, left: 25, beat: 0 }), score("Ngồi vững 25 giây"); },
    step(s, dt, I) {
      const hard = 0.7 + s.t * 0.06, buck = Math.sin(s.t * (4.5 + s.t * 0.12)), push = Math.sin(s.t * 1.7) + Math.sin(s.t * 2.9 + 1) * 0.8;
      if (!s.over) {
        s.w += (s.lean * 1.5 + push * hard * 0.42 * ease(s.t / 3) - s.w * 1.3) * dt + I.x * 1.9, (s.lean += s.w * dt);
        const was = Math.ceil(s.left);
        if (Math.ceil((s.left -= dt)) !== was) score(`Còn ${Math.max(0, Math.ceil(s.left))} giây`);
        if ((s.beat += dt) > 0.42) (s.beat = 0), play(["phim0", "phim2", "phim4", "phim2", "phim5", "phim4", "phim2", "phim1"][(s.n = ((s.n ?? -1) + 1) % 8)]);
        const held = Math.round(25 - s.left);
        if (Math.abs(s.lean) > 0.85) (s.fell = 0), play("boing"), play("bonk"), finish(`Rớt xuống sau ${held} giây. Con gà vẫn chạy tiếp.`, held);
        else if (s.left <= 0) finish("Trụ đủ 25 giây! Con gà chịu thua.", 25);
        bar(clamp(0.5 + s.lean / 1.7), [0.2, 0.8]);
      } else s.w *= 0.9, (s.lean *= s.fell == null ? 0.95 : 1);
      hen.rotation.set(s.lean * 0.35, 0, buck * 0.14 * (s.over ? 0.3 : 1)), (hen.position.y = GA[1] + Math.abs(buck) * 0.05);
      const down = s.fell == null ? 0 : ease((s.fell += dt) / 0.45), bob = buck * 0.07;
      if (!down) seat(GA[0] - 0.02, GA[1] + 0.62 + Math.abs(buck) * 0.05, GA[2], -PI / 2, 0.15 + buck * 0.1, 0.25); else seat(0, -5, 0, 0);
      return { eye: [GA[0] - 0.22, mix(1.72 + bob, 0.5, down), GA[2] + s.lean * 0.25 + down * Math.sign(s.lean) * 0.8], at: [GA[0] + 2.2, mix(1.1 - bob * 2.5, 1, down), GA[2] + s.lean * 0.3], roll: -s.lean * 0.6 * (1 - down * 0.4) };
    },
    end() { hen.rotation.set(0, 0, 0), (hen.position.y = GA[1]); },
  };
})();
