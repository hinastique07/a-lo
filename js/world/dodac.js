"use strict";
// Đồ đạc bày thêm cho mấy khoảng sân còn trống: kho hàng, gầm cầu, sân ký túc xá, sân ván, bến xe.
// Mỗi khu là một hàm, khu nào dựng thì gọi hàm đó, để đứng xa thì cả khu cùng được ẩn đi.

function buildDoDac({ kit, sign, H, bench, stool, plant, motorbike, thing }) {
  const { M, dye, paint } = Scenery, { box, tube, ball, rod, add, place, leaves, wall } = kit, { put, carton, parcel, ART, PAPER, plane } = Goods, { soft, cyl, lathe, ring, pipe } = Goods.kit;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const c = (q) => dye("matte", q), gloss = (q) => dye("gloss", q), cloth = (q) => dye("cloth", q);
  const BRIGHT = ["#d8453f", "#2f78c4", "#eab63a", "#48a35b", "#8d5bb0", "#e07b2c"];
  const tag = (F, lines, u, y, d, w, h, bg, fg = "#ffffff") => F.sign(lines, u, y, d, w, h, { bg, fg, lit: false, frame: false });

  // ---------- Món dùng nhiều nơi ----------

  // Bánh xe lăn theo d: vỏ, niềng, căm
  function wheel(F, u, y, d, r) {
    F.add(M.than, new THREE.TorusGeometry(r, r * 0.16, 10, 26), u, y, d, 0, PI / 2), F.add(M.inox, new THREE.TorusGeometry(r * 0.84, 0.012, 6, 26), u, y, d, 0, PI / 2), F.add(M.inox, new THREE.CylinderGeometry(0.035, 0.035, 0.09, 12), u, y, d, 0, 0, PI / 2);
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; F.rod(M.inox, [u, y, d], [u, y + Math.sin(a) * r * 0.84, d + Math.cos(a) * r * 0.84], 0.005, 4); }
  }
  // Xe ba gác: xe máy kéo thùng sau. load(F) xếp đồ lên sàn thùng cao 0.62, thùng rộng 1.2 dài 1.7
  function bagac(x, z, f, color, load) {
    const F = H.frame(x, z, f), blue = gloss("#2f5fa8");
    motorbike(...[F.P(0, 0, 1.25)].map(([a, , b]) => [a, b])[0], color, f, 0, kit);
    F.box(M.goSang, 0, 0.56, -0.6, 1.2, 0.06, 1.7), F.box(blue, 0, 0.48, -0.6, 1.24, 0.08, 1.74), F.rod(M.sat, [0, 0.46, 0.2], [0, 0.46, 0.75], 0.03, 8);
    for (const s of [-1, 1]) { wheel(F, s * 0.7, 0.34, -0.75, 0.33), F.box(blue, s * 0.7, 0.7, -0.75, 0.16, 0.03, 0.8); for (const d of [-1.42, 0.22]) F.rod(blue, [s * 0.59, 0.56, d], [s * 0.59, 1, d], 0.02, 8); for (const y of [0.8, 1]) F.rod(blue, [s * 0.59, y, -1.42], [s * 0.59, y, 0.22], 0.014, 6); }
    F.rod(blue, [-0.59, 1, 0.22], [0.59, 1, 0.22], 0.014, 6), F.rod(M.sat, [0, 0.03, -0.75], [0, 0.34, -0.75], 0.02, 6), F.rod(M.sat, [-0.66, 0.34, -0.75], [0.66, 0.34, -0.75], 0.022, 8);
    tag(F, [["417 GÁC", 1]], 0, 0.44, -1.49, 0.3, 0.12, "#f6f4ec", "#25272a"), F.wall(0, 0, -0.6, 1.5, 1.2, 1.8), load(F);
  }
  // Sọt nhựa có khe, đựng trái cây tròn
  function crate(F, u, y, d, color, fruit) {
    const m = gloss(color);
    F.box(m, u, y, d, 0.5, 0.03, 0.36);
    for (const s of [-1, 1]) for (const h of [0.03, 0.115, 0.2]) F.box(m, u, y + h, d + s * 0.17, 0.5, 0.05, 0.02), F.box(m, u + s * 0.24, y + h, d, 0.02, 0.05, 0.36);
    for (const a of [-1, 1]) for (const b of [-1, 1]) F.box(m, u + a * 0.235, y, d + b * 0.165, 0.035, 0.26, 0.035);
    if (fruit) for (let i = 0; i < 15; i++) F.ball(gloss(fruit), u - 0.18 + (i % 5) * 0.09, y + 0.2 + ((i * 7) % 3) * 0.014, d - 0.1 + Math.floor(i / 5) * 0.1, 0.053);
  }
  // Dù che lớn cắm trên đế bê tông
  function parasol(x, z, a, b, r = 1.35, high = 2.35) {
    tube(M.beTong, x, 0, z, 0.24, 0.27, 0.1, { sides: 24 }), rod(M.trangVoi, [x, 0.1, z], [x, high, z], 0.024, 8);
    for (let i = 0; i < 8; i++) for (const s of [1, -1]) add(cloth(i % 2 ? a : b), new THREE.ConeGeometry(r, 0.46, 3, 1, true, (i * PI) / 4, PI / 4).scale(s === 1 ? 1 : 0.995, 1, s === 1 ? 1 : 0.995), place(x, high - (s < 0 ? 0.012 : 0), z));
    for (let i = 0; i < 8; i++) { const q = (i * PI) / 4; rod(M.inox, [x, high - 0.02, z], [x + Math.sin(q) * r * 0.97, high - 0.24, z + Math.cos(q) * r * 0.97], 0.006, 4); }
    ball(M.trang, x, high + 0.25, z, 0.035), wall(x, 0, z, 0.3, 2, 0.3);
  }
  // Vali kéo: thân gân, tay kéo, bốn bánh
  const suitcase = (w, h, color) => [[gloss(color), soft(w, h, 0.22, 0, 0.05, 0)], ...[-0.3, -0.1, 0.1, 0.3].map((k) => [gloss(color), soft(0.022, h * 0.9, 0.24, w * k, 0.05 + h * 0.05, 0)]), ...[-1, 1].flatMap((s) => [[M.inox, cyl(0.009, 0.009, 0.3, s * w * 0.24, h + 0.05, -0.06, 8)], [M.than, cyl(0.028, 0.028, 0.03, 0, -0.015, 0, 12).rotateZ(PI / 2).translate(s * w * 0.38, 0.028, 0.06)], [M.than, cyl(0.028, 0.028, 0.03, 0, -0.015, 0, 12).rotateZ(PI / 2).translate(s * w * 0.38, 0.028, -0.06)]]), [M.than, soft(w * 0.6, 0.03, 0.035, 0, h + 0.34, -0.06)], [M.than, soft(w * 0.3, 0.025, 0.04, 0, h + 0.05, 0.03)]];
  // Nón giao thông
  const cone = (x, z) => { box(M.than, x, 0, z, 0.34, 0.03, 0.34), tube(gloss("#e8642c"), x, 0.03, z, 0.03, 0.13, 0.5, { sides: 20 }), tube(M.trang, x, 0.2, z, 0.085, 0.108, 0.1, { sides: 20 }), wall(x, 0, z, 0.3, 0.5, 0.3); };
  // Chồng vỏ xe
  const tires = (x, z, n, r = 0.3) => { for (let i = 0; i < n; i++) add(M.than, new THREE.TorusGeometry(r, r * 0.34, 12, 28), place(x + ((i * 7) % 3 - 1) * 0.02, r * 0.34 + i * r * 0.64, z + ((i * 5) % 3 - 1) * 0.02, PI / 2)); wall(x, 0, z, r * 2.6, n * r * 0.66, r * 2.6); };
  const shelf = (F, u, d, w, rows, m, deep = 0.36) => { for (const s of [-1, 1]) for (const q of [-1, 1]) F.box(M.sat, u + (s * w) / 2, 0, d + (q * deep) / 2, 0.035, rows[rows.length - 1] + 0.04, 0.035); for (const y of rows) F.box(m, u, y, d, w + 0.04, 0.03, deep + 0.03); };
  // Gà mái: thân, đuôi xòe, mào, mỏ, chân. peck: cúi mổ thóc
  function hen(x, z, turn, color, peck, s = 1) {
    const F = H.frame(x, z, turn), m = cloth(color), orb = (mat, u, y, d, a, b, e, rx = 0) => F.add(mat, new THREE.SphereGeometry(1, 16, 12).scale(a * s, b * s, e * s), u * s, y * s, d * s, rx), hy = peck ? 0.13 : 0.37, hd = peck ? 0.25 : 0.15;
    orb(m, 0, 0.2, 0, 0.1, 0.1, 0.14, peck ? 0.25 : -0.15), orb(m, 0, (hy + 0.24) / 2, (hd + 0.1) / 2 + 0.02, 0.05, 0.085, 0.06, peck ? 1 : 0.2), orb(m, 0, hy, hd, 0.046, 0.048, 0.05);
    for (const a of [-0.3, 0, 0.3]) F.add(m, new THREE.SphereGeometry(1, 10, 8).scale(0.022 * s, 0.085 * s, 0.05 * s), a * 0.1 * s, 0.29 * s, -0.14 * s, -0.5, 0, a);
    for (const e of [-1, 1]) orb(m, e * 0.088, 0.2, -0.01, 0.03, 0.062, 0.095), orb(M.than, e * 0.042, hy + 0.012, hd + 0.016, 0.007, 0.007, 0.007), F.rod(M.cam, [e * 0.035 * s, 0.11 * s, 0], [e * 0.035 * s, 0.006, 0.005], 0.006 * s, 5), [-0.03, 0, 0.03].forEach((t) => F.rod(M.cam, [e * 0.035 * s, 0.006, 0.005], [(e * 0.035 + t) * s, 0.006, 0.05 * s], 0.005 * s, 4));
    for (const q of [-0.022, 0, 0.022]) orb(M.do, 0, hy + 0.05, hd + q, 0.008, 0.018, 0.013);
    F.add(M.cam, new THREE.ConeGeometry(0.014 * s, 0.04 * s, 8), 0, (hy - 0.006) * s, (hd + 0.06) * s, PI / 2);
  }

  // ---------- Kho Giao Lẹ 417: góc hàng cồng kềnh, tủ nhận hàng, xe ba gác ----------

  function kho() {
    const red = gloss("#d8352b"), blue = gloss("#2f5fa8"), film = dye("gloss", "#cfe3ee");
    // Góc hàng cồng kềnh, dựa tường phía bắc
    const B = H.frame(39.6, 58.72, SOUTH);
    tag(B, [["HÀNG CỒNG KỀNH", 1.1], ["ai đặt thì tự nhớ giùm", 0.7]], 0, 2.62, 0.06, 1.7, 0.4, "#eab63a", "#25272a");
    put(B, carton(0.72, 1.62, 0.66, 1), -1.3, 0, 0.5, 0.03), tag(B, [["TỦ LẠNH", 1.2], ["dựng đứng", 0.8]], -1.42, 1.28, 0.842, 0.36, 0.2, "#fff6dc", "#25272a");
    put(B, carton(1.15, 0.76, 0.2, 2), -0.3, 0, 0.28, -0.04), tag(B, [["TI VI", 1]], -0.5, 0.42, 0.392, 0.3, 0.12, "#25272a");
    for (let i = 0; i < 3; i++) B.add(cloth(["#a8442c", "#3f6f8f", "#c9a24a"][i]), new THREE.CylinderGeometry(0.1, 0.1, 1.5, 20), 0.5 + i * 0.16, 0.76, 0.24 + (i % 2) * 0.06, -0.06), B.add(M.kem, new THREE.CylinderGeometry(0.052, 0.052, 1.52, 14), 0.5 + i * 0.16, 0.76, 0.24 + (i % 2) * 0.06, -0.06), B.rod(M.trang, [0.4 + i * 0.16, 0.5, 0.34], [0.6 + i * 0.16, 0.5, 0.34], 0.006, 4); // thảm cuộn
    B.wall(-0.25, 0, 0.42, 2.9, 1.6, 0.8);
    // Gấu bông khổng lồ ngồi trong bao kiếng, chưa ai nhận
    const bear = cloth("#b9814f"), cream = cloth("#ecd9b8"), orb = (m, u, y, d, a, b = a, e = a, rz = 0) => B.add(m, new THREE.SphereGeometry(1, 26, 18).scale(a, b, e), u, y, d, 0, 0, rz), g = -0.15;
    B.box(M.goSang, g, 0, 1.05, 0.9, 0.08, 0.7), orb(bear, g, 0.4, 1.02, 0.3, 0.33, 0.27), orb(cream, g, 0.38, 1.18, 0.19, 0.23, 0.13), orb(bear, g, 0.86, 1.05, 0.235, 0.215, 0.21), orb(cream, g, 0.81, 1.235, 0.095, 0.075, 0.06), orb(M.than, g, 0.845, 1.296, 0.03, 0.022, 0.018);
    for (const s of [-1, 1]) orb(bear, g + s * 0.19, 1.04, 1.03, 0.085, 0.085, 0.05), orb(cream, g + s * 0.19, 1.04, 1.065, 0.05, 0.05, 0.03), orb(M.than, g + s * 0.085, 0.91, 1.238, 0.022), orb(M.trang, g + s * 0.079, 0.918, 1.257, 0.007), orb(bear, g + s * 0.3, 0.5, 1.13, 0.09, 0.2, 0.1, s * 0.7), orb(bear, g + s * 0.24, 0.18, 1.32, 0.115, 0.11, 0.2), orb(cream, g + s * 0.24, 0.18, 1.512, 0.07, 0.07, 0.02);
    for (const s of [-1, 1]) B.add(red, new THREE.ConeGeometry(0.06, 0.13, 14), g + s * 0.07, 0.665, 1.26, 0, 0, s * PI / 2); B.ball(red, g, 0.665, 1.27, 0.032);
    B.wall(g, 0, 1.1, 0.9, 1, 0.8);
    thing("Ôm gấu bông chưa ai nhận", [39.6 + g, 0.1, 59.82], [0.86, 1.05, 0.8], "gaubong");
    tag(B, [["NGƯỜI NHẬN:", 0.8], ["không ghi tên", 1]], g, 0.4, 1.322, 0.26, 0.13, "#fff6dc", "#8a1f22");

    // Trong kho: quạt đứng, nước uống, thùng rác, chổi, nón bảo hộ, màng xốp hơi, thùng xếp phẳng
    const K = H.frame(41.34, 65.4, WEST_), [fu, fd] = [-2.14, 3.55];
    K.tube(M.than, fu, 0, fd, 0.17, 0.19, 0.04, { sides: 26 }), K.rod(M.inox, [fu, 0.04, fd], [fu, 1.36, fd], 0.016, 8), K.add(M.trang, new THREE.SphereGeometry(0.08, 16, 12), fu, 1.38, fd - 0.05), K.add(blue, new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16), fu, 1.38, fd + 0.06, PI / 2);
    for (let i = 0; i < 3; i++) K.add(dye("gloss", "#6fa8d8"), new THREE.SphereGeometry(1, 14, 8).scale(0.055, 0.12, 0.008), fu + Math.sin(i * 2.094) * 0.1, 1.38 + Math.cos(i * 2.094) * 0.1, fd + 0.05, 0, 0.3, -i * 2.094);
    for (const q of [0.02, 0.1]) K.add(M.inox, new THREE.TorusGeometry(0.22, 0.007, 6, 32), fu, 1.38, fd + q); for (const r of [0.07, 0.14]) K.add(M.inox, new THREE.TorusGeometry(r, 0.004, 5, 28), fu, 1.38, fd + 0.115);
    for (let i = 0; i < 18; i++) { const a = (i * PI) / 9; K.rod(M.inox, [fu, 1.38, fd + 0.12], [fu + Math.cos(a) * 0.22, 1.38 + Math.sin(a) * 0.22, fd + 0.06], 0.0028, 4); }
    K.wall(fu, 0, fd, 0.36, 1.5, 0.36);
    const w = 4.52; // dãy đồ sát đầu kệ phía nam
    K.box(M.trang, w - 0.02, 0, 0.5, 0.34, 0.92, 0.34), K.box(M.than, w - 0.02, 0.62, 0.676, 0.24, 0.16, 0.01), K.add(dye("gloss", "#7fc0e8"), lathe([[0, 0], [0.05, 0], [0.06, 0.05], [0.135, 0.1], [0.14, 0.34], [0.12, 0.38], [0, 0.38]], 24), w - 0.02, 0.92, 0.5);
    [["#d8453f", -0.05], ["#2f78c4", 0.05]].forEach(([q, a]) => K.box(gloss(q), w - 0.02 + a, 0.8, 0.69, 0.03, 0.05, 0.04)), K.wall(w, 0, 0.5, 0.36, 1.3, 0.36);
    put(K, Goods.bin("#2f8071"), w, 0, 0.92), K.rod(M.goSang, [w + 0.1, 0.18, 1.2], [w + 0.14, 1.45, 1.12], 0.013, 8), K.box(cloth("#d9b25a"), w + 0.09, 0.02, 1.2, 0.26, 0.2, 0.07), K.box(red, w - 0.14, 0.01, 1.25, 0.28, 0.03, 0.24), K.rod(M.than, [w - 0.14, 0.03, 1.14], [w - 0.14, 0.7, 1.12], 0.01, 6);
    // Cột trước: nón giao hàng, áo mưa, bình chữa cháy, lịch. Cột giữa treo bảng giá
    const P = H.frame(35.95, 61, EAST_);
    P.box(M.goSang, 0, 1.58, 0.08, 0.9, 0.1, 0.03); for (let i = 0; i < 3; i++) { const u = -0.3 + i * 0.3; P.rod(M.inox, [u, 1.62, 0.09], [u, 1.64, 0.18], 0.007, 5), P.add([red, gloss("#eab63a"), blue][i], new THREE.SphereGeometry(0.12, 22, 12, 0, PI * 2, 0, PI * 0.56).scale(1, 1, 0.88), u, 1.5, 0.19, PI / 2 - 0.25), P.add(M.than, new THREE.TorusGeometry(0.062, 0.005, 5, 20, PI), u, 1.42, 0.17, 0, 0, PI); }
    const Q = H.frame(35.95, 65.4, WEST_);
    put(Q, Goods.extinguisher(), 0, 0.7, 0.13), Q.box(red, 0, 1.32, 0.07, 0.2, 0.2, 0.01), tag(Q, [["CHỮA", 1], ["CHÁY", 1]], 0, 1.42, 0.078, 0.18, 0.18, "#d8352b");

    // Tủ nhận hàng tự động, có mái, lưng dán thông báo
    const L = H.frame(39, 71.2, SOUTH), n = 7, cw = 0.34;
    L.box(M.than, 0, 0, 0, n * cw + 0.06, 0.08, 0.46), L.box(red, 0, 0.08, 0, n * cw + 0.1, 1.86, 0.5), L.box(M.tonDo, 0, 2.06, 0.1, n * cw + 0.5, 0.04, 0.9, { rx: 0.1 }), L.wall(0, 0, 0, n * cw + 0.1, 2, 0.5);
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * cw;
      if (i === 3) { // cột giữa là màn hình
        L.box(M.than, u, 0.12, 0.255, cw - 0.03, 1.78, 0.02), tag(L, [["NHẬP", 1], ["MÃ", 1.3]], u, 1.4, 0.275, 0.22, 0.26, "#14506e");
        for (let k = 0; k < 12; k++) L.box(M.trang, u - 0.07 + (k % 3) * 0.07, 1.14 - Math.floor(k / 3) * 0.06, 0.27, 0.05, 0.042, 0.012); L.box(M.than, u, 0.72, 0.27, 0.16, 0.03, 0.02), put(L, [[PAPER, plane(ART.nhan, 0.13, 0.086)]], u, 0.52, 0.27);
        continue;
      }
      const cut = i % 2 ? [0.44, 0.44, 0.9] : [0.28, 0.28, 0.4, 0.4, 0.42]; let y = 0.12;
      cut.forEach((h, k) => { const open = i === 5 && k === 1, m = (i + k) % 3 ? M.trang : gloss("#f1d9d2"); if (open) { L.box(M.than, u, y, 0.252, cw - 0.03, h - 0.03, 0.01), L.box(m, u - cw / 2 + 0.02, y, 0.4, 0.018, h - 0.03, 0.3), put(L, carton(0.24, 0.2, 0.1, 3), u, y + 0.01, 0.3); } else L.box(m, u, y, 0.258, cw - 0.03, h - 0.03, 0.022), L.box(M.inox, u + cw * 0.32, y + h * 0.42, 0.274, 0.016, 0.07, 0.014), L.box(blue, u - cw * 0.3, y + h - 0.085, 0.271, 0.06, 0.03, 0.004); y += h; });
    }
    L.sign([["TỦ NHẬN HÀNG", 1.2], ["không ai gọi xin mã của bạn đâu", 0.62]], 0, 2.3, 0.4, 1.9, 0.36, { bg: "#d8352b", fg: "#ffffff", lit: false }), for2(-0.8, 0.8, (u) => L.rod(M.than, [u, 2.02, 0.3], [u, 2.4, 0.36], 0.014, 6));
    thing("Mở ngăn tủ nhận hàng", [39 + 2 * cw, 0.58, 71.57], [0.36, 0.44, 0.34], "tukhoa");
    const back = H.frame(39, 70.94, NORTH); tag(back, [["MÃ NHẬN HÀNG", 1.2], ["chỉ bấm vào tủ, không đọc cho ai", 0.66]], -0.45, 1.35, 0.02, 1.3, 0.5, "#fff1c9", "#8a1f22"), tag(back, [["KIỆN KHÔNG ĐẶT", 1], ["thì không trả tiền", 0.8]], 0.75, 1.3, 0.02, 0.7, 0.42, "#2f6b52");

    // Xe ba gác đầy hàng, thùng giấy ép kiện, pallet trống
    bagac(36.9, 74.3, EAST_, "#2f78c4", (F) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) put(F, carton(0.36 - (r % 2) * 0.03, 0.29, 0.5, i + r * 2), (i % 3 - 1) * 0.37, 0.625 + r * 0.294, -0.95 + Math.floor(i / 3) * 0.55, ((i + r) % 3 - 1) * 0.04); for (const d of [-1, -0.35]) F.rod(M.cam, [-0.58, 1.02, d], [-0.5, 1.53, d], 0.008, 5), F.rod(M.cam, [-0.5, 1.53, d], [0.5, 1.53, d], 0.008, 5), F.rod(M.cam, [0.5, 1.53, d], [0.58, 1.02, d], 0.008, 5); });
    for (const [x, z, k] of [[40.45, 74.6, 0], [40.5, 75.75, 1]]) { for (let i = 0; i < 9; i++) box(c(["#b98a52", "#c89b62", "#a97b48"][(i + k) % 3]), x + ((i * 5) % 3 - 1) * 0.012, i * 0.075, z, 0.9, 0.07, 0.78); for (const d of [-0.2, 0.2]) box(M.xanhNhua, x, 0, z + d, 0.94, 0.69, 0.02); wall(x, 0, z, 0.94, 0.7, 0.8); }
    { const F = H.frame(34.2, 78.6, SOUTH); for (let r = 0; r < 5; r++) { for (const s of [-0.45, 0, 0.45]) F.box(M.goSang, s, r * 0.135, 0, 0.09, 0.085, 1); for (let i = 0; i < 6; i++) F.box(M.goSang, 0, r * 0.135 + 0.085, -0.43 + i * 0.172, 1.06, 0.022, 0.12); } F.wall(0, 0, 0, 1.06, 0.7, 1); }
  }
  const for2 = (a, b, f) => [a, b].forEach(f);

  // ---------- Gầm cầu: chuồng gà, bù nhìn, bi lắc, kệ cây con ----------

  function gam() {
    // Chuồng gà lưới, thóc, máng nước
    const [x, z] = [24.3, 76.5], G = H.frame(x, z, SOUTH), wood = M.goSang, L = 0.85, D = 0.58;
    for (const a of [-1, 1]) for (const b of [-1, 1]) G.box(wood, a * L, 0, b * D, 0.06, 0.95, 0.06);
    for (const y of [0.03, 0.9]) for (const s of [-1, 1]) G.box(wood, 0, y, s * D, L * 2, 0.05, 0.05), G.box(wood, s * L, y, 0, 0.05, 0.05, D * 2);
    for (let i = 1; i < 17; i++) for (const s of [-1, 1]) G.rod(M.inox, [-L + i * 0.1, 0.05, s * D], [-L + i * 0.1, 0.9, s * D], 0.0035, 4); for (let i = 1; i < 12; i++) for (const s of [-1, 1]) G.rod(M.inox, [s * L, 0.05, -D + i * 0.097], [s * L, 0.9, -D + i * 0.097], 0.0035, 4);
    for (let y = 0.15; y < 0.9; y += 0.1) for (const s of [-1, 1]) G.rod(M.inox, [-L, y, s * D], [L, y, s * D], 0.0035, 4), G.rod(M.inox, [s * L, y, -D], [s * L, y, D], 0.0035, 4);
    for (const s of [-1, 1]) G.box(M.tonDo, 0, 1.06, s * 0.33, 1.95, 0.03, 0.76, { rx: s * 0.36 }); G.wall(0, 0, 0, 1.8, 1.2, 1.25);
    G.box(c("#c9a86a"), 0, 0.005, 0, 1.64, 0.03, 1.1), G.box(M.goToi, -0.55, 0.03, -0.3, 0.42, 0.26, 0.36), G.ball(M.trang, -0.6, 0.31, -0.28, 0.035, 1.2), G.ball(M.trang, -0.5, 0.31, -0.32, 0.035, 1.2);
    hen(x - 0.1, z + 0.2, 0.5, "#c98a3e", true), hen(x + 0.35, z - 0.12, -1.1, "#f2ece0", false), hen(x + 0.6, z + 0.28, 2.6, "#7a4a2a", true); for (let i = 0; i < 4; i++) hen(x - 0.42 + i * 0.14, z + 0.36 - (i % 2) * 0.13, i * 1.7, "#f5d257", i % 2 > 0, 0.42);
    G.tube(M.xanhNhua, 0.1, 0.03, 0.42, 0.13, 0.1, 0.05, { sides: 22 });
    thing("Rải thóc cho gà", [x, 0.05, z], [1.6, 0.8, 1.1], "choga");
    tag(G, [["GÀ NHÀ CHỊ DUYÊN", 1.1], ["đẻ theo cảm hứng", 0.75]], 0, 0.72, 0.625, 0.95, 0.24, "#fff6dc", "#5a2a14");

    // Bù nhìn đội nón lá, xe cút kít, bình tưới, cuốc xẻng
    const S = H.frame(15.6, 75.45, EAST_), shirt = cloth("#d9713a"), straw = cloth("#e3c46a");
    S.rod(M.goToi, [0, 0, 0], [0, 1.5, 0], 0.03, 8), S.rod(M.goToi, [-0.62, 1.16, 0], [0.62, 1.16, 0], 0.024, 8), S.box(shirt, 0, 0.72, 0, 0.42, 0.52, 0.2), S.ball(cloth("#e9d3a2"), 0, 1.45, 0, 0.16), S.add(straw, new THREE.ConeGeometry(0.34, 0.24, 28, 1, true), 0, 1.66, 0), S.add(straw, new THREE.ConeGeometry(0.34, 0.24, 28, 1, true).scale(-1, 1, 1), 0, 1.659, 0);
    for (const s of [-1, 1]) { S.add(shirt, new THREE.CylinderGeometry(0.075, 0.1, 0.4, 14), s * 0.36, 1.16, 0, 0, 0, PI / 2); for (let i = 0; i < 6; i++) S.rod(straw, [s * 0.56, 1.16, 0], [s * (0.72 + (i % 3) * 0.02), 1.16 + Math.sin(i) * 0.07, Math.cos(i) * 0.07], 0.007, 4), S.rod(straw, [s * 0.1, 0.72, 0], [s * 0.1 + Math.sin(i * 2) * 0.09, 0.5, Math.cos(i * 2) * 0.09], 0.007, 4); S.ball(M.than, s * 0.055, 1.48, 0.148, 0.018); }
    S.add(M.than, new THREE.TorusGeometry(0.06, 0.008, 6, 16, PI), 0, 1.415, 0.148, 0, 0, PI), S.box(c("#4f9fd0"), 0.1, 0.86, 0.104, 0.13, 0.13, 0.008), S.wall(0, 0, 0, 0.7, 1.5, 0.4);
    thing("Bắt tay bù nhìn", [15.6, 0.5, 75.45], [0.5, 1.3, 1.4], "bunhin");
    const C = H.frame(17.1, 71.1, EAST_);
    C.add(gloss("#48a35b"), new THREE.CylinderGeometry(0.36, 0.22, 0.28, 4, 1, true).rotateY(PI / 4).scale(1, 1, 1.25), 0, 0.5, 0), C.add(gloss("#3b8a4b"), new THREE.CylinderGeometry(0.355, 0.215, 0.28, 4, 1, true).rotateY(PI / 4).scale(-1, 1, 1.25), 0, 0.5, 0), C.box(c("#6f4a30"), 0, 0.37, 0, 0.36, 0.16, 0.46), wheel(C, 0, 0.17, 0.5, 0.16);
    for (const s of [-1, 1]) C.rod(M.goSang, [s * 0.1, 0.2, 0.5], [s * 0.27, 0.56, -0.85], 0.018, 8), C.rod(M.sat, [s * 0.2, 0.36, -0.25], [s * 0.22, 0, -0.32], 0.014, 6); for (let i = 0; i < 4; i++) leaves(M.la, ...C.P((i % 2) * 0.16 - 0.08, 0.6, i * 0.1 - 0.15), 0.1, 0.1, 0.1, 10, 0.16); C.wall(0, 0, -0.1, 0.6, 0.7, 1.4);

    // Bàn bi lắc ngoài trời, mái tôn nhỏ
    const T = H.frame(20.1, 65.6, SOUTH), field = gloss("#3f9a55");
    for (const a of [-1, 1]) for (const b of [-1, 1]) T.box(M.goToi, a * 0.56, 0, b * 0.28, 0.09, 0.72, 0.09);
    T.box(field, 0, 0.72, 0, 1.2, 0.03, 0.66), T.box(M.trang, 0, 0.751, 0, 0.012, 0.002, 0.64), T.add(M.trang, new THREE.TorusGeometry(0.1, 0.006, 4, 28), 0, 0.752, 0, PI / 2);
    for (const s of [-1, 1]) T.box(M.goSang, 0, 0.68, s * 0.345, 1.3, 0.22, 0.04), T.box(M.goSang, s * 0.63, 0.68, 0, 0.04, 0.22, 0.7), T.box(M.than, s * 0.609, 0.752, 0, 0.004, 0.09, 0.22), T.box(M.trang, s * 0.63, 0.9, 0, 0.05, 0.01, 0.3);
    for (let i = 0; i < 6; i++) { const u = -0.5 + i * 0.2, way = i % 2 ? 1 : -1, n = [1, 3, 3, 3, 3, 1][i], m = gloss(i % 2 ? "#2f78c4" : "#d8453f"); T.rod(M.inox, [u, 0.87, -0.5], [u, 0.87, 0.5], 0.008, 8), T.rod(M.than, [u, 0.87, way * 0.5], [u, 0.87, way * 0.6], 0.018, 10); for (let k = 0; k < n; k++) { const d = (k - (n - 1) / 2) * 0.19; T.box(m, u, 0.775, d, 0.03, 0.12, 0.045), T.ball(cloth("#e8b48a"), u, 0.92, d, 0.024); } }
    T.ball(M.trang, 0.08, 0.77, 0.06, 0.018), T.wall(0, 0, 0, 1.3, 0.9, 0.8);
    thing("Xoay bi lắc", [20.1, 0.72, 65.6], [1.2, 0.26, 1.2], "bilac");

    // Lưng dãy tiệm: kệ cây con, phuy nước, đống củi, sọt trái cây
    const W = H.frame(18.95, 58.75, SOUTH);
    shelf(W, 0, 0, 1.25, [0.12, 0.48, 0.84], M.goSang, 0.3);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const u = -0.48 + i * 0.24, y = 0.15 + r * 0.36; W.tube(c(["#a8603c", "#ece9e0", "#4f7fb8"][(i + r) % 3]), u, y, 0, 0.075, 0.055, 0.11, { sides: 16 }), leaves(M.la, ...W.P(u, y + 0.17, 0), 0.07, 0.07, 0.07, 9, 0.1); if ((i + r) % 2) W.ball(c(BRIGHT[(i + r) % 6]), u + 0.02, y + 0.24, 0.03, 0.028); }
    W.wall(0, 0, 0, 1.3, 1, 0.36);
    for (const [px, q] of [[15.6, "#2f78c4"], [16.25, "#2f78c4"]]) { add(gloss(q), lathe([[0, 0], [0.26, 0], [0.27, 0.03], [0.27, 0.27], [0.285, 0.29], [0.27, 0.31], [0.27, 0.57], [0.285, 0.59], [0.27, 0.61], [0.27, 0.86], [0.255, 0.88], [0.255, 0.8], [0, 0.8]], 28), place(px, 0, 58.95)), wall(px, 0, 58.95, 0.55, 0.9, 0.55); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8 - r; i++) add(M.goToi, new THREE.CylinderGeometry(0.075, 0.08, 0.5, 10), place(21.35 + i * 0.16 + r * 0.08, 0.08 + r * 0.138, 58.85, PI / 2)), add(M.goSang, new THREE.CircleGeometry(0.06, 12), place(21.35 + i * 0.16 + r * 0.08, 0.08 + r * 0.138, 59.102)); wall(21.9, 0, 58.85, 1.35, 0.6, 0.52);
    // Diều mắc trên cây
    const V = H.frame(31.5, 76.05, NORTH + 0.3); V.add(cloth("#d8453f"), new THREE.CircleGeometry(0.34, 4), 0, 3.3, 0, 0, 0, 0.2), V.add(cloth("#eab63a"), new THREE.CircleGeometry(0.34, 4), 0, 3.3, -0.004, 0, PI, -0.2); for (let i = 0; i < 6; i++) V.rod(M.trang, [Math.sin(i) * 0.05, 2.98 - i * 0.12, 0], [Math.sin(i + 1) * 0.05, 2.86 - i * 0.12, 0], 0.004, 4), i % 2 && V.box(cloth(BRIGHT[i]), Math.sin(i) * 0.05, 2.95 - i * 0.12, 0, 0.11, 0.045, 0.006);
  }

  // ---------- Sân ký túc xá ----------

  function tro() {
    // Bàn bóng bàn
    const T = H.frame(-29.2, -74.2, EAST_), top = gloss("#1f6a8a");
    T.box(top, 0, 0.73, 0, 2.5, 0.035, 1.35); for (const s of [-1, 1]) T.box(M.trang, 0, 0.766, s * 0.665, 2.5, 0.002, 0.02), T.box(M.trang, s * 1.24, 0.766, 0, 0.02, 0.002, 1.35), T.box(M.sat, s * 0.85, 0.02, 0, 0.05, 0.7, 0.05), T.box(M.sat, s * 0.85, 0, 0, 0.07, 0.04, 1.1), T.box(M.sat, s * 0.85, 0.66, 0, 0.05, 0.06, 1.1), T.rod(M.sat, [0, 0.76, s * 0.74], [0, 0.93, s * 0.74], 0.01, 6);
    T.box(M.trang, 0, 0.766, 0, 2.5, 0.002, 0.01), T.box(M.trang, 0, 0.91, 0, 0.012, 0.02, 1.48); for (let i = 0; i < 30; i++) T.rod(M.than, [0, 0.77, -0.72 + i * 0.0497], [0, 0.915, -0.72 + i * 0.0497], 0.0025, 4); for (let y = 0.79; y < 0.91; y += 0.03) T.rod(M.than, [0, y, -0.73], [0, y, 0.73], 0.0025, 4);
    for (const [u, d, q] of [[-0.95, 0.35, "#c2353c"], [0.9, -0.3, "#25272a"]]) T.add(gloss(q), cyl(0.078, 0.078, 0.012, 0, 0, 0, 24), u, 0.768, d), T.box(M.goSang, u + 0.11, 0.768, d, 0.1, 0.018, 0.026); T.ball(c("#f59a3a"), 0.7, 0.787, 0.2, 0.02), T.wall(0, 0, 0, 2.5, 0.8, 1.35);
    thing("Đánh bóng bàn", [-29.2, 0.7, -74.2], [1.4, 0.3, 2.5], "bongban");

    // Ngày dọn trọ: ba gác chở nệm, quạt, nồi cơm, thùng đồ
    bagac(-26.6, -76.4, WEST_, "#48a35b", (F) => {
      F.box(cloth("#8fb4d6"), -0.5, 0.63, -0.6, 0.18, 0.95, 1.6), [0, 1, 2, 3].forEach((i) => F.box(cloth("#f1efe8"), -0.5, 0.63, -1.2 + i * 0.4, 0.19, 0.95, 0.05)), put(F, carton(0.5, 0.36, 0.42, 1), 0.05, 0.625, -1.1, 0.05), put(F, carton(0.46, 0.32, 0.42, 6), 0.06, 0.988, -1.1, -0.06), put(F, carton(0.5, 0.4, 0.5, 2), 0.04, 0.625, -0.56);
      F.tube(M.trang, 0.06, 1.027, -0.56, 0.15, 0.14, 0.2, { sides: 26 }), F.tube(gloss("#e2607f"), 0.06, 1.227, -0.56, 0.12, 0.155, 0.05, { sides: 26 }), F.ball(M.than, 0.06, 1.29, -0.56, 0.02), put(F, suitcase(0.42, 0.58, "#8d5bb0"), 0.06, 0.62, -0.05), F.tube(c("#a8603c"), 0.44, 0.625, -0.5, 0.1, 0.07, 0.16, { sides: 18 }), leaves(M.la, ...F.P(0.44, 0.95, -0.5), 0.14, 0.18, 0.14, 20, 0.2);
      F.rod(M.cam, [-0.59, 1.02, -0.9], [0.59, 1.34, -0.9], 0.008, 5);
    });

    // Chỗ giặt tay: bệ xi măng, ba vòi, thau, xà bông
    const S = H.frame(-34.1, -60.75, NORTH);
    S.box(M.beTong, 0, 0, 0, 2.7, 0.62, 0.6), S.box(dye("floorTile", "#9cc6cf", 0.4), 0, 0.62, 0, 2.76, 0.05, 0.66), S.box(dye("floorTile", "#dfeaec", 0.4), 0, 0.62, -0.3, 2.76, 0.62, 0.06), S.wall(0, 0, 0, 2.76, 1.2, 0.66);
    for (let i = 0; i < 3; i++) { const u = -0.9 + i * 0.9; S.rod(M.inox, [u, 1, -0.27], [u, 1, -0.12], 0.014, 8), S.rod(M.inox, [u, 1, -0.12], [u, 0.94, -0.1], 0.012, 8), S.box(gloss("#2f78c4"), u, 1.02, -0.19, 0.07, 0.014, 0.02), S.add(gloss(BRIGHT[i]), lathe([[0, 0], [0.15, 0], [0.2, 0.14], [0.215, 0.145], [0.2, 0.15], [0.145, 0.015], [0, 0.015]], 28), u, 0.67, 0.07), S.tube(i % 2 ? cloth("#f1efe8") : dye("gloss", "#bfe3f0"), u, 0.75, 0.07, 0.17, 0.16, 0.02, { sides: 26 }); for (let k = 0; k < 9; k++) S.ball(M.trang, u + Math.cos(k * 2.4) * 0.1, 0.78, 0.07 + Math.sin(k * 2.4) * 0.1, 0.02 + (k % 3) * 0.01); }
    for (let i = 0; i < 2; i++) S.tube(gloss(["#48a35b", "#8d5bb0"][i]), -0.45 + i * 0.9, 0.67, -0.12, 0.035, 0.045, 0.2, { sides: 14 }), S.tube(M.trang, -0.45 + i * 0.9, 0.87, -0.12, 0.015, 0.02, 0.05); S.box(M.goSang, 0.42, 0.67, 0.1, 0.12, 0.03, 0.06);
    tag(S, [["GIẶT XONG XẢ BỆ", 1], ["thau ai nấy nhận", 0.75]], 0, 1.12, -0.262, 0.9, 0.18, "#2f6b52");

    // Hai tấm bạt thanh lý đồ cũ
    for (const [x, q] of [[-16.3, "#2f78c4"], [-13.3, "#d8603f"]]) box(cloth(q), x, 0, -63.5, 2.3, 0.012, 1.5), for2(-1, 1, (s) => box(M.trang, x, 0.012, -63.5 + s * 0.7, 2.3, 0.002, 0.03));
    const A = H.frame(-16.3, -63.5, NORTH), B = H.frame(-13.3, -63.5, NORTH);
    for (let i = 0; i < 9; i++) A.box(gloss(BRIGHT[i % 6]), -0.9 + (i % 3) * 0.02, 0.014 + i * 0.03, -0.35, 0.24, 0.028, 0.17, { ry: ((i * 7) % 5 - 2) * 0.06 }); for (let i = 0; i < 7; i++) A.box(gloss(BRIGHT[(i + 2) % 6]), -0.45 + i * 0.045, 0.014, -0.42, 0.036, 0.22 + (i % 3) * 0.02, 0.16);
    A.tube(M.than, 0.3, 0.014, -0.4, 0.09, 0.1, 0.03, { sides: 20 }), A.rod(M.inox, [0.3, 0.04, -0.4], [0.24, 0.34, -0.42], 0.009, 6), A.rod(M.inox, [0.24, 0.34, -0.42], [0.38, 0.5, -0.36], 0.009, 6), A.add(gloss("#eab63a"), new THREE.ConeGeometry(0.1, 0.13, 20, 1, true), 0.4, 0.46, -0.34, 0.3), A.ball(M.den1, 0.4, 0.43, -0.34, 0.035);
    A.tube(M.trang, 0.8, 0.014, -0.35, 0.14, 0.13, 0.19, { sides: 26 }), A.tube(gloss("#48a35b"), 0.8, 0.204, -0.35, 0.11, 0.145, 0.05, { sides: 26 }), A.ball(M.than, 0.8, 0.26, -0.35, 0.018);
    [["#d8453f", -0.8], ["#25272a", -0.35], ["#f1efe8", 0.1]].forEach(([q, u]) => for2(-1, 1, (s) => (A.box(M.trang, u + s * 0.07, 0.014, 0.3, 0.09, 0.03, 0.25), A.box(cloth(q), u + s * 0.07, 0.044, 0.28, 0.082, 0.06, 0.19)))); A.box(M.than, 0.7, 0.014, 0.25, 0.36, 0.05, 0.24), A.box(M.inox, 0.7, 0.064, 0.25, 0.3, 0.004, 0.14); // đôi giày, cái bếp điện
    // Đàn ghi ta dựng trên chân, gấu bông, chồng dĩa nhạc, quả tạ
    B.add(gloss("#c9813a"), new THREE.SphereGeometry(1, 26, 14).scale(0.2, 0.18, 0.05), -0.7, 0.22, -0.3, -0.2), B.add(gloss("#c9813a"), new THREE.SphereGeometry(1, 26, 14).scale(0.15, 0.14, 0.05), -0.7, 0.44, -0.345, -0.2), B.add(M.than, new THREE.CylinderGeometry(0.05, 0.05, 0.01, 20), -0.7, 0.36, -0.275, PI / 2 - 0.2), B.rod(M.goToi, [-0.7, 0.5, -0.31], [-0.7, 0.98, -0.41], 0.02, 8), B.box(M.goToi, -0.7, 0.96, -0.415, 0.07, 0.14, 0.02, { rx: -0.2 }), for2(-0.02, 0.02, (s) => B.rod(M.trang, [-0.7 + s, 0.24, -0.245], [-0.7 + s, 0.98, -0.4], 0.0015, 3)), B.rod(M.sat, [-0.7, 0.45, -0.42], [-0.7, 0.01, -0.6], 0.012, 6);
    B.box(M.than, -0.05, 0.014, -0.35, 0.34, 0.24, 0.26), B.box(M.inox, -0.05, 0.06, -0.216, 0.28, 0.14, 0.006), for2(-0.12, 0.02, (u) => B.add(M.than, new THREE.TorusGeometry(0.045, 0.01, 6, 20), u, 0.13, -0.21)), B.rod(M.inox, [0.1, 0.25, -0.35], [0.26, 0.56, -0.4], 0.004, 4); // đài
    for2(-1, 1, (s) => B.add(M.sat, new THREE.CylinderGeometry(0.07, 0.07, 0.07, 6), 0.5 + s * 0.1, 0.085, 0.3, 0, 0, PI / 2)), B.rod(M.inox, [0.42, 0.085, 0.3], [0.58, 0.085, 0.3], 0.014, 8); for (let i = 0; i < 5; i++) B.tube(gloss(BRIGHT[i]), -0.85 + i * 0.2, 0.014, 0.35, 0.04, 0.032, 0.095, { sides: 16 }); put(B, Goods.headset("#2f78c4"), 0.8, 0.016, 0.25, 0.4), put(B, carton(0.44, 0.24, 0.34, 2), 0.65, 0.014, -0.35, -0.1);
    for (const [x, t] of [[-16.3, "ĐỒ CŨ"], [-13.3, "GIÁ TÌNH NGHĨA"]]) { const F = H.frame(x + 1.3, -62.9, NORTH); F.box(M.goSang, 0, 0, 0, 0.52, 0.66, 0.04, { rx: -0.16 }), F.sign([[t, 1.1], ["sinh viên bán cho sinh viên", 0.55]], 0, 0.36, 0.04, 0.46, 0.42, { bg: "#25402f", fg: "#fff6dc", lit: false, frame: false }), F.wall(0, 0, 0, 0.52, 0.6, 0.2); }
    for (const x of [-16.3, -13.3]) wall(x, 0, -63.5, 2.1, 0.5, 1.3); stool(-14.2, -62.4, M.do), stool(-14.5, -64.6, M.xanhNhua);
    thing("Lục đồ thanh lý", [-16.3, 0.05, -63.15], [1.9, 0.5, 0.5], "thanhly");

    // Bàn gỗ có dù, dây đèn, rau trồng thùng xốp dọc tường
    for (const [x, z, a] of [[-31.6, -69, "#d8453f"], [-25, -62.8, "#2f78c4"]]) {
      parasol(x, z, a, "#fff6dc"); for (let i = 0; i < 5; i++) box(M.goSang, x, 0.7, z - 0.32 + i * 0.16, 1.5, 0.035, 0.145); for2(-1, 1, (s) => (box(M.goSang, x, 0.42, z + s * 0.68, 1.5, 0.04, 0.26), box(M.goToi, x + s * 0.52, 0, z, 0.07, 0.7, 0.07, { rx: 0 }), box(M.goToi, x + s * 0.52, 0.34, z, 0.07, 0.07, 1.5), for2(-1, 1, (q) => box(M.goToi, x + s * 0.52, 0, z + q * 0.62, 0.07, 0.42, 0.07)))), wall(x, 0, z, 1.5, 0.72, 1.6);
      const F = H.frame(x, z, SOUTH); put(F, Goods.mug(a), 0.35, 0.735, 0.1), put(F, Goods.pad(), -0.3, 0.735, 0.12, 0.3), F.tube(dye("gloss", "#c9e6ef"), -0.55, 0.735, -0.15, 0.04, 0.045, 0.2, { sides: 16 }), F.box(M.than, 0.05, 0.735, -0.16, 0.32, 0.012, 0.22), F.box(M.than, 0.05, 0.745, -0.27, 0.32, 0.21, 0.01, { rx: -0.2 });
    }
    const rope = (t) => [-32.7 + t * 6.1, 2.75 - Math.sin(t * PI) * 0.34, -70.9 + t * 3.5]; for (let i = 0; i < 16; i++) rod(M.than, rope(i / 16), rope((i + 1) / 16), 0.007, 4), i && ((p) => (ball(M.den1, p[0], p[1] - 0.07, p[2], 0.04), tube(M.than, p[0], p[1] - 0.04, p[2], 0.014, 0.018, 0.04)))(rope(i / 16));
    for (let i = 0; i < 7; i++) { const z = -62.6 - i * 1.15; box(M.trang, -8.05, 0, z, 0.5, 0.28, 0.86), box(c("#6f4a30"), -8.05, 0.281, z, 0.42, 0.004, 0.78), wall(-8.05, 0, z, 0.5, 0.5, 0.86); for (let k = 0; k < 4; k++) leaves(i % 3 === 1 ? dye("leaf", "#c7d88a") : M.la, -8.05, 0.4, z - 0.28 + k * 0.19, 0.12, 0.11, 0.09, 11, 0.17), i % 3 === 2 && ball(gloss("#d8453f"), -8.2, 0.4 + (k % 2) * 0.08, z - 0.28 + k * 0.19, 0.035); }
    { const F = H.frame(-7.98, -66, WEST_); tag(F, [["RAU TẦNG BA", 1.1], ["tầng hai đừng hái", 0.8]], 0, 1.3, 0.12, 1.1, 0.34, "#fff6dc", "#2f5a2a"); }
  }

  // ---------- Bến xe và sân ván ----------

  function dong() {
    // Xe đẩy chất hành lý, vali đứng chờ
    const F = H.frame(29.9, -82.3, SOUTH);
    F.box(M.sat, 0, 0.2, 0, 1.3, 0.05, 0.7), for2(-1, 1, (s) => (F.rod(M.inox, [s * 0.6, 0.22, -0.32], [s * 0.6, 1.5, -0.32], 0.018, 8), for2(-0.25, 0.25, (d) => F.ball(M.than, s * 0.52, 0.09, d, 0.085)))), F.rod(M.inox, [-0.6, 1.5, -0.32], [0.6, 1.5, -0.32], 0.018, 8), F.rod(M.inox, [-0.6, 0.85, -0.32], [0.6, 0.85, -0.32], 0.012, 8);
    put(F, suitcase(0.46, 0.66, "#2f78c4"), -0.33, 0.25, -0.08), put(F, suitcase(0.4, 0.56, "#d8453f"), 0.18, 0.25, -0.1), put(F, carton(0.34, 0.3, 0.34, 2), 0.47, 0.25, 0.1), F.add(cloth("#4a6a5a"), soft(0.6, 0.3, 0.3), 0.1, 0.25, 0.22), F.rod(M.than, [-0.08, 0.53, 0.22], [0.28, 0.53, 0.22], 0.014, 6), F.wall(0, 0, 0, 1.35, 1.2, 0.8);
    for (const [u, d, q, h, ry] of [[1.15, 0.1, "#eab63a", 0.6, 0.2], [1.62, -0.05, "#48a35b", 0.7, -0.15]]) put(F, suitcase(0.42, h, q), u, 0, d, ry), F.wall(u, 0, d, 0.42, h, 0.28);
    thing("Kéo thử vali", [29.9 + 1.15, 0.05, -82.2], [0.46, 1, 0.34], "vali");
    // Hàng chờ lên xe: sọt trái cây, bao gạo, xe máy quấn giấy
    const G = H.frame(30.3, -77.6, EAST_), fruit = ["#e07b2c", "#d8453f", "#8fc04a", "#eab63a"];
    for (let r = 0; r < 3; r++) for (let i = 0; i < (r < 2 ? 3 : 2); i++) crate(G, -0.55 + i * 0.54, 0.01 + r * 0.265, 0.15, BRIGHT[(i + r) % 4], fruit[(i * 2 + r) % 4]);
    for (let i = 0; i < 3; i++) put(G, Goods.sack(["#e9dcc0", "#d9c69a", "#cfe0d2"][i]), -0.5 + i * 0.48, 0, -0.32, i * 0.3); G.wall(0, 0, -0.05, 1.7, 0.85, 0.95);
    const T = H.frame(30.3, -75.3, EAST_); tag(T, [["HÀNG LÊN XE", 1.2], ["dán tên, ghi số, chụp hình lại", 0.65]], 0, 1.2, 0.03, 1.1, 0.4, "#b8502c", "#fff6dc"), tag(H.frame(30.3, -75.3, WEST_), [["HÀNG LÊN XE", 1.2], ["sọt, bao, có gì chở nấy", 0.65]], 0, 1.2, 0.03, 1.1, 0.4, "#b8502c", "#fff6dc"), T.box(M.sat, 0, 1, 0, 1.14, 0.42, 0.03), T.rod(M.sat, [0, 0, 0], [0, 1, 0], 0.028, 8), T.tube(M.beTong, 0, 0, 0, 0.2, 0.23, 0.08), T.wall(0, 0, 0, 0.4, 1.4, 0.4);

    // Bãi xe ôm: ba chiếc, dù, ghế, bình trà
    for (const [i, q] of ["#d8453f", "#2f6ac0", "#f1efe8"].entries()) motorbike(22, -69.1 - i * 1.15, q, EAST_, 0.08);
    parasol(22, -75.2, "#2f8071", "#fff6dc", 1.15), stool(21.5, -75.8, M.do), stool(22.5, -75.7, M.xanhNhua), tube(gloss("#d8603f"), 21.5, 0, -74.7, 0.13, 0.13, 0.3, { sides: 20 }), tube(M.trang, 21.5, 0.3, -74.7, 0.1, 0.135, 0.05, { sides: 20 });
    { const Q = H.frame(21.2, -72.7, EAST_); Q.rod(M.sat, [0, 0, 0], [0, 2.1, 0], 0.03, 8), Q.wall(0, 0, 0, 0.2, 2, 0.2), Q.sign([["XE ÔM", 1.5], ["hỏi giá trước, đi sau", 0.75]], 0, 1.95, 0.06, 1, 0.5, { bg: "#ffd45c", fg: "#5a2a14", lit: false }); }

    // Kệ bán đồ đi đường: nón, khăn, nước, gối cổ
    const S = H.frame(36.2, -66.9, SOUTH);
    shelf(S, 0, 0, 1.7, [0.3, 0.78, 1.26], M.goSang, 0.44), S.box(M.tonXanh, 0, 2.02, 0.12, 2.1, 0.03, 1, { rx: 0.16 }), for2(-0.9, 0.9, (u) => for2(-0.22, 0.42, (d) => S.rod(M.sat, [u, 0, d], [u, 2.06 - d * 0.16, d], 0.018, 8)));
    for (let i = 0; i < 6; i++) S.add(cloth("#efd9a0"), new THREE.ConeGeometry(0.2, 0.13, 24, 1, true), -0.6 + (i % 2) * 0.012, 1.365 + i * 0.016, 0), i < 5 && S.add(gloss(BRIGHT[i]), new THREE.TorusGeometry(0.075, 0.042, 10, 20, PI * 1.55), -0.65 + i * 0.32, 0.86, 0, -PI / 2, 0, 0.7), i < 4 && S.box(cloth(BRIGHT[i + 1]), 0.05, 1.3 + i * 0.05, 0, 0.3, 0.045, 0.28);
    for (let i = 0; i < 4; i++) S.add(cloth(BRIGHT[i]), new THREE.SphereGeometry(0.1, 18, 10, 0, PI * 2, 0, PI / 2), 0.48 + (i % 2) * 0.24, 1.29 + Math.floor(i / 2) * 0.06, -0.06 + (i % 2) * 0.05);
    Goods.rack(S, -0.82, 0.82, 0.33, 0.02, 0.24), tag(S, [["ĐỒ ĐI ĐƯỜNG", 1.2], ["say xe thì ngồi đầu, đừng ngồi cuối", 0.6]], 0, 1.84, 0.6, 1.5, 0.3, "#2f78c4"), S.wall(0, 0, 0, 1.8, 2, 0.6), stool(37.6, -66.9, M.do);
    // Góc sửa xe: vỏ, bình hơi, thùng đồ nghề, nón giao thông
    tires(40.7, -74.4, 4, 0.34), tires(40.8, -75.5, 2, 0.34); { const Q = H.frame(40.7, -72.9, WEST_); Q.add(gloss("#d8453f"), new THREE.CapsuleGeometry(0.17, 0.5, 8, 20), 0, 0.36, 0, 0, 0, PI / 2), Q.box(M.than, 0, 0.53, 0, 0.3, 0.2, 0.2), for2(-0.25, 0.25, (u) => wheel(Q, u, 0.1, 0.12, 0.09)), Q.box(gloss("#d8453f"), 0.85, 0, 0, 0.5, 0.24, 0.28), Q.rod(M.than, [0.68, 0.34, 0], [1.02, 0.34, 0], 0.014, 6), for2(0.68, 1.02, (u) => Q.rod(M.than, [u, 0.24, 0], [u, 0.34, 0], 0.01, 6)), Q.wall(0.35, 0, 0, 1.6, 0.6, 0.4); }
    for (const [x, z] of [[32.1, -73.2], [32.1, -76.2], [39.7, -73.1], [36, -72.9]]) cone(x, z);
    // Bảng sơ đồ tuyến xe
    const B = H.frame(34.4, -61, NORTH); for2(-0.95, 0.95, (u) => B.box(M.sat, u, 0, 0, 0.07, 2.2, 0.07)), B.box(M.sat, 0, 0.84, 0, 1.96, 1.3, 0.06), B.wall(0, 0, 0, 2, 2.2, 0.16);
    B.sign([], 0, 1.49, 0.045, 1.84, 1.18, { bg: "#eef2e6", lit: false, frame: false, art(k, w, h) {
      k.lineCap = k.lineJoin = "round"; const line = (q, pts) => { k.strokeStyle = q, k.lineWidth = h * 0.028, k.beginPath(), pts.forEach(([x, y], i) => (i ? k.lineTo(x * w, y * h) : k.moveTo(x * w, y * h))), k.stroke(); };
      k.fillStyle = "#9fd0e8", k.beginPath(), k.moveTo(0, h * 0.62), k.bezierCurveTo(w * 0.3, h * 0.48, w * 0.6, h * 0.86, w, h * 0.66), k.lineTo(w, h * 0.78), k.bezierCurveTo(w * 0.6, h * 0.98, w * 0.3, h * 0.6, 0, h * 0.74), k.fill();
      const ends = [["#d8453f", [[0.5, 0.5], [0.3, 0.44], [0.16, 0.34]], "Quê Ngoại"], ["#48a35b", [[0.5, 0.5], [0.52, 0.38], [0.44, 0.31]], "Đồi Cỏ"], ["#e07b2c", [[0.5, 0.5], [0.68, 0.46], [0.72, 0.31]], "Hồ Ếch"], ["#2f78c4", [[0.5, 0.5], [0.74, 0.58], [0.88, 0.46]], "Biển Xa"]];
      for (const [q, pts, name] of ends) { line(q, pts); const [x, y] = pts[2]; k.fillStyle = "#ffffff", k.beginPath(), k.arc(x * w, y * h, h * 0.03, 0, 7), k.fill(), k.stroke(), Print.write(k, name, x * w, (y - 0.075) * h, w * 0.2, h * 0.075, { color: "#25272a" }); }
      k.fillStyle = "#b8502c", k.beginPath(), k.arc(w * 0.5, h * 0.5, h * 0.04, 0, 7), k.fill(), Print.write(k, "Bạn ở đây, chưa đi đâu hết", w * 0.28, h * 0.53, w * 0.34, h * 0.07, { color: "#b8502c" }), Print.write(k, "TUYẾN XE BỜ BẮC", w * 0.5, h * 0.08, w * 0.6, h * 0.1, { color: "#25272a" });
    } });
    H.boardBack(H.frame(34.4, -60.96, SOUTH), 1.84, 0.88, 1.2, [["SƠ ĐỒ Ở MẶT KIA", 1.2], ["đi vòng qua coi", 0.8]]);

    // Sân ván: giá dựng ván, thùng đá, loa, nón bảo hộ
    const R = H.frame(20.2, -79.2, WEST_); R.box(M.goSang, 0, 0.16, 0, 1.5, 0.05, 0.34), R.box(M.goSang, 0, 0.7, -0.12, 1.5, 0.06, 0.05), for2(-0.72, 0.72, (u) => R.box(M.goToi, u, 0, 0, 0.06, 0.8, 0.34)), R.wall(0, 0, 0, 1.5, 0.9, 0.4);
    for (let i = 0; i < 5; i++) { const u = -0.52 + i * 0.26; R.add(gloss(BRIGHT[i]), new THREE.CapsuleGeometry(0.095, 0.56, 6, 18).scale(1, 1, 0.1), u, 0.62, -0.02, -0.16), for2(0.4, 0.84, (y) => for2(-0.06, 0.06, (s) => R.add(M.trang, new THREE.CylinderGeometry(0.026, 0.026, 0.035, 12), u + s, y, 0.045 - (y - 0.62) * 0.16, 0, 0, PI / 2))); }
    R.box(gloss("#d8453f"), 1.3, 0, 0, 0.6, 0.34, 0.36), R.box(M.trang, 1.3, 0.34, 0, 0.62, 0.06, 0.38), R.rod(M.trang, [1.02, 0.3, 0.2], [1.58, 0.3, 0.2], 0.014, 6), R.wall(1.3, 0, 0, 0.62, 0.4, 0.38);
    R.box(M.than, 1.95, 0, 0, 0.36, 0.7, 0.32), for2(0.2, 0.5, (y) => (R.add(M.sat, new THREE.TorusGeometry(y > 0.3 ? 0.07 : 0.12, 0.014, 8, 24), 1.95, y, 0.162), R.add(c("#3b4048"), new THREE.SphereGeometry(y > 0.3 ? 0.06 : 0.105, 18, 10).scale(1, 1, 0.25), 1.95, y, 0.158))), R.wall(1.95, 0, 0, 0.36, 0.7, 0.32);
  }

  return { kho, gam, tro, dong };
}
