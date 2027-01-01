// Cái đầu: sọ và mặt nặn liền một khối, mắt là con mắt tròn có mí khép mở, tóc xếp từng lọn.
// y = 0 là ngang tầm mắt, z dương là phía trước. Bộ số của từng gương mặt nằm trong LOOKS (faces.js).

const Head = (() => {
  if (!window.THREE) return null;
  const { PI, clamp, mix, fade, bell, V, tint, blend, join, carve, rod, egg, curve, reach, touch, slope, tray, wrap, less, flesh, skinMat } = Sculpt;
  const { abs, min, max, sin, cos, asin, sqrt, hypot, atan2 } = Math;
  const [SKULL, EYE, UPPER, LOWER, BROW] = [0, 1, 3, 5, 7]; // số thứ tự xương mặt, trái trước phải sau
  const PX = 0.31 / 256, PY = 0.34 / 256; // một chấm trên tranh mặt 256 x 256 rộng, cao bao nhiêu mét
  // Dáng mắt: nửa bề ngang, mí trên mở tới đâu, mí dưới tới đâu, tròng to cỡ nào
  const SHAPE = { tron: [1, 0.78, 0.56, 1.06], hanh: [1.1, 0.62, 0.42, 1], mi: [1.04, 0.48, 0.5, 0.98], cuoi: [1.06, 0.6, 0.2, 0.96], ti: [1.02, 0.42, 0.34, 0.9] };

  function field(look) {
    const { w = 1, h = 1, jaw = 0.24, cheek = 0, nose = ["nut", 1], eye = {}, mouth = {}, brow = {} } = look.face ?? {};
    const she = !!look.lash, square = max(0, 0.2 - jaw) * 5, gap = (eye.gap ?? 37) * PX / w, ey = (128 - (eye.y ?? 137)) * PY;
    const cran = egg(0, 0.034, -0.012, 0.125, 0.127, 0.137), face = egg(0, -0.044, 0.014, 0.107 - jaw * 0.05, 0.106, 0.1);
    const chin = egg(0, -0.121, 0.05, 0.05 - jaw * 0.055 + square * 0.012, 0.034, 0.04), jowl = egg(0.062 - jaw * 0.05 + square * 0.01, -0.078, 0.012, 0.042, 0.052, 0.058);
    const ball = egg(0.056, -0.048, 0.07, 0.035 + cheek * 0.009, 0.033 + cheek * 0.007, 0.032 + cheek * 0.006), ridge = egg(0, 0.032, 0.092, 0.08, 0.017, she ? 0.028 : 0.034), dent = egg(gap, ey + 0.001, 0.146, 0.034, 0.025, 0.03);
    const base = (x, y, z) => {
      const a = abs(x);
      let d = join(cran(x, y, z), face(x, y, z), 0.05);
      if (y < 0) d = join(join(d, chin(x, y, z), 0.045), jowl(a, y, z), 0.04);
      if (z > 0) d = carve(join(join(d, ball(a, y, z), 0.035), ridge(x, y, z), 0.03), dent(a, y, z), 0.026);
      return d;
    };
    const front = (f, x, y) => 0.26 - touch(f, x, y, 0.26, 0, 0, -1);
    // Mũi: sống mũi, chóp mũi, hai cánh mũi
    const [kind, k = 1] = nose, [tip, wing, bridge, long, hook] = { nut: [0.0165, 0.0095, 0.0075, 0, 0], nho: [0.0128, 0.0075, 0.0068, 0.002, 0], bet: [0.0172, 0.0135, 0.0082, 0, 0], dai: [0.0145, 0.0088, 0.0092, -0.005, 0.001], khoam: [0.0152, 0.0098, 0.0098, -0.006, 0.006] }[kind];
    const ty = -0.044 + long, zt = front(base, 0, ty) + 0.006 + (k - 1) * 0.012, zb = front(base, 0, 0.012);
    const spine = rod(0, 0.014, zb - 0.004, 0, ty + 0.004, zt - 0.002, bridge * 0.95, bridge * 1.1), knob = egg(0, ty, zt, tip * k, tip * k * 0.92, tip * k), hump = egg(0, -0.012, zb + 0.006, bridge * 1.1, 0.014, 0.004 + hook), side = egg((tip * 0.5 + wing * 0.62) * k, ty - 0.003, zt - 0.008, wing * k, wing * k * 0.86, wing * k * 1.15);
    // Môi: hai gờ mỏng, chỗ giữa hơi lõm
    const my = (128 - (mouth.y ?? 196)) * PY + 0.002, zm = front(base, 0, my), wide = (mouth.w ?? 17) * PX * 1.02, full = 1 + (mouth.full ?? 0) * 0.28;
    const lipA = egg(0, my + 0.0052, zm - 0.003, wide, 0.0052 * full, 0.0068), lipB = egg(0, my - 0.0062, zm - 0.004, wide * 0.8, 0.0062 * full, 0.0082);
    const whole = (x, y, z) => {
      let d = base(x, y, z);
      if (z > 0.05 && abs(x) < 0.05) {
        d = join(d, spine(x, y, z), 0.016), d = join(d, knob(x, y, z), 0.012), d = join(d, side(abs(x), y, z), 0.007);
        if (hook) d = join(d, hump(x, y, z), 0.012);
        if (y < -0.06) d = join(join(d, lipA(x, y, z), 0.007), lipB(x, y, z), 0.007);
      }
      return d;
    };
    const f = (x, y, z) => whole(x / w, y / h, z) * min(w, h, 1);
    return { f, w, h, she, gap: gap * w, ey: ey * h, ny: ty * h, my: my * h, at: (x, y) => 0.26 - touch(f, x, y, 0.26, 0, 0, -1) };
  }

  // bones: { head, skull }. map: tranh vẽ miệng, má hồng, nếp nhăn. packs: thợ phụ nặn sẵn rồi thì đưa vô, khỏi nặn lại.
  function make(look, skull, faceMat, packs) {
    const F = field(look), { f, w, h, she } = F, blank = !!look.blank, fc = look.face ?? {};
    // still: người ngồi yên trong xe, không cần tranh mặt, màu da với môi tô thẳng lên điểm
    const tone = new THREE.Color(), white = new THREE.Color("#ffffff"), skin = new THREE.Color(look.skin), warm = blend(look.skin, "#c2412f", blank ? 0 : 0.3);
    const shade = (c, k) => tone.copy(c).multiplyScalar(k);
    const node = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z), parent.add(g); return g; };
    const mid = V(0, -0.012 * h, -0.006);

    // ---------- Mắt ----------
    const eye = fc.eye ?? {}, brow = fc.brow ?? {}, kind = SHAPE[eye.shape ?? "tron"], big = (eye.s ?? 1) * (she ? 1.03 : 0.97), R = 0.0236 * big;
    const eyes = [], uppers = [], lowers = [], brows = [], hairTone = new THREE.Color(look.hair), browTone = new THREE.Color(brow.color ?? look.hair).lerp(skin, 0.1);
    const open = [asin(clamp(kind[1], 0, 0.97)), asin(clamp(kind[2], 0, 0.97))];
    let zEye = 0;
    for (const s of [-1, 1]) {
      const x = s * F.gap, y = F.ey, z = (zEye = F.at(x, y)) - R * 0.62;
      const socket = node(skull, x, y, z);
      socket.rotation.set(0, s * 0.13, s * (eye.tilt ?? 0) * 0.8);
      socket.scale.set(kind[0] * 1.06, 1, 0.94);
      eyes.push(node(socket)), uppers.push(node(socket)), lowers.push(node(socket));
      brows.push(node(skull, x + s * PX, y - (brow.y ?? -30) * PY * h * 0.94, 0));
    }
    const bones = [skull, ...eyes, ...uppers, ...lowers, ...brows];
    skull.updateMatrixWorld(true);
    const local = (b) => skull.matrixWorld.clone().invert().multiply(b.matrixWorld);
    const mold = () => {
    const out = tray(), mask = look.still ? out : tray();
    // ---------- Mặt ----------
    // Điểm dồn về phía trước cho mũi môi mịn, sau gáy thưa vì có tóc che
    const rows = less(58), cols = less(64), near = (k) => k * (0.42 + 0.58 * k * k);
    const rings = Array.from({ length: rows }, (_, r) => { const u = (r / (rows - 1)) * 2 - 1, e = (u < 0 ? -1 : 1) * near(abs(u)) * 1.5 - 0.12 * (1 - u * u); return [mid, V(0, 0, -1), V(1, 0, 0), V(0, Math.tan(clamp(e, -1.5, 1.5)), 0)]; });
    const first = mask.size, n = V(), last = [], lipTone = blend(look.skin, look.lash ? "#b8323a" : "#9c4a3c", 0.6);
    for (const [c, , , lift] of rings) for (let j = 0; j < cols; j++) {
      const u = (j / cols) * 2 - 1, q = near(abs(u)) * PI * Math.sign(u), len = hypot(1, lift.y), [dx, dy, dz] = [sin(q) / len, lift.y / len, cos(q) / len];
      const r = (last[j] = reach(f, c.x, c.y, c.z, dx, dy, dz, 0.3, last[j] ? last[j] * 0.9 : 0)), x = c.x + dx * r, y = c.y + dy * r, z = c.z + dz * r;
      slope(f, x, y, z, n, 0.0016);
      const open = clamp(f(x + n.x * 0.014, y + n.y * 0.014, z + n.z * 0.014) / 0.014, 0, 1), under = 1 - 0.3 * fade(-0.1, -0.15, y / h) * fade(0.09, 0.02, z), k = (0.7 + 0.3 * open) * under;
      const blush = z > 0.02 ? 0.34 * bell(hypot(x, y - F.ny), 0.017) : 0;
      tone.setRGB(k ** 0.55, k ** 0.9 * (1 - blush * 0.45), k * (1 - blush * 0.5)); // chỗ khuất ngả nâu ấm, đừng ngả xám
      if (look.still) tone.multiply(z > 0.06 && hypot(x / (0.022 * w), (y - F.my) / 0.0105) < 1 ? lipTone : skin);
      mask.put(x, y, z, n, tone, 0.27, z > -0.01 ? 0.5 + x / 0.31 : 0.5 + Math.sign(x || 1) * 0.47, 0.5 + y / (0.34 * h), 0);
    }
    mask.weave(first, rows, cols, true);

    // Tai: vành tai cong, lòng tai lõm, dái tai
    for (const s of [-1, 1]) {
      const ex = reach(f, 0, -0.014 * h, -0.006, s, 0, 0) - 0.002, p = (y, z, o) => V(s * (ex + o), (-0.016 + y) * h, -0.012 + z);
      out.strand([p(-0.024, 0.012, 0.001), p(-0.034, 0.003, 0.006), p(-0.022, -0.009, 0.011), p(0.004, -0.019, 0.016), p(0.026, -0.014, 0.016), p(0.031, 0.002, 0.011), p(0.02, 0.014, 0.003)], (k) => 0.0068 - 0.0015 * abs(2 * k - 1), () => 0.0058, () => V(s, 0, 0.35), (k, y) => tone.lerpColors(skin, warm, 0.35 + 0.35 * bell(k - 0.3, 0.3)).multiplyScalar(y < 0 ? 0.8 : 1), 0.26, SKULL, { rows: 18, sides: 8 });
      out.add(new THREE.SphereGeometry(1, 12, 9), (x, y, z) => tone.lerpColors(skin, warm, 0.6).multiplyScalar(0.62 + 0.3 * fade(0.0, 0.02, abs(z + 0.012))), People.at(s * (ex + 0.003), -0.016 * h, -0.014, { sx: 0.0075, sy: 0.026 * h, sz: 0.017, ry: -s * 0.3 }), 0.2, SKULL);
      if (fc.ears) out.add(People.orb(0.0072, 10), fc.ears, People.at(s * (ex + 0.0115), -0.054 * h, -0.006), 0.95, SKULL);
    }

    if (!blank) for (const [i, s] of [-1, 1].entries()) {
      // Con mắt: vẽ theo vòng tròn quanh trục nhìn. Lòng trắng, viền tròng, tròng, con ngươi
      const iris = 0.6 * kind[3], pupil = iris * 0.5, I = new THREE.Color(eye.iris ?? "#4a2d1b"), deep = tint(I, 0.32), glow = blend(I, "#e0a35a", 0.42), M = local(eyes[i]), A = [];
      const disk = (a0, a1, color, steps = 2) => { for (let k = 0; k < steps; k++) A.push([mix(a0, a1, k / steps), mix(a0, a1, (k + 1) / steps), color]); };
      disk(0, pupil, () => tone.set("#0b0705"), 1), disk(pupil, iris * 0.86, (a, q) => tone.lerpColors(deep, glow, clamp(fade(iris, pupil, a) * 0.25 + 0.75 * fade(0.5, -1, sin(q)) + 0.12 * sin(q * 17), 0, 1)), 3), disk(iris * 0.86, iris, () => tone.copy(deep), 1), disk(iris, 1.75, (a) => tone.set("#ebe4dc").multiplyScalar(1 - 0.3 * fade(0.8, 1.5, a)), 5);
      for (const [a0, a1, color] of A) {
        const start = out.size, N = V(), p = V(), nm = new THREE.Matrix3().getNormalMatrix(M);
        for (const a of [a0, a1]) for (let j = 0; j < 24; j++) {
          const q = (j / 24) * PI * 2, dent = a < iris * 0.9 ? 0.985 : 1;
          N.set(sin(a) * cos(q), sin(a) * sin(q), cos(a));
          p.copy(N).multiplyScalar(R * dent).applyMatrix4(M), N.applyMatrix3(nm).normalize();
          out.put(p.x, p.y, p.z, N, color(a, q), 1, 0, 0, EYE + i);
        }
        out.weave(start, 2, 24, true);
      }
      // Đốm sáng trong mắt: nằm yên khi mắt liếc, nên gắn vô sọ
      for (const [ax, ay, r] of [[-0.24, 0.3, 0.0044], [0.2, -0.22, 0.0021]]) { const p = V(sin(ax), sin(ay), cos(ax) * cos(ay)).multiplyScalar(R * 1.02).applyMatrix4(M); out.add(new THREE.SphereGeometry(1, 10, 8), "#ffffff", People.at(p.x, p.y, p.z, { sx: r * big, sy: r * big * 1.12, sz: 0.0008 }), 1, SKULL); }
      // Mí mắt: vỏ cầu bọc ngoài con mắt, xoay quanh trục ngang. up = 1 là mí trên
      for (const [up, bone, set] of [[1, UPPER + i, uppers], [-1, LOWER + i, lowers]]) {
        const B = local(set[i]), nm = new THREE.Matrix3().getNormalMatrix(B), start = out.size, N = V(), p = V(), rowsL = 9, colsL = 17;
        const paint = eye.shadow && up > 0 ? blend(look.skin, "#6078be", 0.42) : tint(look.skin, up > 0 ? 0.9 : 0.94);
        for (let r = 0; r < rowsL; r++) for (let c = 0; c < colsL; c++) {
          const a = up * (r === 0 ? 0 : mix(0.015, 1.9, ((r - 1) / (rowsL - 2)) ** 1.25)), b = mix(-1.5, 1.5, c / (colsL - 1)), thick = r === 0 ? 1.0 : r === 1 ? 1.085 : 1.1 - 0.02 * fade(0.3, 1.2, abs(a)) + (up > 0 && (eye.lid || eye.shape === "mi" || she) ? 0.028 * bell(abs(a) - 0.42, 0.1) : 0);
          N.set(sin(b), cos(b) * sin(a), cos(b) * cos(a));
          p.copy(N).multiplyScalar(R * thick).applyMatrix4(B), N.applyMatrix3(nm).normalize();
          out.put(p.x, p.y, p.z, N, r < 1 ? shade(warm, 0.5) : shade(paint, 0.86 + 0.14 * fade(0.1, 0.5, abs(a))), 0.24, 0, 0, bone);
        }
        out.weave(start, rowsL, colsL);
        // Viền mi: đậm dần về đuôi mắt. Người có mi dài thì hất lên
        const line = [], tip = she ? 0.09 : 0.03, wing = eye.liner ? 0.08 : 0;
        for (let c = 0; c <= 14; c++) { const b = mix(-0.98, 0.98, c / 14), outer = fade(0.35, 0.98, b * s); line.push(V(sin(b), cos(b) * sin(up * 0.01) + up * outer * (tip * 0.5 + wing) * (up > 0 ? 1 : 0), cos(b)).multiplyScalar(R * (1.09 + outer * (0.05 + tip + wing) * (up > 0 ? 1 : 0))).applyMatrix4(B)); }
        const bold = up > 0 ? (she ? 0.0026 : 0.0019) + (eye.liner ? 0.0007 : 0) : 0.0006;
        out.strand(line, (k) => bold * (0.35 + 0.65 * sin(PI * clamp((s > 0 ? k : 1 - k) * 0.75 + 0.02, 0, 1)) ** 0.5), () => 0.0012, (k, q) => V(q.x - s * F.gap, 0, 0.02), up > 0 ? "#1c1110" : tint(look.skin, 0.5), 0.2, bone, { rows: 22, sides: 6 });
      }
      // Lông mày: dải lông thon dần về đuôi, gắn xương riêng để nhướng, nhíu
      const { w: bw = 7, long = 17, arch = 7, tilt = 0, y: by = -30 } = brow, tx = s * F.gap + s * PX, tyy = F.ey - by * PY * h * 0.94, pts = [], slant = sin(tilt) * long;
      for (const k of [-1, -0.5, 0, 0.45, 1]) { const px = tx + s * k * long * 1.08 * PX, py = tyy + (slant * k + arch * 0.62 * (1 - k * k) - 2 * (k > 0 ? k : 0)) * PY * h; pts.push(V(px, py, F.at(px, py) + 0.0012)); }
      out.strand(pts, (k) => bw * PY * 0.62 * (0.72 + 0.5 * bell(k - 0.3, 0.4)) * fade(-0.12, 0.12, k) * sqrt(max(0.04, 1 - k ** 3)), () => (brow.bushy ? 0.0052 : 0.0034), (k, p) => V(p.x * 0.4, 0, 0.1), (k, y, x) => shade(browTone, 0.8 + 0.3 * abs(sin(k * 34 + x))), 0.12, BROW + i, { rows: 22, sides: 7 });
    }

    // ---------- Tóc ----------
    const covered = ["luoitrai", "taibeo"].includes(look.hat), style = (covered || look.hat === "baohiem") && look.style !== "haibim" ? "duoinon" : look.style;
    hair(out, F, look, covered && look.style === "buzz" ? "buzz" : style, hairTone, covered);

    // ---------- Kính, băng đô, nón ----------
    if (look.glasses) {
      const r = (look.round ? 0.0315 : 0.031) * (0.9 + 0.1 * w), z = zEye + 0.0135, G = look.glasses;
      for (const s of [-1, 1]) {
        const c = V(s * F.gap * 1.02, F.ey - 0.002, z), pts = Array.from({ length: 25 }, (_, i) => { const q = (i / 24) * PI * 2, a = cos(q), b = sin(q), e = look.round ? 1 : 0.62; return V(c.x + Math.sign(a) * abs(a) ** e * r, c.y + Math.sign(b) * abs(b) ** e * r * (look.round ? 1 : 0.8), c.z - abs(c.x + a * r) ** 2 * 1.9 + 0.004); });
        out.strand(pts, () => 0.0026, () => 0.0032, () => V(0, 0, 1), G, 0.8, SKULL, { rows: 40, sides: 7 });
        const ear = reach(f, 0, 0, -0.01, s, 0, 0) + 0.006, z0 = c.z - (F.gap + r) ** 2 * 1.9;
        out.strand([V(s * (F.gap * 1.02 + r), F.ey + 0.006, z0), V(s * max(ear, F.gap + r + 0.004), F.ey + 0.007, z0 - 0.03), V(s * ear, F.ey + 0.008, 0.0), V(s * ear, F.ey - 0.016, -0.028)], () => 0.0024, () => 0.0018, () => V(s, 0, 0), G, 0.8, SKULL, { rows: 14 });
      }
      out.strand([V(-F.gap * 1.02 + r, F.ey + 0.003, z - 0.001), V(0, F.ey + 0.007, z + 0.004), V(F.gap * 1.02 - r, F.ey + 0.003, z - 0.001)], () => 0.0024, () => 0.0024, () => V(0, 0, 1), G, 0.8, SKULL);
    }
    if (look.headband) out.strand(Array.from({ length: 29 }, (_, i) => { const q = (i / 28) * PI * 2, y = 0.074 * h + 0.012 * cos(q), r = reach(f, 0, y, -0.008, sin(q), 0, cos(q)) + 0.011; return V(sin(q) * r, y, -0.008 + cos(q) * r); }), () => 0.0125, () => 0.004, (k, p) => V(p.x, 0, p.z), look.headband, 0, SKULL, { rows: 48, sides: 8 });
    if (covered) hat(out, F, look);
    if (look.hat === "baohiem") helmet(out, F, look);
    if (look.mask) {
      // Khẩu trang vải: ôm từ sống mũi xuống dưới cằm, hai quai vòng qua tai
      const M = new THREE.Color(look.mask), g = (x, y, z) => f(x, y, z) - 0.006, top = (q) => (-0.026 - 0.018 * abs(q)) * h, rowsM = 13, colsM = 25, start = out.size, m = V();
      for (let r = 0; r < rowsM; r++) for (let c = 0; c < colsM; c++) {
        const k = r / (rowsM - 1), q = mix(-1.22, 1.22, c / (colsM - 1)), y0 = mix(top(q), (-0.142 + 0.045 * abs(q)) * h, k), d = V(sin(q), 0, cos(q)), R = reach(g, 0, y0, -0.006, d.x, 0, d.z, 0.3) + 0.0022 * sin(k * PI * 6) * bell(q, 1) * (r && r < rowsM - 1 ? 1 : 0);
        slope(g, d.x * R, y0, -0.006 + d.z * R, m);
        out.put(d.x * R, y0, -0.006 + d.z * R, m, shade(M, r === 0 || r === rowsM - 1 ? 0.8 : 1), 0, 0, 0, SKULL);
      }
      out.weave(start, rowsM, colsM);
      for (const s of [-1, 1]) for (const [y, e] of [[top(1.1), 0.004], [-0.09 * h, -0.05 * h]]) { const a = reach(g, 0, y, -0.006, s * sin(1.15), 0, cos(1.15), 0.3), b = reach(f, 0, e, -0.02, s, 0, 0) + 0.004; out.strand([V(s * sin(1.15) * a, y, -0.006 + cos(1.15) * a), V(s * b, (y + e) / 2, 0.014), V(s * b, e, -0.02)], () => 0.0016, () => 0.0016, () => V(s, 0, 0), look.mask, 0, SKULL, { rows: 6, sides: 4 }); }
    }

    return look.still ? [out.pack()] : [mask.pack(), out.pack()];
    };
    packs ??= mold().map((pack) => [pack]);
    const meshes = packs.map((pack, i) => Sculpt.skin(pack, i || look.still ? skinMat : faceMat)), skeleton = new THREE.Skeleton(bones);
    for (const m of meshes) {
      m.castShadow = m.material === skinMat; // lớp chân tóc bao trọn cái sọ, để nó đổ bóng là đủ
      skull.add(m), m.updateMatrixWorld(true);
      m.bind(skeleton, m.matrixWorld);
      m.boundingSphere = new THREE.Sphere(V(0, 0, 0), 0.5);
    }
    // Mở mắt, liếc, nhíu mày. lids: 1 là mở bình thường, 0 là nhắm. gaze: liếc ngang, gazeY: liếc dọc
    const now = { lids: 1, gaze: 0, gazeY: 0, tilt: 0, by: 0, one: 0, low: 1 };
    const set = (want, k = 1) => {
      for (const key in want) now[key] += (want[key] - now[key]) * (key === "lids" ? min(1, k * 2.6) : k);
      for (const i of [0, 1]) {
        const s = i ? 1 : -1;
        uppers[i].rotation.x = -mix(-0.16, open[0] * min(1.18, max(now.lids, 0.0001)), min(1, now.lids));
        lowers[i].rotation.x = mix(-0.16 * -1, open[1] * now.low, min(1, now.lids));
        if (now.lids < 1) lowers[i].rotation.x = mix(0.14, open[1] * now.low, now.lids);
        eyes[i].rotation.set(now.gazeY, now.gaze, 0);
        brows[i].rotation.z = -s * now.tilt * -0.55;
        brows[i].position.y = brows[i].userData.y ??= brows[i].position.y;
        brows[i].position.y += -(now.by + (i ? now.one : 0)) * PY * h;
      }
    };
    set({});
    return { meshes, set, packs };
  }

  // ---------- Tóc ----------
  // Lớp chân tóc ôm đầu có rãnh như vừa chải, trên đó xếp từng lọn thon hai đầu
  const EDGE = curve([[0, 0.079], [0.5, 0.081], [0.85, 0.064], [1.12, 0.022], [1.32, -0.022], [1.48, -0.018], [1.62, 0.022], [1.95, 0.016], [2.2, -0.044], [2.6, -0.078], [PI, -0.084]]);
  function hair(out, F, look, style, color, covered) {
    const { f, w, h, she } = F, tone = new THREE.Color(), mid = V(0, 0.018 * h, -0.01), n = V();
    if (look.blank) color = new THREE.Color(look.hair);
    const gray = (look.face?.marks ?? []).includes("tocbac");
    const light = (k, x = 0, y = 0, z = 0) => { tone.copy(color); if (gray) tone.lerp(tint("#cfcac2", 1), 0.55 * bell(abs(abs(atan2(x, z)) - 1.1), 0.35) * fade(0.09, 0.03, y)); return tone.multiplyScalar(k); };
    const edge = (q) => EDGE(abs(q))[0] * h;
    const skinAt = (d, c = mid) => reach(f, c.x, c.y, c.z, d.x, d.y, d.z, 0.3);
    // Dày bao nhiêu, rãnh chạy hướng nào
    const [thick, comb] = { hoi: [0.012, "xuong"], buzz: [0.0045, "ram"], short: [0.014, "xuong"], neat: [0.012, "ngang"], undercut: [0.005, "ram"], messy: [0.014, "xuong"], bun: [0.0105, "sau"], duoingua: [0.0105, "sau"], haibim: [0.0105, "ngang"], long: [0.0125, "ngang"], bob: [0.013, "ngang"], curly: [0.02, "xoan"], duoinon: [0.008, "xuong"] }[style] ?? [0.012, "xuong"];
    const rows = less(36), cols = less(52), first = out.size, near = [];
    for (let r = 0; r < rows; r++) for (let j = 0; j < cols; j++) {
      const e = mix(-1.1, 1.5, r / (rows - 1)), q = (j / cols) * PI * 2 - PI, d = V(sin(q) * cos(e), sin(e), cos(q) * cos(e)), base = (near[j] = reach(f, mid.x, mid.y, mid.z, d.x, d.y, d.z, 0.3, near[j] ? near[j] * 0.9 : 0)), x = d.x * base, y = mid.y + d.y * base, z = mid.z + d.z * base;
      let above = (y - edge(atan2(x, z))) / h;
      if (style === "hoi") above = min(above, 0.052 + 0.02 * fade(0.4, 1, -z / 0.13) - y / h, 0.03 + (abs(x) - 0.085) * 1.2 + max(0, -z) * 0.6);
      const strandAt = { xuong: q * 15 + sin(e * 5 + q * 2) * 0.8, sau: (x / w) * 115 + sin(z * 40), ngang: z * 118 + sin(x * 34) * 0.8, ram: 0, xoan: 0 }[comb];
      const groove = comb === "xoan" ? 0.35 * sin(q * 14 + e * 9) * sin(e * 15) : comb === "ram" ? 0 : 0.5 * abs(sin(strandAt)) ** 0.7 - 0.2;
      const lift = mix(-0.006, thick * (1 + groove * (comb === "xoan" ? 0.8 : 0.42)), fade(-0.006, 0.017, above)) - 0.024 * fade(-0.008, -0.045, above); // dưới chân tóc thì lùi sâu vô trong, khỏi lòi ra ở kẽ mũi
      const R = base + lift;
      n.copy(d);
      out.put(mid.x + d.x * R, mid.y + d.y * R, mid.z + d.z * R, n, style === "buzz" || (style === "undercut" && y < 0.075) ? light(1, x, y, z).lerp(new THREE.Color(look.skin), 0.16) : light(comb === "ram" ? 1 : 0.7 + 0.42 * clamp(groove + 0.3, 0, 1), x, y / h, z), comb === "ram" ? 0.08 : 0.2, 0, 0, SKULL);
    }
    out.weave(first, rows, cols, true);
    out.smooth(first, rows, cols, true);
    if (style === "buzz") return;

    // Một lọn tóc. pts: các điểm, w: bề ngang, t: dày. Gốc sẫm, ngọn sáng, sống lọn sáng hơn mép
    let seed = 7;
    const luck = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const lock = (pts, wide, t = 0.45, { end = 0.05, hub = mid, rows: many = 10 } = {}) => {
      const k0 = 0.86 + luck() * 0.24, ref = V();
      out.strand(pts, (k) => wide * (k < 0.16 ? 0.55 + 0.45 * (k / 0.16) : k > 0.5 ? mix(1, end, ((k - 0.5) * 2) ** 1.7) : 1), (k) => wide * t * (k > 0.55 ? mix(1, end + 0.12, ((k - 0.55) / 0.45) ** 1.6) : 1), (k, c) => ref.subVectors(c, hub), (k, y, x) => light(k0 * (0.62 + 0.42 * fade(0, 0.5, k)) * (y > 0 ? 0.92 + 0.26 * y : 0.66), pts[0].x, pts[0].y / h, pts[0].z), 0.2, SKULL, { rows: many, sides: 7 });
    };
    // Điểm trên đầu theo hướng d, cách da một khoảng up
    const over = (x, y, z, up) => { const d = V(x, y, z).normalize(), r = skinAt(d) + up; return V(mid.x + d.x * r, mid.y + d.y * r, mid.z + d.z * r); };
    // Cung trước ra sau (x: lệch ngang, q từ 0 là ngang mặt tới PI là sau gáy), cung trái qua phải (z, q từ 0 là phải tới PI là trái)
    const sag = (x, q0, q1, up, many = 6, slide = 0) => Array.from({ length: many }, (_, i) => { const k = i / (many - 1), q = mix(q0, q1, k); return over(x + slide * k, sin(q), cos(q), typeof up === "function" ? up(k) : up); });
    const cor = (z, q0, q1, up, many = 6, slide = 0) => Array.from({ length: many }, (_, i) => { const k = i / (many - 1), q = mix(q0, q1, k); return over(cos(q), sin(q), z + slide * k, typeof up === "function" ? up(k) : up); });
    const hump = (a, b) => (k) => a + b * sin(PI * min(1, k * 1.1));
    const spread = (many, fn) => { for (let i = 0; i < many; i++) fn(i / (many - 1), i); };
    const burns = (len = 0.03) => { for (const s of [-1, 1]) lock([over(s, 0.32, 0.36, 0.008), over(s, 0.02, 0.4, 0.007), over(s, -len * 7, 0.4, 0.003)], 0.013, 0.4, { end: 0.3 }); };

    if (style === "hoi") {
      for (const s of [-1, 1]) spread(6, (k) => lock([over(s, 0.32, -0.1 - k * 0.8, 0.008), over(s, 0.12, -0.12 - k * 0.85, 0.018), over(s * (1 - k * 0.3), -0.16 - k * 0.24, -0.14 - k * 0.95, 0.01)], 0.019, 0.5));
      spread(5, (k) => lock(cor(0.36 - k * 0.62, 0.62, 2.55, hump(0.004, 0.004), 7), 0.0042, 0.4, { end: 0.3 }));
    }
    if (style === "short" || style === "messy") {
      const wild = style === "messy";
      // Ba tầng lọn toả từ xoáy tóc: tầng dưới dài, tầng trên ngắn dựng hơn
      for (const [level, many, e0, e1, up] of [[0, 17, 0.85, 0.36, 0.012], [1, 15, 1.12, 0.62, 0.02], [2, 10, 1.42, 0.9, 0.027]]) for (let i = 0; i < many; i++) {
        const q = ((i + level * 0.5 + (luck() - 0.5) * 0.5) / many) * PI * 2, front = fade(1.5, 0.5, abs(((q + PI) % (PI * 2)) - PI)), side = 0.32 + luck() * 0.16, drop = front * 0.06, back = fade(1.9, 2.8, abs(((q + PI) % (PI * 2)) - PI));
        const e2 = e1 - back * 0.55 * (level ? 0.6 : 1) + front * (level ? 0 : 0.12), dir = (a, e, u) => over(sin(a) * cos(e), sin(e), cos(a) * cos(e), u), jump = wild ? 0.02 + luck() * 0.026 : 0.006;
        lock([dir(q, e0, up * 0.7), dir(q + side * 0.4, mix(e0, e2, 0.5), up + 0.008), dir(q + side, e2 - drop, up * 0.8 + jump * 0.6), dir(q + side * (wild ? 1.5 : 1.25), e2 - 0.1 - drop, (wild ? up + jump : 0.008))], (wild ? 0.02 : 0.023) * (0.9 + luck() * 0.25), wild ? 0.5 : 0.42, { end: wild ? 0.02 : 0.1 });
      }
      burns();
    }
    if (style === "neat") {
      // Rẽ ngôi bên trái: phần lớn tóc vuốt phồng qua phải, bên kia chải xuống
      spread(9, (k) => lock(cor(0.8 - k * 1.55, 1.12, 2.72 + 0.1 * k, hump(0.011, 0.015 * (1 - k * 0.5)), 7, -0.1), 0.025, 0.42, { end: 0.16 }));
      spread(7, (k) => lock(cor(0.66 - k * 1.3, 1.16, 0.3, hump(0.01, 0.01), 5, -0.14), 0.022, 0.42, { end: 0.16 }));
      spread(7, (k) => lock(cor(0.98 - k * 0.3, 1.12 - k * 0.05, 2.5, hump(0.01, 0.02), 6, -0.12), 0.02, 0.45, { end: 0.12 }));
      spread(8, (k) => lock(sag(-0.75 + k * 1.5, 2.0, 3.2, hump(0.012, 0.007), 5), 0.024, 0.4, { end: 0.12 }));
      burns();
    }
    if (style === "undercut") {
      spread(9, (k) => lock(sag(-0.52 + k * 1.04, 0.74 + 0.16 * abs(2 * k - 1), 2.2, hump(0.007, 0.015 - 0.006 * abs(2 * k - 1)), 7, 0.36), 0.024, 0.46, { end: 0.12 }));
      spread(6, (k) => lock(sag(-0.42 + k * 0.8, 0.8, 1.7, hump(0.011, 0.015), 6, 0.46), 0.02, 0.46, { end: 0.06 }));
      spread(6, (k) => lock(sag(-0.5 + k, 1.85, 2.75, hump(0.014, 0.012), 5), 0.021, 0.45, { end: 0.1 }));
    }
    const fringe = (many = 7, low = 0.4, wide = 0.0215) => spread(many, (k) => lock(sag(-0.52 + k * 1.04, 1.15, low + 0.16 * (2 * k - 1) ** 2, (q) => 0.014 + 0.012 * sin(PI * q * 0.9), 5, (k - 0.5) * 0.22), wide, 0.4, { end: 0.25 }));
    if (style === "bun" || style === "duoingua") {
      const tie = V(0, style === "bun" ? 0.142 * h : 0.122 * h, style === "bun" ? -0.098 : -0.128);
      spread(11, (k) => { const x = -0.95 + k * 1.9, start = over(x, 0.55 - 0.42 * abs(x) ** 2, 0.72 - 0.5 * abs(x), 0.008); lock([start, over(x * 0.95, 0.95 - 0.35 * abs(x), 0.05, 0.016), over(x * 0.5, 0.75, -0.75, 0.016), V(tie.x + x * 0.02, tie.y, tie.z + 0.008)], 0.021, 0.42, { end: 0.35 }); });
      spread(7, (k) => { const x = -0.8 + k * 1.6; lock([over(x, -0.42, -0.75, 0.007), over(x * 0.7, 0.1, -1, 0.013), V(tie.x + x * 0.02, tie.y - 0.012, tie.z + 0.006)], 0.022, 0.4, { end: 0.35 }); });
      if (style === "bun") {
        // Búi: quấn vòng ba lớp
        const c = V(0, tie.y + 0.022, tie.z - 0.016);
        out.add(People.orb(0.04, 14), (x, y, z) => light(0.72), People.at(c.x, c.y, c.z), 0.4, SKULL);
        for (const [r, lift, start] of [[0.036, 0, 0], [0.03, 0.017, 2], [0.018, 0.03, 4]]) spread(3, (k) => lock(Array.from({ length: 7 }, (_, i) => { const q = start + k * 4.2 + i * 0.42; return V(c.x + cos(q) * r, c.y + sin(q) * r, c.z - lift - 0.006 * sin(i)); }), 0.0165, 0.85, { hub: c, end: 0.4 }));
        out.strand(Array.from({ length: 13 }, (_, i) => { const q = (i / 12) * PI * 2; return V(tie.x + cos(q) * 0.029, tie.y + 0.004 + sin(q) * 0.029, tie.z); }), () => 0.006, () => 0.006, () => V(0, 0, 1), look.age ? "#4a2f3a" : "#d8453f", 0.1, SKULL, { rows: 24 });
        if (she) for (const s of [-1, 1]) lock([over(s * 0.86, 0.3, 0.66, 0.008), over(s, -0.02, 0.62, 0.012), over(s, -0.42, 0.58, 0.012), over(s * 0.95, -0.62, 0.6, 0.008)], 0.0068, 0.5);
      } else {
        spread(12, (k, i) => { const a = i * 2.4, r = 0.012 + (i % 3) * 0.008, x = cos(a) * r, y = sin(a) * r * 0.6; lock([V(x * 0.4, tie.y + y * 0.3, tie.z), V(x * 1.4, tie.y + 0.018 + y, tie.z - 0.05), V(x * 2.2, tie.y - 0.06 + y, tie.z - 0.078), V(x * 2.3, tie.y - 0.16, tie.z - 0.058), V(x * 1.5, tie.y - 0.22 - (i % 4) * 0.014, tie.z - 0.034)], 0.0195, 0.6, { hub: V(0, tie.y - 0.08, tie.z - 0.04), rows: 13 }); });
        out.strand(Array.from({ length: 13 }, (_, i) => { const q = (i / 12) * PI * 2; return V(cos(q) * 0.02, tie.y + 0.004 + sin(q) * 0.02, tie.z - 0.012); }), () => 0.008, () => 0.008, () => V(0, 0.3, 1), "#d8453f", 0.1, SKULL, { rows: 24, sides: 8 });
        fringe(8, 0.36);
        for (const s of [-1, 1]) lock([over(s * 0.9, 0.34, 0.6, 0.01), over(s, -0.02, 0.56, 0.013), over(s, -0.5, 0.52, 0.013)], 0.011, 0.45);
      }
    }
    if (style === "haibim") {
      for (const s of [-1, 1]) {
        spread(8, (k) => { const z = 0.7 - k * 1.6; lock([over(s * 0.06, 1, z, 0.013), over(s * 0.7, 0.72, z * 0.9, 0.018), over(s, 0.22, z * 0.4 - 0.1, 0.014), over(s, 0.04, -0.2, 0.012)], 0.023, 0.42, { end: 0.4 }); });
        const c = over(s, 0.02, -0.2, 0.014);
        out.add(People.orb(0.0165, 12), "#ff6f91", People.at(c.x, c.y, c.z), 0.45, SKULL);
        spread(7, (k, i) => { const a = i * 2.4, r = 0.008 + (i % 3) * 0.006; lock([c, V(c.x + s * 0.026 + cos(a) * r, c.y + 0.004, c.z + sin(a) * r), V(c.x + s * 0.042 + cos(a) * r * 1.5, c.y - 0.05, c.z + sin(a) * r * 1.6), V(c.x + s * 0.026 + cos(a) * r, c.y - 0.115 - (i % 3) * 0.01, c.z + sin(a) * r)], 0.0165, 0.6, { hub: V(c.x + s * 0.02, c.y - 0.05, c.z) }); });
      }
      fringe(9, 0.38, 0.019);
    }
    if (style === "long" || style === "bob") {
      const bob = style === "bob", part = bob ? 1.5 : 1.38;
      for (const s of [-1, 1]) {
        const q0 = s > 0 ? part - 0.06 : part + 0.06, q1 = s > 0 ? 0.05 : PI - 0.05;
        // Hai lớp: từ đường ngôi phủ qua tai rồi rũ xuống
        for (const [layer, many] of [[0, 9], [1, 8]]) spread(many, (k, i) => {
          const z = (bob ? 0.62 : 0.56) - k * 1.55 - layer * 0.08, up = 0.014 + layer * 0.008, front = fade(0.35, 0, k), a = cor(z, q0, mix(q0, q1, 0.95), hump(up * 0.75, up * 0.7), 5, front * -0.12), p = a.at(-1), end = bob ? -0.118 + 0.018 * k - luck() * 0.008 : -0.2 - 0.05 * k - luck() * 0.03;
          const out1 = V(p.x * (bob ? 1.06 : 1.02), mix(p.y, end * h, 0.45), p.z * 0.98), low = V(p.x * (bob ? 0.86 : 0.97 - k * 0.15), end * h, p.z * (bob ? 0.9 : 1.02) - (bob ? 0 : 0.012 + 0.02 * k) + front * (bob ? 0.012 : 0.02));
          lock([...a, out1, low], 0.0235, 0.42, { end: bob ? 0.4 : 0.12, rows: 14 });
        });
      }
      // Sau gáy
      spread(9, (k, i) => { const x = -0.85 + k * 1.7, a = sag(x, 1.75, 2.95, 0.02, 4), p = a.at(-1), end = (bob ? -0.122 : -0.29 + 0.05 * abs(2 * k - 1)) - luck() * 0.012; lock([...a, V(p.x * 1.02, mix(p.y, end * h, 0.5), p.z - 0.012), V(p.x * (bob ? 0.9 : 0.95), end * h, p.z + (bob ? 0.016 : 0.004))], 0.027, 0.42, { end: bob ? 0.4 : 0.14, rows: 14 }); });
      if (bob) fringe(9, 0.34, 0.0205);
      else { lock([over(0.2, 0.95, 0.5, 0.016), over(-0.16, 0.74, 0.86, 0.022), over(-0.62, 0.42, 0.82, 0.018), over(-0.92, 0.02, 0.6, 0.016)], 0.021, 0.45), lock([over(0.24, 0.95, 0.44, 0.016), over(0.52, 0.68, 0.76, 0.02), over(0.82, 0.3, 0.68, 0.016), over(0.98, -0.06, 0.5, 0.016)], 0.019, 0.45); }
    }
    if (style === "curly") {
      // Lọn xoăn: mỗi lọn là một cái lò xo nhỏ
      const curl = (d, len, r) => { const p = over(d.x, d.y, d.z, 0.012), o = V(d.x, 0, d.z).normalize(), a = V(-o.z, 0, o.x), spin = luck() * 6; lock(Array.from({ length: 9 }, (_, i) => { const q = spin + i * 1.15, k = i / 8; return V(p.x + o.x * (0.012 * sin(PI * k) + cos(q) * r) + a.x * sin(q) * r, p.y - len * k + 0.012 * (1 - k), p.z + o.z * (0.012 * sin(PI * k) + cos(q) * r) + a.z * sin(q) * r); }), 0.0135, 0.75, { rows: 20, end: 0.3, hub: V(p.x - o.x * 0.05, p.y - len / 2, p.z - o.z * 0.05) }); };
      for (const [e, many, len] of [[1.25, 6, 0.045], [0.95, 11, 0.05], [0.62, 15, 0.055], [0.3, 13, 0.06], [-0.02, 12, 0.062], [-0.34, 11, 0.06], [-0.62, 9, 0.045]]) for (let i = 0; i < many; i++) { const q = ((i + luck() * 0.5) / many) * PI * 2 - PI, y = mid.y + sin(e) * 0.14; if (y - 0.01 < edge(q) - (abs(q) > 1.2 ? 0.09 : 0) || (e < 0.3 && abs(q) < 1.25)) continue; curl(V(sin(q) * cos(e), sin(e), cos(q) * cos(e)), len, 0.0115); }
    }
    if (style === "duoinon") {
      for (const s of [-1, 1]) spread(4, (k) => lock([over(s, 0.3, 0.32 - k * 0.7, 0.006), over(s, 0.02, 0.36 - k * 0.8, 0.008), over(s, -0.16 - (k > 0.2 ? 0.1 : 0.1), 0.4 - k * 0.95, 0.004)], 0.0165, 0.35, { end: 0.25 }));
      spread(6, (k) => { const x = -0.7 + k * 1.4; lock([over(x, 0.1, -1, 0.006), over(x, -0.25, -0.95, 0.01), over(x * 0.9, -0.5, -0.8, 0.005)], 0.02, 0.4, { end: 0.2 }); });
      if (she) { spread(8, (k, i) => { const a = i * 2.4, r = 0.006 + (i % 3) * 0.006, x = cos(a) * r; lock([V(x * 0.5, -0.03 * h, -0.142), V(x * 1.5, -0.045 * h, -0.176), V(x * 1.9, -0.12 * h, -0.176), V(x * 1.3, -0.19 * h - (i % 3) * 0.01, -0.156)], 0.0165, 0.6, { hub: V(0, -0.11, -0.15) }); }); out.add(People.orb(0.0165, 10), "#d8453f", People.at(0, -0.033 * h, -0.156, { sz: 0.7 }), 0.2, SKULL); }
    }
  }

  // Mũ bảo hiểm nửa đầu: vỏ nhựa bóng, lưỡi ngắn phía trước, quai cài dưới cằm
  function helmet(out, F, look) {
    const { f, h } = F, C = new THREE.Color(look.capColor), dark = new THREE.Color("#2b2d33"), rows = 14, cols = less(40), mid = V(0, 0.03 * h, -0.012), first = out.size, d = V(), tone = new THREE.Color();
    const low = (q) => (0.05 - 0.05 * fade(0.9, 2.2, abs(q))) * h, shell = (q, y) => reach(f, 0, y, mid.z, sin(q), 0, cos(q), 0.3) + 0.026;
    for (let r = 0; r < rows; r++) for (let j = 0; j < cols; j++) {
      const q = (j / cols) * PI * 2 - PI, y0 = low(q), e = (max(0, r - 1) / (rows - 2)) * PI / 2, R = shell(q, max(y0, 0.03)) * cos(e) ** 0.92 - (r ? 0 : 0.012), y = y0 + (0.192 * h - y0) * sin(e);
      d.set(sin(q) * cos(e), sin(e), cos(q) * cos(e));
      out.put(sin(q) * R, y, mid.z + cos(q) * R, d, tone.copy(r < 2 ? dark : C), r < 2 ? 0.1 : 0.75, 0, 0, SKULL);
    }
    out.weave(first, rows, cols, true), out.smooth(first, rows, cols, true);
    const start = out.size;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 15; c++) { const u = c / 7 - 1, q = u * 0.95, R = shell(q, 0.05) - 0.004; d.set(u * 0.3, 1, 0.2); out.put(sin(q) * R, low(q) + 0.012 - 0.016 * u * u - 0.004 * r, mid.z + cos(q) * R + (r / 3) * 0.042 * sqrt(max(0, 1 - u ** 4)), d, dark, 0.4, 0, 0, SKULL); }
    out.weave(start, 4, 15);
    for (const s of [-1, 1]) out.strand([V(s * (shell(1.5, 0.02) - 0.012), 0.02 * h, 0.0), V(s * (reach(f, 0, -0.06 * h, 0.01, s, 0, 0) + 0.004), -0.06 * h, 0.012), V(s * 0.03, -0.148 * h, 0.03), V(0, -0.155 * h, 0.032)], () => 0.006, () => 0.0018, (k, p) => V(p.x, -0.4 * k, 0), dark, 0.1, SKULL, { rows: 14 });
  }

  // Nón lưỡi trai có đường may và lưỡi cong, nón tai bèo vành rũ
  function hat(out, F, look) {
    const { f, h } = F, C = new THREE.Color(look.capColor), dark = tint(look.capColor, 0.72), tone = new THREE.Color(), bucket = look.hat === "taibeo", mid = V(0, 0.03 * h, -0.01), low = bucket ? 0.054 : 0.053;
    const shell = (x, y, z) => f(x, y, z) - 0.017 - (bucket ? 0.004 : 0.003 * fade(0.05, 0.12, y));
    const rim = (q) => (low + (bucket ? 0 : 0.012 * cos(q) - 0.012 * fade(2, 3, abs(q)))) * h; // vành nón cao tới đâu, phía trước cao hơn phía sau
    const rows = 15, cols = 48, first = out.size, d = V(), n = V();
    for (let r = 0; r < rows; r++) for (let j = 0; j < cols; j++) {
      const q = (j / cols) * PI * 2 - PI, y0 = rim(q), k = max(0, r - 1) / (rows - 2), base = reach(shell, 0, y0, mid.z, sin(q), 0, cos(q), 0.3), up = 0.19 * h - y0, e = (k * PI) / 2;
      const flat = bucket ? 0.45 : 0.9, a = cos(e) ** flat, b = sin(e) ** (bucket ? 0.8 : 1.05), seam = bucket ? 0 : 0.0016 * bell(((((q + PI) / (PI / 3)) % 1) - 0.5) * 2, 0.07);
      const rr = (base - seam) * a - (r === 0 ? 0.006 : 0);
      n.set(sin(q) * cos(e), sin(e) + 0.05, cos(q) * cos(e)).normalize();
      out.put(sin(q) * rr, y0 + up * b, mid.z + cos(q) * rr, n, tone.copy(r < 2 || seam > 0.0008 ? dark : C).multiplyScalar(r === 0 ? 0.5 : 0.92 + 0.1 * n.y), 0.06, 0, 0, SKULL);
    }
    out.weave(first, rows, cols, true), out.smooth(first, rows, cols, true);
    if (bucket) {
      const start = out.size;
      for (let r = 0; r < 7; r++) for (let j = 0; j < cols; j++) { const q = (j / cols) * PI * 2 - PI, y0 = rim(q), k = r / 6, R = reach(shell, 0, y0, mid.z, sin(q), 0, cos(q), 0.3) + k * 0.066; n.set(sin(q) * 0.5, 0.85, cos(q) * 0.5); out.put(sin(q) * R, y0 + 0.006 - 0.034 * k ** 1.3 + 0.005 * k * sin(q * 5 + 1), mid.z + cos(q) * R, n, tone.copy(C).multiplyScalar(r % 2 ? 1 : 0.88), 0.04, 0, 0, SKULL); }
      out.weave(start, 7, cols, true), out.smooth(start, 7, cols, true);
      out.strand(Array.from({ length: 25 }, (_, i) => { const q = (i / 24) * PI * 2, R = reach(shell, 0, rim(0) + 0.018, mid.z, sin(q), 0, cos(q), 0.3) + 0.002; return V(sin(q) * R, rim(0) + 0.018, mid.z + cos(q) * R); }), () => 0.011, () => 0.002, (k, p) => V(p.x, 0, p.z), "#3b3a2a", 0.05, SKULL, { rows: 44 });
      return;
    }
    // Lưỡi trai: ôm trán, cong xuống hai bên
    const start = out.size, across = 21, deep = 8;
    for (const under of [0, 1]) for (let r = 0; r < deep; r++) for (let c = 0; c < across; c++) {
      const u = (c / (across - 1)) * 2 - 1, q = u * 1.12, y0 = rim(q), base = reach(shell, 0, y0, mid.z, sin(q), 0, cos(q), 0.3) - 0.003, x = sin(q) * base, z = mid.z + cos(q) * base, k = r / (deep - 1), far = 0.082 * sqrt(max(0, 1 - u ** 4));
      n.set(u * 0.45, under ? -1 : 1, 0.12).normalize();
      out.put(x * (1 + 0.06 * k), y0 + 0.004 - under * 0.0042 - 0.026 * u * u * (0.35 + k * 0.65) - 0.012 * k * k, z + far * k, n, tone.copy(under ? dark : C).multiplyScalar(!under && r % 2 && r > 1 ? 0.88 : 1), 0.06, 0, 0, SKULL);
    }
    out.weave(start, deep, across), out.weave(start + deep * across, deep, across);
    const lipPts = Array.from({ length: across }, (_, c) => { const a = (start + (deep - 1) * across + c); return out.point(a).add(V(0, -0.002, 0)); });
    out.strand(lipPts, () => 0.0026, () => 0.0026, () => V(0, 1, 0), dark, 0.05, SKULL, { rows: 30, sides: 6 });
    out.add(People.orb(0.0085, 10), dark, People.at(0, 0.191 * h, mid.z, { sy: 0.6 }), 0.1, SKULL);
  }

  return { make };
})();
