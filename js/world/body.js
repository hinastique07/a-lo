// Thân người và quần áo, nặn bằng đồ nghề trong sculpt.js. Mọi số đo tính từ hông: y = 0 là khớp hông, y = -0,82 là mặt đất.
// Lúc nặn thì hai tay dang ra chừng 40 độ cho nách khỏi dính vô hông, nặn xong mới thả tay xuống.

const Body = (() => {
  if (!window.THREE) return null;
  const { PI, clamp, mix, fade, bell, V, tint, blend, join, rod, egg, curve, reach, touch, slope, tray, wrap, skin, skinMat } = Sculpt;
  const { abs, min, max, sin, cos, hypot, sqrt, atan2 } = Math;
  const OUT = 0.65; // tay dang bao nhiêu lúc nặn
  const [HIPS, CHEST, ARM, FORE, THIGH, SHIN, FOOT, HEAD, FLAP] = [0, 1, 2, 4, 6, 8, 10, 12, 13]; // số thứ tự khúc xương, trái trước phải sau
  const X = V(1, 0, 0), Z = V(0, 0, 1);

  // Dáng thân: [cao, nửa bề ngang, nửa bề dày, giữa thân lệch ra trước]
  const MAN = [[-0.2, 0.146, 0.104, 0], [-0.04, 0.141, 0.1, 0], [0.06, 0.133, 0.096, 0.002], [0.16, 0.136, 0.098, 0.004], [0.26, 0.148, 0.104, 0.007], [0.35, 0.15, 0.103, 0.004], [0.42, 0.13, 0.086, -0.003], [0.465, 0.086, 0.064, -0.006], [0.53, 0.052, 0.05, -0.003]];
  const WOMAN = [[-0.2, 0.156, 0.108, 0], [-0.04, 0.147, 0.103, -0.002], [0.06, 0.122, 0.089, 0.002], [0.14, 0.116, 0.087, 0.005], [0.24, 0.128, 0.099, 0.012], [0.31, 0.132, 0.102, 0.012], [0.38, 0.126, 0.088, 0.003], [0.43, 0.106, 0.072, -0.002], [0.47, 0.07, 0.057, -0.004], [0.53, 0.046, 0.046, -0.002]];
  // Áo trong tranh vẽ (clothMap) có hàng ngang nào thì nằm ở độ cao này
  const ROWS = [-0.07, 0, 0.14, 0.32, 0.41, 0.475, 0.505];
  const paintRow = (y) => { let i = 1; while (i < 6 && ROWS[i] < y) i++; return clamp((i - 1 + (y - ROWS[i - 1]) / (ROWS[i] - ROWS[i - 1])) / 6, 0, 1); };

  // Chỉ tính toán, không đụng tới khung cảnh, nên thợ phụ làm được. cloth: áo có hoa văn không. grip: tay nào đang cầm đồ
  function mold(look, { cloth, sit, grip = [] }) {
    const { fat = 1, belly = 0, tall = 1, top = look.jersey ? "tee" : "shirt" } = look;
    const kid = tall < 0.9, she = !!look.lash && !kid, wide = 1 + (fat - 1) * 0.6, slim = she ? 0.92 : 1;
    const loose = { hoodie: 0.013, jacket: 0.012, sweater: 0.009, vest: 0.007, baba: 0.007, aodai: -0.001, dress: 0 }[top] ?? 0.003;
    const long = look.long || ["hoodie", "jacket", "sweater", "baba", "aodai"].includes(top), bareArm = !!look.sleeveless;
    const shoulder = V(0.156 * wide * (she || kid ? 0.88 : 0.98), 0.42, 0), hipX = 0.074 * wide;
    const [ca, sa] = [cos(OUT), sin(OUT)];
    const along = (s, t, u = 0, z = 0) => V(s * (shoulder.x + sa * t + ca * u), 0.42 - ca * t + sa * u, z); // điểm trên cánh tay: t xuôi theo tay, u lên phía vai
    const rodOn = (s, t0, t1, r0, r1, z0 = 0, z1 = 0) => { const a = along(s, t0, 0, z0), b = along(s, t1, 0, z1); return rod(a.x, a.y, a.z, b.x, b.y, b.z, r0, r1); };

    // ---------- Xương nào kéo điểm nào ----------
    const weigh = (x, y, z) => {
      const s = x < 0 ? -1 : 1, i = x < 0 ? 0 : 1, rx = abs(x) - shoulder.x, ry = y - 0.42, t = rx * sa - ry * ca, u = rx * ca + ry * sa;
      const arm = fade(-0.035, 0.055, t) * fade(-0.1, -0.05, u), fore = fade(0.212, 0.278, t);
      if (arm > 0.999) return [[ARM + i, 1 - fore], [FORE + i, fore]];
      const up = fade(-0.07, 0.1, y), leg = fade(0.02, -0.12, y), shin = fade(-0.375, -0.455, y), right = fade(-0.03, 0.03, x);
      const head = fade(0.535, 0.6, y), rest = 1 - arm;
      const list = [[HIPS, rest * (1 - up) * (1 - leg)], [CHEST, rest * up * (1 - leg) * (1 - head)], [HEAD, rest * head], [ARM + i, arm * (1 - fore)], [FORE + i, arm * fore]];
      if (leg > 0) for (const [k, w] of [[0, 1 - right], [1, right]]) list.push([THIGH + k, rest * leg * w * (1 - shin)], [SHIN + k, rest * leg * w * shin]);
      return list.filter(([, w]) => w > 0.001);
    };
    const out = tray(weigh), sheet = cloth ? tray(weigh) : null;

    // ---------- Công thức từng món ----------
    const line = curve(she ? WOMAN : MAN);
    const trunk = (more, tight = 0) => (x, y, z) => {
      const [w0, d0, c0] = line(y), low = fade(0.42, 0.34, y), big = mix(1, y < 0.36 ? fat : wide, low), gut = belly * 1.7 * bell(y - 0.08, 0.15);
      const w = w0 * big + more, d = d0 * mix(1, big, 0.9) + more + gut * 0.55 - tight, c = c0 + gut * 0.5;
      const a = x / w, b = (z - c) / d;
      return max((sqrt(a * a + b * b) - 1) * min(w, d) * 0.96, y - 0.498);
    };
    // Nếp vải: chỗ thắt eo nhăn ngang, gấu áo gợn dọc, nách toả ra
    const crease = { aodai: 0.35, tee: 1, hoodie: 1.5, jacket: 1.2, sweater: 1.1, dress: 0.5 }[top] ?? 0.9;
    const folds = (x, y, z) => {
      const q = atan2(z, x), pit = hypot(abs(x) - 0.13, y - 0.33);
      return crease * (0.0034 * sin(y * 74 + 2.2 * sin(q * 2 + 1.3) + x * 16) * bell(y - 0.07, 0.075) + 0.0032 * sin(q * 6 + y * 22 + sin(q * 2) * 1.6) * fade(0.12, -0.06, y) + 0.003 * sin(pit * 105 + q * 1.5) * bell(pit - 0.055, 0.05) * fade(0.2, 0.3, y));
    };
    const sleeveEnd = long ? 0.448 : top === "polo" ? 0.158 : 0.17, sleeveR = (long ? [0.049, 0.042, 0.034] : [0.05, 0.055, 0.055]).map((r) => r * (she || kid ? 0.92 : 1));
    const trunkIn = trunk(loose), traps = [-1, 1].map((s) => { const b = along(s, 0.0); return rod(s * 0.02, 0.462, -0.006, b.x, b.y - 0.006, -0.002, 0.03, 0.044 * wide + loose * 0.5); });
    const sleeves = [-1, 1].flatMap((s) => long
      ? [rodOn(s, 0, 0.245, sleeveR[0] * wide + loose * 0.6, sleeveR[1] + loose * 0.7), rodOn(s, 0.245, 0.46, sleeveR[1] + loose * 0.7, sleeveR[2] + loose * 0.5)]
      : [rodOn(s, 0, 0.2, sleeveR[0] * wide + loose * 0.5, sleeveR[1] * wide + loose)]);
    const armWave = (x, y) => { const rx = abs(x) - shoulder.x, ry = y - 0.42, t = rx * sa - ry * ca, u = rx * ca + ry * sa; return long ? 0.0036 * sin(t * 98 + u * 30) * bell(t - 0.25, 0.065) + 0.003 * sin(t * 120) * fade(0.36, 0.43, t) + 0.0022 * sin(t * 60 + u * 50) * bell(t - 0.09, 0.07) : 0.0026 * sin(t * 66 + u * 46) * fade(0.03, 0.12, t); };
    const shirt = (x, y, z) => {
      let d = trunkIn(x, y, z);
      if (abs(x) < 0.2 && y > 0.36) d = join(d, min(traps[0](x, y, z), traps[1](x, y, z)), 0.045);
      if (!bareArm && abs(x) > 0.05) d = join(d, x < 0 ? (long ? min(sleeves[0](x, y, z), sleeves[1](x, y, z)) : sleeves[0](x, y, z)) : long ? min(sleeves[2](x, y, z), sleeves[3](x, y, z)) : sleeves[1](x, y, z), 0.05);
      d += folds(x, y, z) + (abs(x) > 0.15 ? armWave(x, y) : 0);
      return y < 0.05 && top !== "dress" ? join(d, pants(x, y, z) - 0.0065 - loose * 0.4, 0.02) : d; // vạt áo luôn trùm ngoài quần
    };
    const legR = look.bare || look.shorts ? 1 : she ? 0.93 : 1;
    const shank = (r0, r1, r2, r3) => [-1, 1].map((s) => { const a = rod(s * hipX, -0.04, 0, s * hipX, -0.415, 0.004, r0, r1), b = rod(s * hipX, -0.415, 0.004, s * hipX, -0.745, -0.004, r2, r3); return (x, y, z) => min(a(x, y, z), b(x, y, z)); });
    const cuffs = look.shorts ? shank(0.075 * wide, 0.074 * wide, 0.074, 0.07) : shank(0.078 * wide * legR, 0.064 * wide * legR, 0.064 * wide * legR, (she ? 0.048 : 0.057) * wide);
    const seat = egg(0, -0.035, -0.012, 0.132 * mix(1, fat, 0.8) * (she ? 1.03 : 1), 0.095, 0.092 * mix(1, fat, 0.7));
    const pants = (x, y, z) => {
      let d = x < 0 ? cuffs[0](x, y, z) : cuffs[1](x, y, z);
      if (abs(x) < 0.03) d = join(cuffs[0](x, y, z), cuffs[1](x, y, z), 0.012);
      if (y > -0.2) d = join(d, seat(x, y, z), 0.05);
      const q = atan2(z, abs(x) - hipX);
      return d + 0.0034 * sin(y * 84 + q * 2 + sin(q * 2) * 1.2) * bell(y + 0.42, 0.055) + 0.0022 * sin(q * 5 + y * 26) * fade(-0.1, -0.3, y) + (look.shorts ? 0 : 0.0036 * sin(y * 92 + q * 2 + sin(q * 3) * 1.4) * fade(-0.62, -0.71, y)) + 0.003 * sin(y * 70 + abs(x) * 60) * bell(y + 0.13, 0.05);
    };
    const [thighR, kneeR] = she ? [0.055, 0.04] : [0.058, 0.043];
    const bareLegs = shank(thighR * wide, kneeR * wide, kneeR * wide, 0.028), calf = [-1, 1].map((s) => egg(s * hipX, -0.52, -0.013, 0.04 * wide, 0.1, 0.043 * wide));
    const legs = (x, y, z) => { const i = x < 0 ? 0 : 1; return join(bareLegs[i](x, y, z), calf[i](x, y, z), 0.04); };
    // Tay trần và bàn tay
    const size = kid ? 0.9 : she ? 0.93 : 1.04, armR = she || kid ? 0.88 : 1;
    const limbs = [-1, 1].map((s) => {
      const a = rodOn(s, 0, 0.24, 0.043 * armR * wide, 0.034 * armR), b = rodOn(s, 0.245, 0.44, 0.035 * armR, 0.0225 * armR), c = rodOn(s, 0.27, 0.34, 0.031 * armR, 0.03 * armR), d = rodOn(s, 0.05, 0.16, 0.041 * armR * wide, 0.039 * armR * wide, 0.006, 0.006);
      return (x, y, z) => join(join(a(x, y, z), b(x, y, z), 0.02), min(c(x, y, z), d(x, y, z)), 0.03);
    });
    const palms = [-1, 1].map((s) => {
      const c = along(s, 0.47), wrist = rodOn(s, 0.4, 0.45, 0.0235 * armR, 0.021 * armR), heel = rodOn(s, 0.448, 0.47, 0.016 * size, 0.015 * size, 0.016, 0.023);
      return (x, y, z) => {
        const px = s * (x - c.x), py = y - c.y, t = px * sa - py * ca, u = px * ca + py * sa; // quay vô trục của tay
        const a = t / (0.037 * size), b = u / (0.0148 * size), e = z / (0.0315 * size), k = (a ** 4 + b * b + e ** 4) ** 0.3;
        return join(join((k - 1) * 0.0148 * size, wrist(x, y, z), 0.03), heel(x, y, z), 0.014);
      };
    });

    // Chỗ khuất thì tối: từ điểm đó nhích ra ngoài, gặp món khác gần quá là đang nằm trong kẹt
    const chin = egg(0, 0.7, 0.012, 0.125, 0.145, 0.13);
    const around = (x, y, z) => {
      let d = shirt(x, y, z);
      if (y < 0.06) d = min(d, look.bare ? legs(x, y, z) : pants(x, y, z));
      if (y > 0.4) d = min(d, chin(x, y, z));
      return d;
    };
    const dim = (p, n, deep = 0.42) => {
      const a = clamp(around(p.x + n.x * 0.02, p.y + n.y * 0.02, p.z + n.z * 0.02) / 0.02, 0, 1), b = clamp(around(p.x + n.x * 0.075, p.y + n.y * 0.075, p.z + n.z * 0.075) / 0.075, 0, 1);
      return 1 - deep * (1 - a * 0.4 - b * 0.6);
    };
    const tone = new THREE.Color(), shade = (c, k) => tone.copy(c).multiplyScalar(k);
    const C = Object.fromEntries(Object.entries({ shirt: look.shirt, pants: look.pants, skin: look.skin, trim: look.jersey?.trim ?? look.shirt, white: "#ffffff" }).map(([k, v]) => [k, new THREE.Color(v)]));
    const hot = blend(look.skin, "#c8523c", 0.16); // khuỷu, đầu ngón tay ửng hồng

    // ---------- Áo ----------
    const hem = top === "baba" ? (sit ? -0.09 : -0.17) : top === "dress" ? 0 : top === "aodai" ? -0.02 : ["hoodie", "sweater", "jacket"].includes(top) ? -0.085 : look.tie && top === "shirt" ? -0.03 : -0.1;
    const dome = V(0, 0.385, 0), level = [];
    const ribbed = ["hoodie", "sweater", "jacket"].includes(top);
    level.push([V(0, hem + 0.004, 0), X, Z, undefined, -0.016], [V(0, hem, 0), X, Z, undefined, -0.004], [V(0, hem + 0.004, 0), X, Z, undefined, ribbed ? -0.004 : 0]);
    for (let y = hem + (ribbed ? 0.026 : 0.014); y < 0.384; y += 0.0165) level.push([V(0, y, 0), X, Z, undefined, ribbed && y < hem + 0.03 ? -0.004 : 0]);
    for (const e of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2]) level.push([dome, X, Z, V(0, Math.tan(e), 0)]);
    const woven = cloth && look.cloth && look.cloth.kind !== "print"; // vải sọc, vải hoa: hình in cả trên tay áo
    const wall = (look.vest ? 0.15 : bareArm ? 0.142 : 0.18) * wide, over = look.vest ? 0.009 : bareArm ? 0.003 : woven ? 0.0025 : 0, worn = over ? (x, y, z) => shirt(x, y, z) - over : shirt; // áo ghi lê mặc ngoài nên dày hơn tay áo một chút
    const dye = { hoodie: 0.8, sweater: 0.85, jacket: 0.8 }[top];
    wrap(sheet ?? out, worn, level, 44, (p, n, i, j, q) => {
      const k = i < 2 ? 0.35 : dim(p, n) * (dye && p.y < hem + 0.028 ? dye : 1) * (i === 3 && !dye ? 0.88 : 1);
      return [shade(sheet ? C.white : C.shirt, k), 0, 0.5 - q / (PI * 2), paintRow(p.y)];
    }, { loop: !sheet, from: PI, limit: (c, d) => min(0.24, wall / max(0.05, abs(d.x))) });

    // Tay áo
    const dark = tint(look.shirt, 0.8);
    if (!bareArm) for (const s of [-1, 1]) {
      const N = V(s * ca, sa, 0), list = [], steps = long ? 25 : 13;
      for (let i = 0; i <= steps; i++) list.push([along(s, mix(-0.035, sleeveEnd, i / steps)), N, Z]);
      list.push([along(s, sleeveEnd + 0.002), N, Z, undefined, -0.004], [along(s, sleeveEnd - 0.004), N, Z, undefined, -0.013]);
      wrap(woven ? sheet : out, shirt, list, 18, (p, n, i, j, q) => {
        const t = mix(-0.035, sleeveEnd, i / steps), last = i > steps, k = last ? (i === steps + 1 ? 0.6 : 0.3) : dim(p, n);
        const band = look.jersey ? t > sleeveEnd - 0.016 && C.trim : ["polo", "hoodie", "sweater", "jacket"].includes(top) || (long && top === "shirt") ? t > sleeveEnd - (long ? 0.034 : 0.017) && dark : null;
        return [shade(woven ? C.white : band || C.shirt, k * (woven && t > sleeveEnd - 0.03 && long ? 0.85 : 1)), 0, (q / (PI * 2)) * 0.36, 0.3 + 0.4 * (1 - i / steps)];
      }, { far: 0.1, loop: !woven });
    }

    // Viền nách: áo ghi lê và áo ba lỗ có đường may bao quanh lỗ tay
    if (look.vest || bareArm || woven) for (const s of [-1, 1]) {
      const pts = Array.from({ length: 21 }, (_, i) => { const q = (i / 20) * PI * 2, a = sin(q), b = cos(q), r = min(0.082, reach(worn, s * wall, 0.375, 0, 0, a, b, 0.1)) - 0.001; return V(s * wall, 0.375 + a * r, b * r); });
      out.strand(pts, () => (woven ? 0.0034 : 0.0062), () => (woven ? 0.0036 : 0.0052), (k, p) => V(s, 0.2, 0), shade(new THREE.Color(look.vest ?? look.shirt), 0.8).clone(), 0, undefined, { rows: 34, sides: 6 });
    }

    // ---------- Tay, bàn tay ----------
    for (const [i, s] of [-1, 1].entries()) {
      const N = V(s * ca, sa, 0), from = bareArm ? -0.03 : sleeveEnd - 0.05, list = [], steps = Math.max(4, Math.round((0.445 - from) / 0.02));
      for (let k = 0; k <= steps; k++) list.push([along(s, mix(from, 0.445, k / steps)), N, Z]);
      wrap(out, bareArm ? (x, y, z) => join(limbs[i](x, y, z), trunk(-0.004)(x, y, z), 0.04) : limbs[i], list, 14, (p, n, k) => { const t = mix(from, 0.445, k / steps); return [shade(tone.lerpColors(C.skin, hot, bell(t - 0.25, 0.025) * 0.8).clone(), dim(p, n)), 0.26]; }, { far: 0.07 });
      const hand = [];
      for (let k = 0; k <= 9; k++) hand.push([along(s, mix(0.428, 0.5, k / 9)), N, Z]);
      hand.push([along(s, 0.503), N, Z, undefined, -0.006]);
      wrap(out, palms[i], hand, 14, (p, n, k) => [shade(tone.lerpColors(C.skin, hot, k / 14).clone(), 1), 0.26, 0, 0, FORE + i], { far: 0.05 });
      // Ngón tay cong vô phía lòng bàn tay. Đang cầm đồ thì cong nhiều
      const fist = look.thumbUp && s > 0, bend = fist ? [1.25, 1.35, 1] : grip.includes(i) ? [0.5, 0.75, 0.6] : [0.16, 0.3, 0.26], round = (r) => (k) => r * (k > 0.86 ? sqrt(max(0, 1 - ((k - 0.86) / 0.14) ** 2)) : 1.04 - 0.12 * k);
      const finger = (t, u, z, lens, dz, turn, r) => {
        let a = turn[0] * 0.5;
        const pts = [V(t - 0.012, u, z)];
        lens.forEach((l, k) => { const q = pts.at(-1); pts.push(V(q.x + cos(a) * l * size, q.y - sin(a) * l * size, q.z + dz * l)); a += turn[k + 1] ?? 0; });
        out.strand(pts.map((q) => along(s, q.x, q.y, q.z)), round(r), round(r), () => N, (k) => tone.lerpColors(C.skin, hot, k * 0.9), 0.26, FORE + i, { rows: 9, sides: 7 });
      };
      [[0.0225, 0.95], [0.0077, 1.06], [-0.0072, 1], [-0.0215, 0.82]].forEach(([z, l], k) => finger(0.496 - abs(k - 1.2) * 0.0022, 0, z * size, [0.03 * l, 0.02 * l, 0.017 * l], (1.2 - k) * 0.07, bend, 0.0079 * size));
      if (fist) finger(0.462, -0.004, 0.024, [0.012, 0.03, 0.024], 1.25, [0, -0.1, -0.2], 0.0098);
      else finger(0.455, -0.006, 0.026 * size, [0.024, 0.022, 0.018], 0.62, grip.includes(i) ? [0.7, 0.5, 0.3] : [0.3, 0.12, 0.1], 0.0094 * size);
    }

    // ---------- Cổ ----------
    const throat = she || kid ? [0.047, 0.041] : [0.053, 0.047], neck = rod(0, 0.42, -0.004, 0, 0.64, 0.004, throat[0], throat[1]);
    wrap(out, neck, [0.45, 0.48, 0.5, 0.52, 0.54, 0.56, 0.58, 0.6, 0.62].map((y) => [V(0, y, 0), X, Z]), 18, (p, n) => [shade(C.skin, 0.62 + 0.38 * fade(0.585, 0.5, p.y) * dim(p, n, 0.25)), 0.26]);

    // ---------- Quần ----------
    const naked = look.bare, cuffY = look.shorts ? -0.36 : -0.728;
    if (top !== "dress") {
      const waist = [];
      for (let y = 0.03; y > -0.125; y -= 0.0155) waist.push([V(0, y, 0), X, Z]);
      wrap(out, pants, waist, 32, (p, n) => [shade(C.pants, dim(p, n)), 0.02], { limit: (c, d) => min(0.2, (0.145 * wide) / max(0.05, abs(d.x))) });
    }
    for (const [i, s] of [-1, 1].entries()) {
      const inside = (c, d) => (d.x * s < 0 ? min(0.16, hipX / max(0.02, abs(d.x)) + 0.002) : 0.16);
      if (!naked) {
        const ys = [];
        for (let y = -0.04; y > cuffY + 0.004; y -= y < -0.62 || abs(y + 0.41) < 0.07 ? 0.0125 : 0.022) ys.push(y);
        const list = [...ys.map((y) => [V(s * hipX, y, 0), X, Z]), [V(s * hipX, cuffY, 0), X, Z], [V(s * hipX, cuffY - 0.001, 0), X, Z, undefined, -0.004], [V(s * hipX, cuffY + 0.006, 0), X, Z, undefined, -0.014]];
        wrap(out, pants, list, 20, (p, n, k) => [shade(C.pants, k > ys.length ? 0.4 : dim(p, n) * (k === ys.length - 1 ? 0.86 : 1)), 0.02], { limit: inside });
      }
      if (naked || look.shorts) {
        const ys = [];
        for (let y = naked ? -0.04 : -0.32; y > -0.755; y -= 0.022) ys.push(y);
        const sock = look.feet === "dep" ? -9 : -0.665, sockTone = new THREE.Color("#f4f1ea");
        wrap(out, legs, ys.map((y) => [V(s * hipX, y, 0), X, Z, undefined, y < sock ? 0.004 : 0]), 16, (p, n, k) => (ys[k] < sock ? [shade(sockTone, dim(p, n) * (k % 2 ? 0.93 : 1)), 0] : [shade(tone.lerpColors(C.skin, hot, bell(p.y + 0.42, 0.03) * 0.7).clone(), dim(p, n)), 0.24]), { limit: inside });
      }
      shoe(out, look, s * hipX, FOOT + i, s, wide);
    }

    // ---------- Váy, tà áo dài, tạp dề: vải buông bên ngoài thân ----------
    const drape = (field, from, to, step, { arc = [PI, PI * 2], sides = 40, color = C.shirt, target = out, lift = 0, bone, open = false }) => {
      const list = [];
      for (let y = from; y > to; y -= step) list.push([V(0, y, 0), X, Z, undefined, lift]);
      list.push([V(0, to, 0), X, Z, undefined, lift], [V(0, to + 0.001, 0), X, Z, undefined, lift - 0.005]);
      wrap(target, field, list, sides, (p, n, i, j, q) => [shade(target === sheet ? C.white : color, i === list.length - 1 ? 0.5 : 0.92 + 0.08 * n.y + 0.1 * (dim(p, n) - 0.9)), 0, 0.5 - q / (PI * 2), paintRow(0.3) - (0.02 - p.y) * 1.5, bone], { loop: !open && target !== sheet, from: arc[0], turn: arc[1], far: 0.4 });
    };
    if (top === "dress") {
      const shape = curve([[-0.42, 0.236, 0.205], [-0.3, 0.212, 0.18], [-0.16, 0.18, 0.146], [-0.05, 0.15, 0.112], [0.04, 0.127, 0.094]]);
      const skirt = (x, y, z) => { const [w, d] = shape(y), q = atan2(z, x), wave = fade(0.02, -0.3, y); return (hypot(x / (w * fat), z / (d * fat)) - 1) * d * 0.95 - 0.009 * wave * sin(q * 13 + sin(q * 3) * 1.2); };
      drape(skirt, 0.04, -0.36, 0.02, { sides: 72, target: sheet && woven ? sheet : out });
    }
    if (top === "aodai" && !sit) for (const [k, mid] of [[0, PI / 2], [1, -PI / 2]]) {
      const shape = curve([[-0.7, 0.17, 0.125], [-0.4, 0.162, 0.118], [-0.15, 0.153, 0.112], [0.03, 0.135, 0.1]]);
      const panel = (x, y, z) => { const [w, d] = shape(y), q = atan2(z, x); return (hypot(x / (w * fat), z / (d * fat)) - 1) * d * 0.95 - 0.004 * fade(0, -0.4, y) * sin(q * 9 + y * 6); };
      drape(panel, 0.02, -0.66, 0.03, { arc: [mid - 1.22, 2.44], sides: 22, bone: FLAP + k, open: true, target: sheet ?? out });
    }
    if (look.apron) {
      const A = new THREE.Color(look.apron), wearOn = (x, y, z) => { let d = shirt(x, y, z) - folds(x, y, z) * 0.6; if (y < 0.05) d = join(d, egg(0, -0.12, 0.012, 0.165 * fat, 0.3, 0.128 * fat)(x, y, z), 0.05); return d - 0.007 + 0.003 * sin(atan2(z, x) * 11) * fade(0, -0.2, y); };
      const top0 = 0.35, low = sit ? -0.07 : -0.27, first = out.size, rows = 26, cols = 21, n = V();
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const y = mix(top0, low, r / (rows - 1)), half = mix(0.6, 1.2, fade(0.24, 0.07, y)), q = PI / 2 + mix(-half, half, c / (cols - 1)), d = reach(wearOn, 0, y, 0, cos(q), 0, sin(q), 0.3), edge = r < 2 || r > rows - 3 || c < 1 || c > cols - 2;
        const [x, z] = [cos(q) * d, sin(q) * d];
        slope(wearOn, x, y, z, n);
        out.put(x, y, z, n, shade(A, edge ? 0.8 : 1), 0);
      }
      out.weave(first, rows, cols);
      const on = (x, y, more = 0.004) => V(x, y, 0.3 - touch(wearOn, x, y, 0.3, 0, 0, -1) + more);
      for (const s of [-1, 1]) out.strand([on(s * 0.066, 0.345), on(s * 0.066, 0.4), V(s * 0.06, 0.482, 0.035), V(s * 0.045, 0.5, -0.03)], () => 0.0085, () => 0.0022, () => Z, shade(A, 0.8).clone());
      out.strand([on(-0.055, 0.1, 0.002), on(0, 0.1, 0.002), on(0.055, 0.1, 0.002)], () => 0.026, () => 0.002, () => Z, shade(A, 0.86).clone()); // túi tạp dề
      out.strand([-1.2, -0.6, 0, 0.6, 1.2].map((a) => { const q = PI / 2 - a, d = reach(wearOn, 0, 0.155, 0, cos(q), 0, sin(q), 0.3) + 0.002; return V(cos(q) * d, 0.155, sin(q) * d); }), () => 0.007, () => 0.003, (k, p) => V(p.x, 0, p.z), shade(A, 0.72).clone(), 0, undefined, { rows: 15 });
    }

    // ---------- Cổ áo, nút, cà vạt, dây đeo ----------
    const face3 = (x, y, more = 0.001) => V(x, y, 0.3 - touch(worn, x, y, 0.3, 0, 0, -1) + more); // điểm trên ngực áo
    const S = tint(look.shirt, 1), collar = new THREE.Color(look.jersey && look.jersey.kit !== "mu" ? look.jersey.trim : look.shirt);
    const ringAt = (a, r, y) => V(sin(a) * r, y, cos(a) * r * 0.94 - 0.004); // a = 0 là giữa ngực
    // Miếng vải lượn quanh cổ: mỗi hàng là [bán kính, cao], chạy từ góc a0 tới a1
    const around3 = (rows, a0, a1, color, cols = 27) => {
      const first = out.size, P = rows.map((row) => Array.from({ length: cols }, (_, c) => { const a = mix(a0, a1, c / (cols - 1)), [r, y] = row(a); return ringAt(a, r, y); })), u = V(), v = V(), n = V();
      P.forEach((row, i) => row.forEach((p, c) => {
        u.subVectors(row[min(cols - 1, c + 1)], row[max(0, c - 1)]), v.subVectors(P[min(P.length - 1, i + 1)][c], P[max(0, i - 1)][c]);
        n.crossVectors(u, v).normalize();
        if (n.x * p.x + n.z * p.z + n.y * 0.05 < 0) n.negate();
        out.put(p.x, p.y, p.z, n, typeof color === "function" ? color(i, c) : color, 0, 0, 0, CHEST);
      }));
      out.weave(first, rows.length, cols);
    };
    const onShirt = (a, r) => { const p = ringAt(a, r, 0); return 0.6 - touch(worn, p.x, 0.6, p.z, 0, -1, 0) + 0.004; }; // áo cao tới đâu ở chỗ đó
    const rim = throat[0] + 0.007;
    if (["shirt", "polo", "vest"].includes(top) && !look.blank) {
      // Cổ bẻ: chân cổ đứng ôm sát, lá cổ gập ra, hai đầu nhọn nằm trên ngực
      const open = look.tie ? 0.1 : 0.24, tip = (a) => bell(PI - abs(a - PI) - open - 0.1, 0.32);
      around3([(a) => [rim + 0.002, 0.47], (a) => [rim, 0.497 - tip(a) * 0.012], (a) => [rim + 0.004, 0.502 - tip(a) * 0.012], (a) => [rim + 0.012, 0.497 - tip(a) * 0.012], (a) => { const r = rim + 0.02 + tip(a) * 0.014; return [r, onShirt(a, r) + 0.008]; }, (a) => { const r = rim + 0.027 + tip(a) * 0.034; return [r, onShirt(a, r) + 0.005]; }, (a) => { const r = rim + 0.0265 + tip(a) * 0.034; return [r, onShirt(a, r) - 0.002]; }], open, PI * 2 - open, (i) => shade(S, [0.45, 0.8, 1, 1, 1, 0.97, 0.45][i]).clone(), 45);
    } else if (top === "baba") around3([(a) => [rim + 0.001, 0.47], (a) => [rim + 0.002, 0.494], (a) => [rim + 0.007, 0.495], (a) => [rim + 0.009, onShirt(a, rim + 0.009)]], 0.14, PI * 2 - 0.14, shade(S, 0.9).clone());
    else if (top === "aodai") around3([(a) => [rim, 0.49], (a) => [rim - 0.001, 0.536], (a) => [rim + 0.003, 0.538], (a) => [rim + 0.004, 0.5], (a) => [rim + 0.009, onShirt(a, rim + 0.009)]], 0.05, PI * 2 - 0.05, S);
    else if (top === "hoodie") {
      around3([(a) => [rim + 0.002, 0.485], (a) => [rim + 0.006, 0.525 + 0.012 * fade(1, PI, abs(a - PI) < 3 ? PI - abs(a - PI) : 0)], (a) => { const b = fade(0.6, 2.4, PI - abs(a - PI)); return [rim + 0.022 + b * 0.02, 0.53 + b * 0.008]; }, (a) => { const b = fade(0.6, 2.4, PI - abs(a - PI)); return [rim + 0.036 + b * 0.04, 0.505 - b * 0.014]; }, (a) => { const b = fade(0.6, 2.4, PI - abs(a - PI)), r = rim + 0.034 + b * 0.036; return [r, onShirt(a, r)]; }], 0.06, PI * 2 - 0.06, (i) => shade(S, [0.4, 0.75, 1, 0.95, 0.75][i]).clone(), 35);
    } else if (look.jersey?.kit === "mu") {
      around3([(a) => [rim + 0.001, 0.47], (a) => [rim, 0.5], (a) => [rim + 0.006, 0.503], (a) => { const r = rim + 0.026; return [r, onShirt(a, r) + 0.004]; }], 0.24, PI * 2 - 0.24, S);
      around3([(a) => [rim + 0.0235, onShirt(a, rim + 0.0235) + 0.0075], (a) => { const r = rim + 0.033; return [r, onShirt(a, r) + 0.001]; }], 0.2, PI * 2 - 0.2, C.white);
    } else if (top === "jacket") around3([(a) => [rim + 0.004, 0.465], (a) => [rim + 0.007, 0.512], (a) => [rim + 0.014, 0.514], (a) => { const r = rim + 0.024; return [r, onShirt(a, r)]; }], 0.4, PI * 2 - 0.4, (i) => shade(S, [0.45, 0.9, 1, 0.8][i]).clone());
    else around3([(a) => [rim + 0.002, 0.468], (a) => [rim + 0.004, 0.486], (a) => [rim + 0.01, 0.488], (a) => { const r = rim + 0.0125; return [r, onShirt(a, r)]; }], 0, PI * 2, (i) => shade(collar, [0.5, 0.95, 1, 0.85][i]).clone(), 29);

    const flat = () => Z, strip = (pts, w, h, color, shine = 0) => out.strand(pts, typeof w === "function" ? w : () => w, () => h, flat, color, shine, undefined, { rows: 11 });
    const button = (x, y) => { const p = face3(x, y, 0.001); out.add(People.orb(0.0062, 9), "#f4efe4", People.at(p.x, p.y, p.z, { sz: 0.45 }), 0.4); };
    if (["shirt", "baba"].includes(top) && !look.apron && !look.blank) strip([0.45, 0.4, 0.3, 0.2, 0.1, hem + 0.012].map((y) => face3(0, y)), 0.0105, 0.0016, shade(S, sheet ? 0.92 : 0.96).clone());
    const holes = { shirt: [0.02, 0.11, 0.2, 0.29, 0.38], polo: [0.39, 0.425], baba: [-0.03, 0.05, 0.13, 0.21, 0.29, 0.37, 0.43] }[top];
    if (holes && !look.apron && !look.tie && !look.blank) for (const y of holes) button(0, y);
    if (top === "polo" && !look.blank) strip([0.45, 0.42, 0.375].map((y) => face3(0, y)), 0.013, 0.0018, dark);
    if (top === "shirt" && !look.apron && !look.blank && !look.cloth) strip([0.345, 0.32, 0.292].map((y) => face3(0.066, y)), 0.026, 0.0018, shade(S, 0.93).clone()), strip([0.345, 0.341, 0.337].map((y) => face3(0.066, y, 0.002)), 0.0265, 0.002, shade(S, 0.84).clone());
    if (look.tie) {
      const end = look.vest ? 0.26 : 0.13;
      out.strand([V(0, 0.487, rim + 0.004), V(0, 0.474, rim + 0.012), V(0, 0.456, rim + 0.02)], (k) => 0.013 - k * 0.004, () => 0.007, flat, look.tie, 0.25, CHEST);
      strip([0.46, 0.42, 0.36, 0.3, 0.22, end].filter((y) => y >= end).map((y) => face3(0, y, y > 0.44 ? 0.012 : 0.0045)), (k) => (k > 0.93 ? 0.004 : 0.0075 + k * 0.0135), 0.0026, (k, y) => tint(look.tie, (sin(k * 60) > 0.86 ? 1.5 : 1) * (y < 0 ? 0.7 : 1)), 0.25);
    }
    if (look.scarf) {
      const F = new THREE.Color(look.scarf), knot = V(0.012, 0.462, 0.078);
      out.strand([[0.1, 0.47], [0.9, 0.485], [1.9, 0.505], [PI, 0.515], [4.4, 0.505], [5.4, 0.485], [6.18, 0.47]].map(([a, y]) => ringAt(a, rim + 0.017, y)), (k) => 0.017 + 0.003 * sin(k * 40), () => 0.013, () => V(0, 1, 0), (k, y, x) => shade(F, 0.82 + 0.2 * y), 0, CHEST, { rows: 22, sides: 8 });
      out.add(People.orb(0.017, 10), F, People.at(knot.x, knot.y, knot.z), 0, CHEST);
      for (const [x, y] of [[0.045, 0.36], [-0.012, 0.375]]) out.strand([knot, face3((knot.x + x) / 2, 0.42, 0.008), face3(x, y, 0.006)], (k) => 0.008 + k * 0.014, () => 0.004, flat, (k, y) => shade(F, y > 0 ? 1 : 0.75), 0, CHEST);
    }
    if (look.lanyard) {
      for (const s of [-1, 1]) out.strand([ringAt(s * 1.6, rim + 0.02, 0.488), face3(s * 0.05, 0.42, 0.004), face3(s * 0.025, 0.34, 0.004), face3(0, 0.275, 0.005)], () => 0.0048, () => 0.0012, flat, "#d8453f", 0.1, CHEST, { rows: 12 });
      const p = face3(0, 0.235, 0.008);
      out.add(new THREE.BoxGeometry(0.06, 0.08, 0.005), "#ffffff", People.at(p.x, p.y, p.z), 0.5, CHEST), out.add(new THREE.BoxGeometry(0.0602, 0.02, 0.0056), "#2f7ab8", People.at(p.x, p.y + 0.028, p.z), 0.5, CHEST);
      out.add(new THREE.BoxGeometry(0.02, 0.026, 0.0058), "#c9b9a6", People.at(p.x - 0.015, p.y - 0.004, p.z), 0.2, CHEST);
      for (const [k, w] of [[0.004, 0.022], [-0.006, 0.022], [-0.026, 0.044]]) out.add(new THREE.BoxGeometry(w, 0.003, 0.0058), "#8b8f96", People.at(p.x + (w > 0.03 ? 0 : 0.014), p.y + k, p.z), 0, CHEST);
    }
    if (look.bag) {
      const B = new THREE.Color(look.bag);
      const around4 = [[-0.095, 0.47, 0.012], [-0.075, 0.43, 0], [-0.02, 0.33, 0], [0.06, 0.2, 0]].map(([a, b], i) => (i ? face3(a, b, 0.005) : V(-0.095, onShirt(-1.4, 0.095) + 0.002, 0)));
      // Dò từ giữa người ra: eo thon cỡ nào quai cũng nằm sát áo. q: 0 là bên hông, âm là sau lưng
      const side = (q, b) => { const d = reach(shirt, 0, b, 0, cos(q), 0, sin(q), 0.3) + 0.005; return V(cos(q) * d, b, sin(q) * d); };
      const path = [...around4, side(0.75, 0.08), V(0.178 * fat, -0.01, 0.02), side(-0.75, 0.08), side(-1.2, 0.23), side(-1.95, 0.36), side(-2.3, 0.43), V(-0.095, onShirt(-1.4, 0.095) + 0.002, 0)];
      out.strand(path, () => 0.0085, () => 0.0024, (k, p) => V(p.x, 0.2 * (p.y > 0.44 ? 5 : 0), p.z), tint(look.bag, 0.85), 0.2, undefined, { rows: 44 });
      const box = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) for (const ax of ["X", "Y", "Z"]) p[`set${ax}`](i, Math.sign(p[`get${ax}`](i)) * abs(p[`get${ax}`](i)) ** 0.55); g.computeVertexNormals(); return g; };
      const pouch = (sx, sy, sz, at) => box(new THREE.SphereGeometry(1, 18, 14)).applyMatrix4(People.at(...at, { sx, sy, sz, rz: 0.08 }));
      const px = 0.2 * fat;
      out.add(pouch(0.03, 0.066, 0.086, [px, -0.07, 0.02]), B, null, 0.25, HIPS), out.add(pouch(0.033, 0.04, 0.089, [px + 0.002, -0.038, 0.02]), tint(look.bag, 0.84), null, 0.25, HIPS), out.add(People.orb(0.0075, 8), "#e0b34c", People.at(px + 0.037, -0.072, 0.02), 0.9, HIPS);
    }
    if (look.backpack) {
      const B = new THREE.Color(look.backpack), deep = tint(look.backpack, 0.7), sack = (x, y, z) => { const a = x / 0.115, b = (y - 0.24) / 0.165, c = (z + 0.185) / 0.068; return ((a ** 4 + b ** 4 + c ** 4) ** 0.25 - 1) * 0.068 + 0.0025 * sin(y * 60 + x * 20) * bell(y - 0.2, 0.1); };
      const rows = Array.from({ length: 17 }, (_, i) => { const e = mix(-1.45, 1.45, i / 16); return [V(0, 0.24, -0.185), X, Z, V(0, Math.tan(e), 0)]; });
      wrap(out, sack, rows, 28, (p, n) => [shade(abs(p.y - 0.33 + p.z * 0.05) < 0.007 ? deep : B, 0.86 + 0.14 * n.y), 0.12, 0, 0, CHEST], { far: 0.3 });
      const pocket = (x, y, z) => { const a = x / 0.078, b = (y - 0.17) / 0.062, c = (z + 0.246) / 0.024; return ((a ** 4 + b ** 4 + c ** 4) ** 0.25 - 1) * 0.024; };
      wrap(out, pocket, Array.from({ length: 11 }, (_, i) => [V(0, 0.17, -0.246), X, Z, V(0, Math.tan(mix(-1.45, 1.45, i / 10)), 0)]), 22, (p, n) => [shade(abs(p.y - 0.212) < 0.006 ? C.white : deep, 0.9 + 0.1 * n.y), 0.12, 0, 0, CHEST], { far: 0.2 });
      for (const s of [-1, 1]) out.strand([V(s * 0.07, 0.4, -0.13), V(s * 0.078, onShirt(s * 1.7, 0.08) + 0.003, -0.01), face3(s * 0.082, 0.42, 0.005), face3(s * 0.086, 0.32, 0.005), face3(s * 0.1, 0.2, 0.004), V(s * 0.15 * fat, 0.13, -0.02), V(s * 0.095, 0.1, -0.13)], () => 0.0155, () => 0.0045, (k, p) => V(p.x * 0.4, p.y > 0.43 ? 0.4 : 0, p.z + 0.02), deep, 0.08, CHEST, { rows: 24 });
      out.strand([V(-0.022, 0.4, -0.185), V(-0.014, 0.432, -0.185), V(0.014, 0.432, -0.185), V(0.022, 0.4, -0.185)], () => 0.005, () => 0.007, () => V(0, 1, 0), deep, 0, CHEST);
    }
    // Sọc trên vai áo đấu: dải vải mỏng chạy từ cổ xuống hết tay áo
    if (look.jersey?.stripes) for (const s of [-1, 1]) for (let i = 0; i < look.jersey.stripes; i++) {
      const z = (i - (look.jersey.stripes - 1) / 2) * 0.0175, N = V(s * ca, sa, 0), pts = [];
      for (const x of [0.078, 0.1, 0.122]) pts.push(V(s * x, 0.6 - touch(shirt, s * x, 0.6, z, 0, -1, 0) + 0.0012, z));
      for (const t of [0.02, 0.06, 0.1, sleeveEnd - 0.018]) { const c = along(s, t, 0, z), r = reach(shirt, c.x, c.y, c.z, N.x, N.y, 0, 0.1) + 0.0012; pts.push(V(c.x + N.x * r, c.y + N.y * r, z)); }
      out.strand(pts, () => 0.0046, () => 0.0012, () => N, look.jersey.trim, 0, undefined, { rows: 18 });
    }

    return sheet ? [out.pack(), sheet.pack()] : [out.pack()];
  }

  // Gắn vô xương. bones: các khớp do people.js dựng. cloth: chất liệu có tranh
  function make(packs, { bones, cloth }) {
    // Dang tay ra đúng như lúc nặn, ghi lại vị trí xương, rồi thả tay xuống
    const { hips, chest, arms, fore, thighs, shins, feet, head, flaps } = bones, list = [hips, chest, ...arms, ...fore, ...thighs, ...shins, ...feet, head, ...(flaps.length ? flaps : [hips, hips])];
    arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * OUT));
    const root = hips.parent;
    root.updateMatrixWorld(true);
    const bonesNow = new THREE.Skeleton(list), meshes = packs.map((pack, i) => skin(pack, i ? cloth : skinMat));
    for (const m of meshes) {
      hips.add(m), m.updateMatrixWorld(true);
      m.bind(bonesNow, m.matrixWorld);
      m.boundingSphere = new THREE.Sphere(V(0, -0.05, 0), 1.15);
    }
    arms.forEach((a) => (a.rotation.z = 0));
    return meshes;
  }

  // Giày: từng lát cắt từ gót tới mũi. Mỗi lát là hình tròn bẹp đáy
  function shoe(out, look, x0, bone, s, wide) {
    const color = look.feet ?? "#33261f", slipper = color === "dep", first = out.size, tone = new THREE.Color(), n = V();
    const C = new THREE.Color(slipper ? look.skin : color), leather = !slipper && C.r + C.g + C.b < 0.35, sole = new THREE.Color(leather ? "#17130f" : "#eee9dd"), big = mix(1, wide, 0.5) * (look.lash ? 0.92 : 1);
    //            dọc, nửa ngang, cao, lệch ngang (mũi giày hơi chụm vô trong)
    const cut = Sculpt.curve(slipper
      ? [[-0.062, 0.012, 0.03, 0], [-0.05, 0.026, 0.052, 0], [-0.02, 0.031, 0.076, 0], [0.02, 0.033, 0.066, 0], [0.06, 0.037, 0.044, 0], [0.095, 0.041, 0.031, 0], [0.122, 0.036, 0.022, 0]]
      : [[-0.07, 0.018, 0.045, 0], [-0.06, 0.032, 0.072, 0], [-0.025, 0.037, 0.092, 0], [0.012, 0.038, 0.088, 0], [0.045, 0.041, 0.068, 0], [0.085, 0.046, 0.054, 0], [0.12, 0.041, 0.044, 0], [0.142, 0.022, 0.03, 0]]);
    const lift = slipper ? 0.017 : 0, rows = 20, cols = 20, [z0, z1] = slipper ? [-0.062, 0.122] : [-0.07, 0.142];
    const P = [];
    for (let r = 0; r < rows; r++) {
      const k = r / (rows - 1), z = mix(z0, z1, k), [w, h] = cut(z);
      P.push(Array.from({ length: cols }, (_, c) => {
        const q = (c / cols) * PI * 2, a = cos(q), b = sin(q), low = b < 0;
        const shape = low ? [Math.sign(a) * abs(a) ** 0.5, 0] : [Math.sign(a) * abs(a) ** 0.85, b ** 0.9];
        return V(x0 - s * 0.006 * fade(0.04, 0.14, z) + shape[0] * w * big, -0.82 + lift + 0.002 + (low ? 0.004 + b * 0.004 : 0.004 + shape[1] * (h - 0.004)) + fade(0.1, 0.142, z) * 0.006, z * big);
      }));
    }
    const u = V(), v = V(), mid = V();
    P.forEach((row, r) => {
      mid.set(0, 0, 0), row.forEach((p) => mid.add(p)), mid.multiplyScalar(1 / cols);
      row.forEach((p, c) => {
        u.subVectors(row[(c + 1) % cols], row[(c + cols - 1) % cols]), v.subVectors(P[min(rows - 1, r + 1)][c], P[max(0, r - 1)][c]);
        n.crossVectors(u, v).normalize();
        if (n.dot(mid.clone().sub(p)) > 0) n.negate();
        if (r === 0) n.set(0, 0.2, -1).normalize();
        if (r === rows - 1) n.set(0, 0.3, 1).normalize();
        const y = p.y + 0.82, cap = !leather && !slipper && p.z > 0.098 && y > 0.014;
        out.put(p.x, p.y, p.z, n, slipper ? tone.copy(C).multiplyScalar(0.9 + 0.1 * n.y) : y < 0.02 ? tone.copy(sole).multiplyScalar(y < 0.007 ? 0.75 : 1) : tone.copy(C).multiplyScalar((cap ? 1.12 : 1) * (0.88 + 0.12 * n.y)), slipper ? 0.24 : leather ? 0.65 : 0.18, 0, 0, bone);
      });
    });
    out.weave(first, rows, cols, true);
    if (!slipper) {
      // Đế dày viền quanh, lưỡi giày với dây buộc
      const lap = Array.from({ length: 25 }, (_, i) => { const q = (i / 24) * PI * 2, z = mix(z0 + 0.004, z1 - 0.002, 0.5 + 0.5 * cos(q)), [w] = cut(z); return V(x0 - s * 0.006 * fade(0.04, 0.14, z) + Math.sign(sin(q)) * abs(sin(q)) ** 0.25 * (w * 0.97 + 0.002) * big, -0.8085 + fade(0.1, 0.142, z) * 0.005, z * big); });
      out.strand(lap, () => 0.0115, () => 0.0045, (k, p) => V(p.x - x0, 0, p.z - 0.03), sole, 0.1, bone, { rows: 34, sides: 8 });
      const top = (z) => -0.82 + cut(z)[1] + 0.003;
      if (!leather) for (const z of [0.032, 0.047, 0.062, 0.077]) out.strand([V(x0 - 0.02, top(z) - 0.007, z * big), V(x0, top(z) + 0.001, z * big), V(x0 + 0.02, top(z) - 0.007, z * big)], () => 0.0034, () => 0.0026, () => V(0, 1, 0), C.r + C.g + C.b > 1.5 ? "#c8c2b4" : "#f6f3ea", 0, bone, { rows: 6, sides: 5 });
      out.add(new THREE.TorusGeometry(0.036, 0.0065, 7, 18).applyMatrix4(People.at(x0, -0.735, -0.006 * big, { rx: PI / 2 - 0.16, sx: big, sy: big * 1.05 })), tint(color === "#33261f" ? color : C, 0.8), null, 0.1, bone);
    } else {
      // Năm ngón chân, đế dép với quai chữ V
      [[0.022, 0.126, 0.0125], [0.0075, 0.133, 0.0092], [-0.0055, 0.129, 0.0086], [-0.0175, 0.121, 0.0082], [-0.0285, 0.11, 0.0078]].forEach(([x, z, r]) => out.add(People.orb(r, 9), look.skin, People.at(x0 - s * x * big, -0.82 + lift + r * 0.95, z * big, { sz: 1.5 }), 0.24, bone));
      const plate = [];
      for (let i = 0; i <= 12; i++) plate.push(V(x0, -0.82 + 0.0095, mix(-0.07, 0.146, i / 12) * big));
      out.strand(plate, (k) => (0.034 + 0.011 * k) * big * sqrt(max(0.02, 1 - abs(2 * k - 1) ** 6)), () => 0.0088, () => V(0, 1, 0), (k, y) => tone.set(y > 0.3 ? "#3a78cf" : "#f3f1ea"), 0.1, bone, { rows: 26, sides: 12 });
      for (const k of [-1, 1]) out.strand([V(x0 - s * 0.012, -0.792, 0.102), V(x0 + k * 0.02 - s * 0.006, -0.766, 0.066), V(x0 + k * 0.034, -0.792, 0.02)], (q) => 0.0065 + q * 0.004, () => 0.0036, (q, p) => V(p.x - x0, 0.03, 0.01), "#1f4a8a", 0.3, bone, { rows: 9 });
    }
  }

  return { mold, make };
})();
