// Khu Chợ Ga: nằm sau lưng hẻm, giữa tiệm 11/7 và cầu đường tàu. Vô bằng cổng vườn trong hẻm hoặc lối nhỏ ngoài bờ kênh.
// Tám căn nhà bước vô được đứng quanh sân, ở giữa là nhà lồng chợ. Mỗi căn có một chuyện cần mình giúp, xem js/content/places.js.

const CHO = { x0: 8.5, x1: 41.3, z0: 8.3, z1: 32.7, front: 14.6, back: 26.4, lane: [20.6, 24.2], gate: [34.7, 36.3] };
const inCho = (x, z) => x > CHO.x0 && z > 2.2 && z < CHO.z1 && !(z < CHO.z0 && (x < CHO.lane[0] || x > CHO.lane[1])); // tính luôn lối nhỏ từ bờ kênh

function buildCho(scene, { kit, sign, H, shop, room, FIT, T, bench, shadeTree, stool, plant, motorbike, lampAt, thing }) {
  const { M, R, dye, paint } = Scenery, { box, tube, ball, rod, add, place, leaves, blade, wall } = kit;
  const { counter, table, chair, seat, lampHang, frameArt, bell, fan, showcase, set, line, one, tag, Lw, Rw, Bw, fridge, SCREEN, CLEAR, pt, steam } = T;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const c = (q) => dye("matte", q), gloss = (q) => dye("gloss", q), cloth = (q) => dye("cloth", q), { box: B, soft, cyl, lathe, pipe, ring } = Goods.kit;
  const inThing = T.thing;
  // Dãy ghế chờ gắn liền trên một thanh sắt
  const waiting = (F, u, d, n, m, ry = 0) => {
    const long = n * 0.56, ax = ry ? 0 : 1, at = (k) => [u + ax * k, d + (1 - ax) * k];
    for (let i = 0; i < n; i++) { const k = -long / 2 + (i + 0.5) * 0.56, [a, b] = at(k), s = ry; F.box(m, a, 0.42, b, 0.48, 0.04, 0.44), ry ? F.box(m, a - s * 0.21, 0.5, b, 0.035, 0.42, 0.46) : F.box(m, a, 0.5, b - 0.21, 0.46, 0.42, 0.035); }
    const [a0, b0] = at(-long / 2 + 0.1), [a1, b1] = at(long / 2 - 0.1);
    F.rod(M.inox, [a0, 0.38, b0], [a1, 0.38, b1], 0.022, 8);
    for (const [a, b] of [[a0, b0], [a1, b1]]) F.rod(M.inox, [a, 0, b], [a, 0.38, b], 0.02, 8), F.box(M.than, a, 0, b, ry ? 0.42 : 0.06, 0.03, ry ? 0.06 : 0.42);
    F.wall(u, 0, d, ry ? 0.46 : long, 0.85, ry ? long : 0.46);
  };
  const cabinet = (F, u, d, w, h, t, m, rows, cols) => { // tủ có ngăn kéo, tay nắm
    F.box(M.than, u, 0, d, w - 0.04, 0.07, t - 0.04), F.box(m, u, 0.06, d, w, h - 0.06, t), F.wall(u, 0, d, w, h, t);
    const a = (w - 0.06) / cols, b = (h - 0.14) / rows;
    for (let i = 0; i < cols; i++) for (let r = 0; r < rows; r++) { const x = u - w / 2 + 0.03 + (i + 0.5) * a, y = 0.1 + r * b; F.box(m, x, y, d + t / 2 + 0.008, a - 0.025, b - 0.025, 0.016), F.box(M.inox, x, y + b * 0.62, d + t / 2 + 0.024, a * 0.3, 0.016, 0.014); }
  };
  const boxParcel = (k, s = 1) => { // thùng hàng: băng keo, nhãn, mũi tên
    const w = (0.3 + (k % 3) * 0.07) * s, h = (0.2 + ((k * 2) % 3) * 0.06) * s, d = 0.28 * s, tape = c("#d9b879"), card = c(["#c89b62", "#b98a52", "#d3aa72"][k % 3]);
    return [[card, B(w, h, d)], [tape, B(0.05, h + 0.002, d + 0.003)], [M.trang, B(w * 0.34, h * 0.4, 0.002, w * 0.28, h * 0.45, d / 2 + 0.001)], [M.than, B(w * 0.26, 0.006, 0.001, w * 0.28, h * 0.75, d / 2 + 0.0025)], [M.than, B(w * 0.2, 0.006, 0.001, w * 0.26, h * 0.66, d / 2 + 0.0025)], [M.do, B(0.012, h * 0.24, 0.001, -w * 0.34, h * 0.3, d / 2 + 0.0015)], [M.do, B(0.036, 0.012, 0.001, -w * 0.34, h * 0.52, d / 2 + 0.0015)]].map(([m, g]) => [m, g]);
  };

  // ---------- Ruột tám căn nhà ----------

  Object.assign(FIT, {
    // Nhà thuốc: tủ kính, kệ thuốc theo loại, cân sức khỏe, máy đo huyết áp
    nhathuoc(F, w, D) {
      const b = -D + 0.24, n = w / 2 - 0.24, green = gloss("#2f8f6b"), med = Goods.only("thuoc", "siro");
      for (const [u, wide] of [[-0.55, w - 1.9]]) {
        cabinet(F, u, b + 0.22, wide, 0.9, 0.42, M.trang, 3, 7);
        for (let r = 0; r < 4; r++) F.box(M.trang, u, 0.98 + r * 0.38, b + 0.17, wide, 0.03, 0.32), Goods.rack(F, u - wide / 2 + 0.06, u + wide / 2 - 0.06, 1.01 + r * 0.38, b + 0.17, 0.2 - (r % 2) * 0.03, med, 0.172);
        for (let i = 0; i <= 3; i++) F.box(M.trang, u - wide / 2 + (i * wide) / 3, 0.9, b + 0.17, 0.03, 1.6, 0.32);
        F.box(green, u, 2.5, b + 0.19, wide + 0.06, 0.16, 0.38);
      }
      ["CẢM, HO", "VITAMIN", "NGOÀI DA"].forEach((t, i) => F.sign([[t, 1]], -0.55 + (i - 1) * (w - 1.9) / 3, 2.58, b + 0.386, 0.9, 0.12, { bg: "#2f8f6b", fg: "#ffffff", lit: false, frame: false }));
      showcase(F, -0.55, -D + 2.1, w - 1.9, 0.6, M.trang, 1.02), F.wall(-0.55, 0, -D + 2.1, w - 1.9, 1.05, 0.6);
      for (const y of [0.43, 0.795]) Goods.rack(F, -0.55 - (w - 2.1) / 2, -0.55 + (w - 2.1) / 2, y, -D + 2.18, 0.16, med, 0);
      set(F, Goods.till(), 0.55, 1.02, -D + 2.05, PI), set(F, Goods.pens("#2f8f6b"), 0.02, 1.02, -D + 2.2), set(F, Goods.pad(), -0.5, 1.02, -D + 2.15, 0.1), bell(F, 0.95, 1.02, -D + 2.24);
      F.box(M.trang, -1.35, 1.02, -D + 2.1, 0.24, 0.1, 0.2), F.box(SCREEN("#9ff0c8"), -1.35, 1.06, -D + 2.202, 0.14, 0.045, 0.003), F.tube(cloth("#2f4f96"), -1.05, 1.02, -D + 2.12, 0.075, 0.075, 0.12, { sides: 18 }), F.rod(M.than, [-1.24, 1.06, -D + 2.12], [-1.12, 1.05, -D + 2.12], 0.008, 6); // máy đo huyết áp
      // Cân sức khỏe có thước đo, ghế ngồi đợi
      const q = n - 0.5;
      F.box(M.trang, q, 0, -D + 1.05, 0.42, 0.09, 0.5), F.box(M.than, q, 0.09, -D + 1.08, 0.34, 0.012, 0.36), F.box(M.inox, q, 0.05, -D + 0.84, 0.07, 1.95, 0.05), F.box(M.trang, q, 1.42, -D + 0.9, 0.3, 0.26, 0.1), F.box(SCREEN("#ff6a4a"), q, 1.5, -D + 0.953, 0.22, 0.1, 0.004), F.box(M.trang, q, 1.94, -D + 0.98, 0.1, 0.03, 0.3), F.wall(q, 0, -D + 0.95, 0.42, 1.9, 0.5);
      for (let i = 0; i < 16; i++) F.box(M.than, q + 0.037, 0.4 + i * 0.09, -D + 0.866, 0.02 - (i % 2) * 0.008, 0.004, 0.002);
      waiting(F, -n + 0.34, -1.9, 2, green, 1);
      const L = Lw(F, w, -2), E = Rw(F, w, -2.4);
      frameArt(L, 0.1, 1.72, 0.02, 1.5, 0.9, { lines: [["THUỐC NÀO CŨNG HẾT BỆNH?", 1.1, "#a8242c"], ["Thứ nào chữa được hết mọi thứ", 0.9], ["thì chưa chữa được thứ nào", 0.9]], bg: "#f3faf4", fg: "#1f4a3a" });
      Goods.hang(E, [["dongho", 0.5, 2.1, "#2f8f6b"], ["lich", -0.3, 1.5], ["o", 0.9, 0.4]]), Goods.hang(Bw(F, D), [["lanh", n - 0.48, 2.42]]), set(F, Goods.bin("#2f8f6b"), n - 0.28, 0, -0.7), F.plant(-n + 0.35, -0.7, 1, "dai"), fan(F, 0, -2.2);
      inThing(F, "Cân thử một cái", q, 0.3, -D + 1.05, 0.5, 1.5, 0.5, "cannang"), inThing(F, "Coi tủ thuốc", -0.55, 0.45, -D + 2.15, w - 2, 0.5, 0.6, "tuthuoc");
    },
    // Sửa điện thoại: bàn thợ có đèn soi, tủ máy cũ, vách ốp lưng đủ màu
    suadt(F, w, D) {
      const b = -D + 0.24, n = w / 2 - 0.24, navy = gloss("#23325a");
      const phone = (q, on) => [[M.than, soft(0.075, 0.155, 0.01)], [SCREEN(on ? q : "#1a1d26"), B(0.067, 0.143, 0.001, 0, 0.006, 0.0056)], ...(on ? [0, 1, 2, 3, 4, 5].map((i) => [SCREEN(["#ffffff", "#ffd45c", "#e2607f", "#48a35b"][i % 4]), B(0.014, 0.014, 0.001, -0.02 + (i % 3) * 0.02, 0.05 + Math.floor(i / 3) * 0.026, 0.0064)]) : [])];
      const caseOf = (q) => [[gloss(q), soft(0.08, 0.16, 0.012)], [M.than, soft(0.034, 0.04, 0.004, -0.016, 0.108, 0.007)], [M.inox, B(0.01, 0.01, 0.002, -0.024, 0.13, 0.0095)], [M.trang, B(0.1, 0.05, 0.001, 0, 0.17, -0.002)]];
      F.box(c("#e9eef4"), 0, 0.95, b + 0.02, w - 0.9, 1.45, 0.03);
      for (let r = 0; r < 5; r++) for (let i = 0; i < 17; i++) { const u = -(w - 1.3) / 2 + (i * (w - 1.3)) / 16; (i * 3 + r) % 13 && (F.rod(M.inox, [u, 1.17 + r * 0.27, b + 0.03], [u, 1.17 + r * 0.27, b + 0.09], 0.004, 5), set(F, caseOf(["#c2353c", "#2f78c4", "#f0b93a", "#e58fb0", "#48a35b", "#25272a", "#8d5bb0", "#f3f1ea"][(i + r * 3) % 8]), u, 0.99 + r * 0.27, b + 0.06)); }
      cabinet(F, 0, b + 0.24, w - 0.9, 0.86, 0.44, M.goToi, 3, 6);
      counter(F, -0.3, -D + 2.05, w - 1.7, 0.66, navy, M.goSang, 0.9);
      // Thảm xanh, tua vít, nhíp, máy đang mở bụng, kính lúp có đèn
      F.box(cloth("#2f6ac0"), -0.95, 0.95, -D + 2.05, 0.8, 0.006, 0.44), F.box(M.than, -1.05, 0.956, -D + 2.05, 0.08, 0.01, 0.16), F.box(c("#3f8f5a"), -0.92, 0.956, -D + 2.05, 0.07, 0.006, 0.14), [0, 1, 2, 3].forEach((i) => F.box(M.dong, -0.94 + (i % 2) * 0.03, 0.962, -D + 2.0 + Math.floor(i / 2) * 0.06, 0.014, 0.004, 0.02));
      for (let i = 0; i < 5; i++) F.rod(gloss(["#c2353c", "#eab63a", "#2f78c4", "#48a35b", "#8d5bb0"][i]), [-0.74 + i * 0.045, 0.964, -D + 2.0], [-0.74 + i * 0.045, 0.964, -D + 2.07], 0.008, 8), F.rod(M.inox, [-0.74 + i * 0.045, 0.964, -D + 2.07], [-0.74 + i * 0.045, 0.964, -D + 2.15], 0.003, 5);
      F.tube(M.than, -1.42, 0.95, -D + 1.95, 0.07, 0.08, 0.02), F.rod(M.inox, [-1.42, 0.96, -D + 1.95], [-1.36, 1.32, -D + 1.98], 0.009), F.rod(M.inox, [-1.36, 1.32, -D + 1.98], [-1.02, 1.36, -D + 2.05], 0.009), F.add(M.trang, new THREE.TorusGeometry(0.1, 0.016, 8, 26), -0.98, 1.34, -D + 2.05, PI / 2), F.add(M.kinh, new THREE.CircleGeometry(0.095, 24), -0.98, 1.341, -D + 2.05, -PI / 2);
      Goods.desk(F, 0.35, 0.95, -D + 2, { screen: "ban", way: -1, pad: "#25272a" }), set(F, Goods.mug("#eab63a"), 0.92, 0.95, -D + 2.18);
      // Tủ kính máy cũ bên phải, mỗi máy có giá
      const z = -2.1, s = n - 0.34;
      F.box(M.trang, s, 0, z, 0.6, 0.5, 2.2), F.box(CLEAR, s, 0.5, z, 0.58, 0.6, 2.18), F.box(M.inox, s, 1.1, z, 0.62, 0.03, 2.22), F.box(M.kinh, s, 0.79, z, 0.54, 0.012, 2.1), F.wall(s, 0, z, 0.6, 1.15, 2.2);
      const Q = H.frame(...pt(F, s, z), F.facing - PI / 2);
      for (const [y, d] of [[0.505, 0.1], [0.805, 0.1]]) for (let i = 0; i < 9; i++) set(Q, phone(["#4f9fd0", "#e2607f", "#48a35b", "#8d5bb0"][i % 4], (i + (y > 0.6 ? 1 : 0)) % 3), -0.92 + i * 0.23, y, d, ((i % 3) - 1) * 0.12), i % 2 || tag(Q, -0.92 + i * 0.23, y + 0.024, d + 0.14, i);
      const L = Lw(F, w, -1.9), E = Rw(F, w, -2.1);
      frameArt(L, 0, 1.66, 0.02, 1.7, 1, { lines: [["GIAO MÁY THÌ NHỚ", 1.2, "#1f4f96"], ["1. Thoát hết tài khoản", 0.9], ["2. Đừng đưa mật khẩu", 0.9], ["3. Đứng coi tui sửa cũng được", 0.9]], bg: "#eef4fb", fg: "#22304a" });
      Goods.hang(E, [["dongho", 0.3, 2, "#1f4f96"], ["khen", -0.5, 1.75]]), Goods.hang(Bw(F, D), [["o", n - 0.3, 0.4]]), Goods.hang(L, [["lanh", 0.3, 2.44]]), set(F, Goods.bin("#1f4f96"), -n + 0.3, 0, -0.7);
      waiting(F, -n + 0.34, -2, 2, navy, 1), lampHang(F, -0.95, -D + 2.05, 2.05, gloss("#eab63a")), lampHang(F, 0.5, -D + 2.05, 2.05, gloss("#eab63a"));
      inThing(F, "Coi tủ máy cũ", s, 0.5, z, 0.7, 0.6, 2.2, "tudt"), inThing(F, "Ngắm vách ốp lưng", 0, 1, b + 0.1, w - 1, 1.3, 0.2, "oplung");
    },
    // Bưu cục: quầy có ô kính, kệ bưu kiện, cân hàng, bàn viết thư, thùng thư
    buucuc(F, w, D) {
      const b = -D + 0.24, n = w / 2 - 0.24, yel = gloss("#eab63a"), blue = gloss("#1f4f96");
      counter(F, -0.35, -D + 2.2, w - 1.5, 0.62, yel, M.goSang, 1);
      for (let i = 0; i < 3; i++) { const u = -0.35 + (i - 1) * (w - 1.7) / 3; F.box(CLEAR, u, 1.28, -D + 2.24, (w - 1.9) / 3, 0.62, 0.02), F.box(M.inox, u - (w - 1.7) / 6, 1.05, -D + 2.24, 0.04, 0.86, 0.04), F.sign([[["GỬI THƯ", "NHẬN HÀNG", "GỬI HÀNG"][i], 1]], u, 2, -D + 2.26, 1.05, 0.16, { bg: "#1f4f96", fg: "#ffe08a", lit: true, frame: false }); }
      F.box(M.inox, -0.35 + (w - 1.7) / 2, 1.05, -D + 2.24, 0.04, 0.86, 0.04), F.box(M.inox, -0.35, 1.9, -D + 2.24, w - 1.66, 0.03, 0.05);
      Goods.desk(F, -0.35, 1.05, -D + 2.08, { screen: "don", way: -1, pad: "#1f4f96" }), F.box(M.inox, -1.45, 1.05, -D + 2.1, 0.36, 0.06, 0.34), F.box(SCREEN("#8fe0a0"), -1.45, 1.065, -D + 1.925, 0.12, 0.03, 0.004), set(F, boxParcel(1, 0.8), -1.45, 1.11, -D + 2.1, 0.1), set(F, Goods.pens("#eab63a"), 0.5, 1.05, -D + 2.34), F.tube(M.do, 0.72, 1.05, -D + 2.3, 0.035, 0.04, 0.03), F.rod(M.goToi, [0.72, 1.08, -D + 2.3], [0.72, 1.17, -D + 2.3], 0.014);
      // Kệ bưu kiện sau quầy
      for (const s of [-1, 0, 1]) for (const d of [0.06, 0.46]) F.box(M.sat, s * (w - 0.8) / 2, 0, b + d, 0.045, 2.5, 0.045);
      for (let r = 0; r < 5; r++) { F.box(M.sat, 0, 0.16 + r * 0.5, b + 0.26, w - 0.8, 0.03, 0.46); for (let u = -(w - 1.1) / 2 + 0.12, k = r * 5; u < (w - 1.1) / 2 - 0.1; k++) { const wide = 0.3 + (k % 3) * 0.07; set(F, boxParcel(k), u + wide / 2, 0.19 + r * 0.5, b + 0.27, ((k * 3) % 5 - 2) * 0.03), k % 4 === 1 && r < 4 && set(F, boxParcel(k + 1, 0.55), u + wide / 2, 0.19 + r * 0.5 + 0.2 + ((k * 2) % 3) * 0.06, b + 0.27, 0.2), (u += wide + 0.06); } }
      F.wall(0, 0, b + 0.24, w - 0.8, 2.5, 0.5);
      // Bàn viết thư bên phải, ghế chờ bên trái, thùng thư đỏ
      const q = n - 0.34, z = -1.7;
      F.box(M.goSang, q, 1.0, z, 0.56, 0.04, 1.5), F.box(M.go, q + 0.2, 0, z, 0.06, 1, 1.4), F.box(M.go, q, 0, z - 0.7, 0.5, 1, 0.04), F.box(M.go, q, 0, z + 0.7, 0.5, 1, 0.04), F.wall(q, 0, z, 0.56, 1.05, 1.5), set(F, Goods.pens("#1f4f96"), q + 0.1, 1.04, z + 0.5), set(F, Goods.pad(), q - 0.05, 1.04, z + 0.1, -1.4), F.box(M.giay, q, 1.04, z - 0.4, 0.14, 0.03, 0.2, { ry: 0.2 });
      waiting(F, -n + 0.34, -1.75, 3, blue, 1);
      F.box(M.do, n - 0.3, 0.1, -D + 2.1, 0.4, 1, 0.36), F.add(M.do, new THREE.CylinderGeometry(0.2, 0.2, 0.36, 20, 1, false, 0, PI), n - 0.3, 1.1, -D + 2.1, PI / 2, 0, PI / 2), F.box(M.than, n - 0.3, 0.94, -D + 2.285, 0.26, 0.035, 0.008), F.sign([["THƯ", 1]], n - 0.3, 0.7, -D + 2.288, 0.26, 0.15, { bg: "#ffe08a", fg: "#a8242c", lit: false, frame: false }), F.wall(n - 0.3, 0, -D + 2.1, 0.4, 1.3, 0.36);
      const L = Lw(F, w, -1.9), E = Rw(F, w, -1.9);
      frameArt(L, 0, 1.72, 0.02, 1.7, 0.94, { lines: [["HÀNG KHÔNG ĐẶT?", 1.2, "#a8242c"], ["Không đặt thì không nhận", 0.9], ["Không nhận thì không trả tiền", 0.9]], bg: "#fff6da", fg: "#33291c" });
      frameArt(E, 0.1, 1.85, 0.02, 1.5, 0.8, { bg: "#e7f0f7" }, (k, W, h) => { // bộ tem
        for (let i = 0; i < 8; i++) { const x = W * (0.06 + (i % 4) * 0.23), y = h * (0.08 + Math.floor(i / 4) * 0.46), a = W * 0.19, e = h * 0.38; k.fillStyle = "#ffffff", k.fillRect(x, y, a, e), (k.fillStyle = ["#e0762f", "#2f8f6b", "#4f9fd0", "#c2353c", "#8d5bb0", "#eab63a", "#1f4f96", "#e58fb0"][i]), k.fillRect(x + a * 0.08, y + e * 0.1, a * 0.84, e * 0.8), (k.font = `${e * 0.44}px "Segoe UI Emoji", sans-serif`), (k.textAlign = "center"), (k.textBaseline = "middle"), (k.fillStyle = "#000"), k.fillText(["🐕", "🛶", "🌉", "🍜", "🎓", "🌻", "🚂", "🐟"][i], x + a / 2, y + e * 0.52); }
      });
      Goods.hang(E, [["dongho", 1.25, 2.2, "#1f4f96"], ["o", -0.9, 0.4]]), Goods.hang(L, [["lanh", 0.9, 2.44]]), set(F, Goods.bin("#1f4f96"), n - 0.3, 0, -0.5), fan(F, 0, -1.9);
      inThing(F, "Ngó đống bưu kiện", 0, 0.2, b + 0.3, w - 1, 2.2, 0.6, "buukien"), inThing(F, "Viết thư tay", q, 1, z, 0.6, 0.3, 1.4, "vietthu");
    },
    // Ngân hàng heo đất: quầy giao dịch, hàng rào dây, ghế sô pha, con heo đất khổng lồ
    nganhang(F, w, D) {
      const b = -D + 0.24, n = w / 2 - 0.24, pink = gloss("#d9607f"), dark = gloss("#3a2b45");
      F.box(dark, 0, 0, b + 0.05, w - 0.5, 2.75, 0.06);
      F.sign([["HEO ĐẤT", 1.5], ["Gửi từng đồng, ngủ từng đêm", 0.7]], 0, 2.06, b + 0.11, 3, 0.86, { bg: "#d9607f", fg: "#fff3f6", lit: true });
      counter(F, 0, -D + 1.85, w - 1.3, 0.64, M.trang, pink, 1);
      for (let i = 0; i < 3; i++) { const u = (i - 1) * (w - 1.5) / 3; F.box(CLEAR, u, 1.05, -D + 2.02, (w - 1.9) / 3, 0.6, 0.02), F.box(M.inox, u + (w - 1.5) / 6, 1.05, -D + 2.02, 0.035, 0.64, 0.05), F.sign([["Ô " + (i + 1), 1]], u, 0.66, -D + 2.187, 0.44, 0.2, { bg: "#d9607f", fg: "#ffffff", lit: false, frame: false }); }
      Goods.desk(F, 0, 1.05, -D + 1.74, { screen: "don", way: -1, pad: "#d9607f" }), Goods.desk(F, -(w - 1.5) / 3, 1.05, -D + 1.74, { screen: "ban", way: -1, pad: "#3a2b45" });
      F.box(M.than, (w - 1.5) / 3, 1.05, -D + 1.78, 0.3, 0.2, 0.26), F.box(M.inox, (w - 1.5) / 3, 1.25, -D + 1.78, 0.24, 0.03, 0.16), line(F, 4, (w - 1.5) / 3 + 0.24, (w - 1.5) / 3 + 0.48, 1.05, -D + 1.8, () => [[M.giay, B(0.07, 0.03, 0.14)], [pink, B(0.072, 0.031, 0.02)]]); // máy đếm tiền, mấy cọc đã bó
      // Heo đất to trên bệ
      const q = -n + 0.75, z = -1.05;
      F.tube(M.goToi, q, 0, z, 0.52, 0.56, 0.3, { sides: 30 }), F.add(pink, new THREE.SphereGeometry(0.44, 32, 22).scale(1.16, 0.92, 0.95), q, 0.84, z), F.add(pink, new THREE.CylinderGeometry(0.13, 0.15, 0.14, 22), q + 0.53, 0.84, z, 0, 0, PI / 2), F.add(gloss("#f3a5b8"), new THREE.CylinderGeometry(0.125, 0.125, 0.01, 22), q + 0.605, 0.84, z, 0, 0, PI / 2);
      for (const s of [-1, 1]) F.ball(M.than, q + 0.612, 0.84, z + s * 0.045, 0.022), F.ball(M.than, q + 0.45, 0.99, z + s * 0.17, 0.034), F.ball(M.trang, q + 0.478, 1.002, z + s * 0.175, 0.011), F.add(pink, new THREE.ConeGeometry(0.1, 0.2, 14), q + 0.27, 1.25, z + s * 0.22, s * 0.4, 0, -0.35), [-0.26, 0.26].forEach((a) => F.tube(pink, q + a, 0.3, z + s * 0.2, 0.1, 0.09, 0.22, { sides: 16 }));
      F.box(M.than, q - 0.02, 1.236, z, 0.24, 0.012, 0.035), F.add(pink, new THREE.TorusGeometry(0.06, 0.016, 8, 20, PI * 1.6), q - 0.55, 0.92, z, 0, 0, 0.6), F.wall(q, 0, z, 1.05, 1.3, 1.05);
      // Trụ dây chắn, ghế chờ bọc nệm, bàn kính
      for (const u of [0.5, 1.35]) F.tube(M.dong, u, 0, -1.55, 0.13, 0.14, 0.025, { sides: 20 }), F.rod(M.dong, [u, 0, -1.55], [u, 0.92, -1.55], 0.02), F.ball(M.dong, u, 0.95, -1.55, 0.035), F.wall(u, 0, -1.55, 0.14, 0.95, 0.14);
      for (let i = 0; i < 10; i++) { const t = (k) => [0.5 + (k / 10) * 0.85, 0.86 - Math.sin((k / 10) * PI) * 0.16, -1.55]; F.rod(cloth("#a8344a"), t(i), t(i + 1), 0.016, 7); }
      const s = n - 0.42, e = -2.35;
      F.box(cloth("#6a4a86"), s, 0.14, e, 0.76, 0.3, 1.5), F.box(cloth("#6a4a86"), s + 0.3, 0.4, e, 0.18, 0.5, 1.5), [-1, 1].forEach((k) => (F.box(cloth("#6a4a86"), s, 0.14, e + k * 0.76, 0.76, 0.5, 0.14), F.box(cloth("#7d5a9c"), s - 0.05, 0.43, e + k * 0.34, 0.6, 0.1, 0.64), F.box(cloth("#eab63a"), s + 0.14, 0.54, e + k * 0.45, 0.1, 0.3, 0.3, { rz: -0.2 }))), F.wall(s, 0, e, 0.8, 0.9, 1.6);
      const L = Lw(F, w, -2.4), E = Rw(F, w, -2.35);
      frameArt(L, 0.2, 1.72, 0.02, 1.7, 1, { lines: [["NGÂN HÀNG KHÔNG HỎI MÃ", 1.1, "#a8344a"], ["Ai hỏi mã OTP của bạn", 0.9], ["thì người đó không phải tụi mình", 0.9]], bg: "#fff3f6", fg: "#3a2b45" });
      frameArt(E, 0, 1.7, 0.02, 1.2, 0.8, { bg: "#fff8e6" }, (k, W, h) => { k.fillStyle = "#d9607f"; for (let i = 0; i < 6; i++) k.fillRect(W * (0.12 + i * 0.135), h * (0.74 - i * 0.09), W * 0.09, h * (0.08 + i * 0.09)); H.put(k, "TIẾT KIỆM: LÊN TỪ TỪ", W / 2, h * 0.13, W * 0.86, h * 0.12, { color: "#3a2b45" }), H.put(k, "Cái gì lên cái vèo thì coi chừng", W / 2, h * 0.92, W * 0.86, h * 0.09, { color: "#a8344a", weight: 700 }); });
      Goods.hang(E, [["dongho", 1.2, 2.2, "#d9607f"], ["lanh", 0, 2.44], ["o", 1.1, 0.4]]), F.plant(n - 0.35, -0.6, 1.2, "dai"), F.box(cloth("#a8344a"), 0.9, 0.004, -1, 1.5, 0.012, 1.1);
      inThing(F, "Lắc con heo đất to", q, 0.3, z, 1.1, 1, 1, "heodat");
    },
    // Phòng khám: bàn bác sĩ, giường khám, bảng đo mắt, tủ thuốc, bộ xương
    phongkham(F, w, D) {
      const b = -D + 0.24, n = w / 2 - 0.24, teal = gloss("#4f9f9a");
      table(F, -0.9, -D + 1.9, 1.7, 0.78, M.goSang), chair(F, -0.9, -D + 1.2, -1, teal), chair(F, -0.9, -D + 2.68, 1, teal);
      Goods.desk(F, -1.3, 0.74, -D + 1.86, { screen: "ban", way: -1, pad: "#4f9f9a" }), set(F, Goods.pad(), -0.7, 0.74, -D + 1.96, PI), set(F, Goods.pens("#4f9f9a"), -0.34, 0.74, -D + 1.7), set(F, Goods.mug("#f3f1ea"), -0.3, 0.74, -D + 2.1);
      F.add(M.than, new THREE.TorusGeometry(0.11, 0.009, 7, 26, PI * 1.5), -0.5, 0.752, -D + 2.06, PI / 2), F.tube(M.inox, -0.4, 0.742, -D + 1.97, 0.026, 0.026, 0.014, { sides: 16 }); // ống nghe
      // Giường khám, rèm kéo
      const q = n - 0.5, z = -D + 1.5;
      F.box(M.inox, q, 0.3, z, 0.74, 0.05, 1.86), [-1, 1].forEach((s) => [-1, 1].forEach((t) => F.rod(M.inox, [q + s * 0.33, 0, z + t * 0.85], [q + s * 0.33, 0.32, z + t * 0.85], 0.022, 8))), F.box(cloth("#eef4f4"), q, 0.35, z, 0.76, 0.17, 1.88), F.box(cloth("#4f9f9a"), q, 0.4, z + 0.42, 0.79, 0.13, 1.02), F.box(cloth("#ffffff"), q, 0.52, z - 0.72, 0.5, 0.11, 0.3), F.wall(q, 0, z, 0.78, 0.6, 1.9);
      F.rod(M.inox, [q - 0.52, 2.2, z - 1.05], [q - 0.52, 2.2, z + 1], 0.014), [0, 1, 2, 3, 4, 5].forEach((i) => F.tube(cloth(i % 2 ? "#a9d8d0" : "#9acbc3"), q - 0.52, 0.3, z - 0.98 + i * 0.1, 0.05, 0.062, 1.9, { sides: 10 }));
      // Bảng đo mắt, bảng bộ xương, tủ thuốc
      const B1 = Bw(F, D);
      frameArt(B1, 0.35, 1.72, 0.02, 0.7, 1.1, { bg: "#ffffff" }, (k, W, h) => ["À", "L Ố", "À I Đ Ó", "G Ọ I V Ậ Y", "N H Ì N K Ỹ C H Ư A"].forEach((t, i) => H.put(k, t, W / 2, h * (0.16 + i * 0.17 + (i ? 0.03 : 0)), W * 0.84, h * (0.24 - i * 0.042), { color: "#1b1d20" })));
      cabinet(F, -n + 0.62, b + 0.22, 1.1, 0.9, 0.42, M.trang, 2, 2), F.box(M.trang, -n + 0.62, 0.9, b + 0.17, 1.1, 1.2, 0.32), F.box(CLEAR, -n + 0.62, 0.94, b + 0.34, 1.04, 1.12, 0.012), F.box(c("#dfe9e8"), -n + 0.62, 0.93, b + 0.332, 1.02, 1.14, 0.004);
      for (let r = 0; r < 3; r++) Goods.rack(F, -n + 0.14, -n + 1.1, 0.95 + r * 0.37, b + 0.4, 0.17, Goods.only("thuoc", "siro"), 0), F.box(M.inox, -n + 0.62, 0.935 + r * 0.37, b + 0.4, 1.04, 0.012, 0.16);
      waiting(F, -n + 0.34, -1.5, 3, teal, 1);
      const L = Lw(F, w, -1.7), E = Rw(F, w, -2.2);
      frameArt(L, 0, 1.72, 0.02, 1.6, 0.94, { lines: [["CON ĐANG CẤP CỨU?", 1.2, "#a8242c"], ["Hỏi tên bệnh viện, hỏi khoa nào", 0.85], ["rồi gọi số của bệnh viện", 0.85]], bg: "#eef7f5", fg: "#1f3a3a" });
      // Thước đo chiều cao hình hươu cao cổ
      frameArt(E, 0.9, 1.25, 0.02, 0.5, 1.9, { bg: "#fff3cf" }, (k, W, h) => { k.fillStyle = "#eab63a", k.fillRect(W * 0.5, h * 0.16, W * 0.16, h * 0.72), k.beginPath(), k.ellipse(W * 0.5, h * 0.13, W * 0.24, h * 0.05, -0.2, 0, 7), k.fill(), k.fillRect(W * 0.58, h * 0.04, W * 0.04, h * 0.07), (k.fillStyle = "#a8642c"); for (let i = 0; i < 8; i++) k.beginPath(), k.ellipse(W * (0.54 + (i % 2) * 0.08), h * (0.24 + i * 0.08), W * 0.04, h * 0.018, 0, 0, 7), k.fill(); k.fillStyle = "#25272a", k.beginPath(), k.arc(W * 0.42, h * 0.12, W * 0.03, 0, 7), k.fill(); for (let i = 0; i < 20; i++) k.fillRect(0, h * (0.05 + i * 0.047), W * (i % 5 ? 0.12 : 0.24), h * 0.004); });
      Goods.hang(E, [["dongho", -0.3, 2.3, "#4f9f9a"], ["o", 0.3, 0.4]]), Goods.hang(B1, [["lanh", 1.2, 2.42]]), set(F, Goods.bin("#4f9f9a"), 0.25, 0, -D + 0.6), F.plant(n - 0.35, -0.65, 1.1, "dai");
      inThing(F, "Đo chiều cao", n, 0.4, -1.3, 0.3, 1.7, 0.6, "docao"), inThing(F, "Đọc bảng đo mắt", 0.35, 1.2, b + 0.06, 0.8, 1.1, 0.2, "domat");
    },
    // Rạp chiếu bóng: quầy bắp rang, tường áp phích, thảm đỏ, màn nhung vô phòng chiếu
    rap(F, w, D) {
      const b = -D + 0.24, n = w / 2 - 0.24, red = cloth("#8f1f2c"), gold = gloss("#d9a441");
      F.box(red, 0.2, 0.004, -D / 2, 1.9, 0.014, D - 0.5), [-1, 1].forEach((s) => F.box(gold, 0.2 + s * 0.97, 0.005, -D / 2, 0.06, 0.015, D - 0.5));
      // Cửa phòng chiếu có màn nhung, đèn viền
      F.box(M.than, 0.2, 0, b + 0.03, 2.1, 2.3, 0.05);
      for (let i = 0; i < 14; i++) { const s = i < 7 ? -1 : 1, k = i % 7; F.tube(red, 0.2 + s * (1.02 - k * 0.1), 0.02, b + 0.16, 0.055, 0.062 + (k % 2) * 0.012, 2.28, { sides: 9 }); }
      for (let i = 0; i < 9; i++) F.ball(red, 0.2 - 0.96 + i * 0.24, 2.3, b + 0.2, 0.14, 0.9);
      F.box(gold, 0.2, 2.4, b + 0.16, 2.3, 0.1, 0.2), F.sign([["PHÒNG CHIẾU SỐ 1", 1]], 0.2, 2.64, b + 0.1, 1.9, 0.28, { bg: "#25272a", fg: "#ffd45c", lit: true }), F.wall(0.2, 0, b + 0.1, 2.2, 2.4, 0.3);
      for (let i = 0; i < 12; i++) F.ball(M.den1, 0.2 + (i < 6 ? -1.16 : 1.16), 0.25 + (i % 6) * 0.4, b + 0.16, 0.035);
      // Quầy vé và bắp rang bên trái
      const u = -n + 0.62, z = -D / 2 + 0.1;
      counter(F, u + 0.2, z, 0.66, 3.2, gloss("#a8242c"), gold, 1);
      F.box(M.do, u + 0.2, 1.05, z - 1.05, 0.52, 0.16, 0.56), F.box(CLEAR, u + 0.2, 1.21, z - 1.05, 0.5, 0.56, 0.54), F.box(M.do, u + 0.2, 1.77, z - 1.05, 0.54, 0.1, 0.58), F.tube(M.inox, u + 0.2, 1.5, z - 1.05, 0.1, 0.07, 0.12), F.rod(M.inox, [u + 0.2, 1.6, z - 1.05], [u + 0.2, 1.77, z - 1.05], 0.01);
      for (let i = 0; i < 90; i++) F.ball(i % 4 ? c("#fff3c4") : c("#f0cf6a"), u + 0.2 + ((i * 37) % 100) / 100 * 0.44 - 0.22, 1.235 + (((i * 13) % 10) / 10) * 0.14, z - 1.05 + ((i * 61) % 100) / 100 * 0.48 - 0.24, 0.026, 0.85);
      for (let i = 0; i < 6; i++) F.tube(i % 2 ? M.do : M.trang, u + 0.16 + (i % 2) * 0.16, 1.05, z - 0.5 + Math.floor(i / 2) * 0.16, 0.062, 0.046, 0.15, { sides: 14 }), i < 4 && [0, 1, 2, 3].forEach((k) => F.ball(c("#fff3c4"), u + 0.16 + (i % 2) * 0.16 + (k % 2) * 0.05 - 0.025, 1.21, z - 0.5 + Math.floor(i / 2) * 0.16 + Math.floor(k / 2) * 0.05 - 0.025, 0.028));
      set(F, Goods.till(), u + 0.18, 1.05, z + 0.75, -PI / 2), line(F, 5, u + 0.02, u + 0.36, 1.05, z + 1.3, (i) => one([0, 1, 2, 4, 0][i], 0.126));
      const L = Lw(F, w, z), P = Print;
      L.box(M.goToi, 0, 1.35, 0.13, 3, 0.03, 0.24), Goods.rack(L, -1.4, 1.4, 1.38, 0.14, 0.2, Goods.only("goi", "lon"), 0.113), L.sign([["BẮP RANG 20K", 1.2], ["Nước 10K   Ngồi nhầm ghế 0đ", 0.8]], 0, 2.1, 0.03, 2.6, 0.5, { bg: "#25272a", fg: "#ffd45c", lit: true });
      // Áp phích phim đang chiếu, khung đèn
      const E = Rw(F, w, -D / 2), films = [["ĐIỆP VIÊN DÉP LÀO", "Một chiếc bên trái, cả thế giới bên phải", "🩴", "#1f4f96", "#eab63a"], ["BẢN TÌNH CA NỒI CƠM", "Họ gặp nhau lúc cơm vừa chín", "🍚", "#a8344a", "#ffd9c0"], ["GODZI-CÁ: BỜ KÊNH", "Nó lên bờ vì nước cạn", "🐟", "#2f6b52", "#d6f07a"]];
      films.forEach(([t, s, e, bg, hot], i) => { const x = (i - 1) * 1.5; E.box(M.than, x, 0.72, 0.02, 1.14, 1.66, 0.05), E.sign([], x, 1.55, 0.06, 1.02, 1.52, { lit: true, frame: false, art: (k, W, h) => {
        const g = k.createLinearGradient(0, 0, 0, h); g.addColorStop(0, hot), g.addColorStop(0.55, bg), g.addColorStop(1, "#14161f"), (k.fillStyle = g), k.fillRect(0, 0, W, h);
        k.save(), k.translate(W / 2, h * 0.38), (k.globalAlpha = 0.16), (k.fillStyle = "#ffffff"); for (let a = 0; a < 12; a++) k.rotate(PI / 6), k.beginPath(), k.moveTo(0, 0), k.lineTo(-W * 0.08, -h), k.lineTo(W * 0.08, -h), k.fill(); k.restore();
        (k.fillStyle = "rgb(255 255 255 / 0.92)"), k.beginPath(), k.arc(W / 2, h * 0.38, W * 0.32, 0, 7), k.fill(), (k.font = `${W * 0.42}px "Segoe UI Emoji", sans-serif`), (k.textAlign = "center"), (k.textBaseline = "middle"), (k.fillStyle = "#000"), k.fillText(e, W / 2, h * 0.395);
        const words = t.split(" "), half = Math.ceil(words.length / 2); P.write(k, words.slice(0, half).join(" "), W / 2, h * 0.69, W * 0.88, h * 0.1, { color: "#ffffff", edge: "#14161f" }), P.write(k, words.slice(half).join(" "), W / 2, h * 0.79, W * 0.88, h * 0.1, { color: hot, edge: "#14161f" }), P.write(k, s, W / 2, h * 0.875, W * 0.84, h * 0.034, { weight: 600, color: "#ffffff" }), P.write(k, "ĐANG CHIẾU", W / 2, h * 0.945, W * 0.5, h * 0.035, { weight: 800, color: hot });
      } }); for (let j = 0; j < 7; j++) E.ball(M.den1, x - 0.48 + j * 0.16, 2.41, 0.06, 0.022); });
      for (const z2 of [-1.15, -D + 1.3]) F.plant(n - 0.34, z2, 1, "dai");
      F.box(red, n - 1.1, 0.2, -D / 2, 0.5, 0.22, 1.5), F.box(gold, n - 1.1, 0.12, -D / 2, 0.54, 0.08, 1.54), F.wall(n - 1.1, 0, -D / 2, 0.5, 0.45, 1.5);
      lampHang(F, u + 0.2, z - 0.8, 2.3, gold), lampHang(F, u + 0.2, z + 0.8, 2.3, gold), set(F, Goods.bin("#a8242c"), -n + 0.32, 0, -0.6);
      inThing(F, "Ngắm áp phích phim", n, 0.8, -D / 2, 0.3, 1.6, 4.2, "apphich"), inThing(F, "Mua bắp rang 20K", u + 0.2, 1.05, z - 0.8, 0.7, 0.8, 1.3, "bapnuoc");
    },
    // Vé tàu, tua: bản đồ đường tàu, giá tờ rơi, mô hình đầu máy
    vetau(F, w, D) {
      const b = -D + 0.24, n = w / 2 - 0.24, navy = gloss("#24507a");
      F.sign([], 0, 1.86, b + 0.03, w - 0.9, 1.5, { lit: false, frame: true, bg: "#dceaf0", art: (k, W, h) => {
        k.fillStyle = "#cfe3ea", k.fillRect(0, 0, W, h), (k.fillStyle = "#f4ecd2"), k.beginPath(), k.moveTo(W * 0.1, h), k.bezierCurveTo(W * 0.1, h * 0.5, W * 0.4, h * 0.6, W * 0.3, 0), k.lineTo(W * 0.72, 0), k.bezierCurveTo(W * 0.6, h * 0.4, W * 0.95, h * 0.5, W * 0.86, h), k.fill();
        const stops = [[0.18, 0.84, "Ga Chợ 417"], [0.34, 0.66, "Ga Đồi Cỏ"], [0.5, 0.54, "Ga Hồ Ếch"], [0.6, 0.36, "Ga Bánh Mì"], [0.66, 0.16, "Ga Biển Xa"]];
        (k.strokeStyle = "#c2353c"), (k.lineWidth = h * 0.02), k.beginPath(), stops.forEach(([x, y], i) => k[i ? "lineTo" : "moveTo"](x * W, y * h)), k.stroke();
        stops.forEach(([x, y, t]) => ((k.fillStyle = "#ffffff"), k.beginPath(), k.arc(x * W, y * h, h * 0.03, 0, 7), k.fill(), k.stroke(), Print.write(k, t, x * W + h * 0.06, y * h, W * 0.28, h * 0.075, { color: "#24507a", align: "left", weight: 800 })));
        Print.write(k, "BẢN ĐỒ ĐƯỜNG TÀU", W * 0.5, h * 0.95, W * 0.5, h * 0.06, { color: "#24507a" });
      } });
      counter(F, -0.05, -D + 2, w - 1.6, 0.64, navy, M.goSang, 1), Goods.desk(F, 0.45, 1.05, -D + 1.94, { screen: "ban", way: -1, pad: "#24507a" }), set(F, Goods.pens("#c2353c"), -0.2, 1.05, -D + 2.18), bell(F, 1.15, 1.05, -D + 2.2);
      // Đầu máy mô hình trong hộp kính
      const t = -0.75, e = -D + 2;
      F.box(M.goToi, t, 1.05, e, 0.62, 0.04, 0.3), F.box(M.than, t, 1.11, e, 0.46, 0.03, 0.14), F.add(gloss("#2f6b52"), new THREE.CylinderGeometry(0.06, 0.06, 0.28, 18), t + 0.07, 1.2, e, 0, 0, PI / 2), F.box(gloss("#2f6b52"), t - 0.14, 1.14, e, 0.14, 0.17, 0.15), F.box(M.do, t - 0.14, 1.31, e, 0.18, 0.018, 0.18), F.tube(M.than, t + 0.16, 1.25, e, 0.026, 0.018, 0.08), F.ball(M.dong, t + 0.05, 1.27, e, 0.025); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) F.add(M.do, new THREE.CylinderGeometry(0.034, 0.034, 0.014, 16), t - 0.16 + i * 0.1, 1.11, e + s * 0.08, PI / 2);
      F.box(CLEAR, t, 1.09, e, 0.6, 0.3, 0.28);
      // Giá tờ rơi, ghế, vali
      const E = Rw(F, w, -1.7), L = Lw(F, w, -1.9), fly = ["#e0762f", "#2f8f6b", "#4f9fd0", "#eab63a", "#8d5bb0", "#c2353c"];
      E.box(M.go, 0, 0.5, 0.05, 1.3, 1.6, 0.05); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) E.box(c(fly[(i + r * 2) % 6]), -0.5 + i * 0.25, 0.62 + r * 0.37, 0.1, 0.19, 0.27, 0.01, { rx: -0.14 }), E.box(M.trang, -0.5 + i * 0.25, 0.78 + r * 0.37, 0.117, 0.13, 0.05, 0.004, { rx: -0.14 }); for (let r = 0; r < 4; r++) E.box(M.goSang, 0, 0.58 + r * 0.37, 0.11, 1.3, 0.05, 0.08); E.wall(0, 0.4, 0.06, 1.3, 1.7, 0.16);
      waiting(F, -n + 0.34, -1.8, 2, navy, 1);
      [["#a8642c", 0, 0.5], ["#2f6b52", 0.03, 0.38]].forEach(([q, a, hh], i) => F.box(gloss(q), n - 0.4 - a, i ? 0.5 : 0, -D + 2.05, 0.3, i ? 0.34 : 0.5, 0.62)), F.rod(M.than, [n - 0.4, 0.86, -D + 1.95], [n - 0.4, 0.86, -D + 2.15], 0.016), [0.1, -0.1].forEach((k) => F.box(M.dong, n - 0.56, 0.3, -D + 2.05 + k * 2, 0.012, 0.05, 0.05)), F.wall(n - 0.4, 0, -D + 2.05, 0.34, 0.85, 0.62);
      frameArt(L, 0, 1.68, 0.02, 1.5, 0.84, { lines: [["TUA 0 ĐỒNG?", 1.3, "#a8242c"], ["Tàu cũng cần dầu", 0.9], ["Ai cho đi không là cho đi... luôn", 0.9]], bg: "#eef5f8", fg: "#1f3a4f" });
      Goods.hang(L, [["lanh", 0.2, 2.44], ["o", 1.1, 0.4]]), Goods.hang(E, [["dongho", 0.9, 2.3, "#24507a"]]), set(F, Goods.bin("#24507a"), n - 0.3, 0, -0.5);
      inThing(F, "Coi bản đồ đường tàu", 0, 1.1, b + 0.06, w - 1, 1.4, 0.2, "bandotau"), inThing(F, "Lật tờ rơi", n - 0.1, 0.6, -1.7, 0.3, 1.5, 1.3, "toroi");
    },
    // Nhà đất cô Lan: mô hình căn hộ, bảng phòng trống, chùm chìa khóa
    nhatro(F, w, D) {
      const b = -D + 0.24, n = w / 2 - 0.24, warm = gloss("#c9763a");
      table(F, 0, -D + 1.9, 1.7, 0.8, M.go), chair(F, 0, -D + 1.2, -1, M.goToi), chair(F, -0.4, -D + 2.72, 1, M.goToi), chair(F, 0.4, -D + 2.72, 1, M.goToi);
      Goods.desk(F, -0.42, 0.74, -D + 1.84, { screen: "ban", way: -1, pad: "#c9763a" }), set(F, Goods.pad(), 0.25, 0.74, -D + 2, PI + 0.1), set(F, Goods.mug("#c9763a"), 0.68, 0.74, -D + 1.7), set(F, Goods.pens("#2f6b52"), 0.5, 0.74, -D + 1.62);
      // Bảng phòng trống: mỗi tờ một phòng
      const Q = Bw(F, D);
      Q.box(c("#b98a52"), 0, 1.02, 0.02, w - 1.1, 1.45, 0.03), Q.box(M.goToi, 0, 0.98, 0.03, w - 1.02, 0.05, 0.05), Q.box(M.goToi, 0, 2.46, 0.03, w - 1.02, 0.05, 0.05);
      const rooms = [["PHÒNG 12m²", "2tr1, có gác"], ["PHÒNG 9m²", "1tr6, hơi ấm"], ["Ở GHÉP", "900K, bạn ngáy"], ["PHÒNG 20m²", "3tr4, có Abi ghé"], ["STUDIO", "4tr, chữ tây nên mắc"], ["SÂN THƯỢNG", "1tr2, có sao"]], cols = w > 4.6 ? 4 : 3, step = (w - 1.3) / cols;
      for (let i = 0; i < cols * 2; i++) { const [t, s] = rooms[i % 6]; Q.sign([[t, 1.2, "#a3492f"], [s, 0.9]], -(w - 1.3) / 2 + (i % cols + 0.5) * step, 2.1 - Math.floor(i / cols) * 0.66, 0.044, step - 0.14, 0.52, { bg: i % 2 ? "#fffaf0" : "#fdf0d4", fg: "#33291c", lit: false, frame: false, tilt: ((i * 3) % 5 - 2) * 0.012 }), Q.ball(M.do, -(w - 1.3) / 2 + (i % cols + 0.5) * step, 2.33 - Math.floor(i / cols) * 0.66, 0.05, 0.016); }
      // Mô hình khu nhà trên bục kính
      const s = n - 0.44, z = -1.55;
      F.box(M.goToi, s, 0, z, 0.74, 0.74, 1.3), F.box(M.goSang, s, 0.74, z, 0.78, 0.03, 1.34), F.box(c("#8fb05a"), s, 0.77, z, 0.7, 0.012, 1.24), F.box(c("#8d9299"), s - 0.06, 0.782, z, 0.1, 0.003, 1.24), F.wall(s, 0, z, 0.78, 1.2, 1.34);
      for (const [a, e, h, q] of [[0.16, -0.42, 0.3, "#f3ead6"], [0.18, -0.08, 0.2, "#e3b04b"], [0.16, 0.3, 0.38, "#a9c4d6"], [-0.24, -0.3, 0.16, "#e8c7d8"], [-0.24, 0.1, 0.24, "#c98a6a"], [-0.24, 0.46, 0.14, "#a9b7a0"]]) { F.box(c(q), s + a, 0.782, z + e, 0.19, h, 0.22), F.box(c("#a3492f"), s + a, 0.782 + h, z + e, 0.21, 0.02, 0.24); for (let f = 0; f < Math.floor(h / 0.07); f++) for (const k of [-0.055, 0.055]) F.box(SCREEN(f % 2 ? "#ffe7a8" : "#9fc6dc"), s + a + (a > 0 ? -0.096 : 0.096), 0.8 + f * 0.07, z + e + k, 0.003, 0.034, 0.034); }
      for (let i = 0; i < 8; i++) F.ball(c("#4d8f45"), s + (i % 2 ? 0.02 : -0.13), 0.81, z - 0.54 + i * 0.15, 0.03);
      F.box(CLEAR, s, 0.78, z, 0.74, 0.46, 1.28);
      const L = Lw(F, w, -1.8), E = Rw(F, w, -2.5);
      frameArt(L, 0, 1.72, 0.02, 1.6, 0.94, { lines: [["ĐẶT CỌC THÌ NHỚ", 1.2, "#a8242c"], ["Coi phòng tận mắt", 0.9], ["Gặp đúng chủ nhà", 0.9], ["Có giấy rồi mới đưa tiền", 0.9]], bg: "#fdf6e6", fg: "#33291c" });
      E.box(M.go, -0.9, 1.3, 0.03, 0.7, 0.8, 0.03); for (let i = 0; i < 12; i++) { const u = -1.14 + (i % 4) * 0.16, y = 1.95 - Math.floor(i / 4) * 0.25; E.ball(M.dong, u, y, 0.05, 0.01), E.add(M.dong, new THREE.TorusGeometry(0.026, 0.006, 6, 16), u, y - 0.03, 0.055), E.box(i % 3 ? M.inox : M.dong, u, y - 0.13, 0.05, 0.014, 0.08, 0.006), E.box(gloss(["#c2353c", "#2f6ac0", "#48a35b"][i % 3]), u + 0.03, y - 0.1, 0.05, 0.034, 0.05, 0.006); }
      Goods.hang(L, [["lanh", 0, 2.44]]), Goods.hang(E, [["lich", -1.7, 1.4], ["dongho", 0.1, 2.2, "#c9763a"]]), set(F, Goods.bin("#c9763a"), -n + 0.3, 0, -D + 0.6), F.plant(-n + 0.35, -0.65, 1.15, "dai"), F.box(cloth("#c9763a"), 0, 0.004, -D + 2.2, 2.2, 0.012, 2);
      inThing(F, "Coi bảng phòng trống", 0, 1.05, b + 0.08, w - 1.2, 1.4, 0.2, "bangphong"), inThing(F, "Ngắm mô hình khu nhà", s, 0.75, z, 0.8, 0.5, 1.3, "mohinh");
    },
  });

  // ---------- Nền, nhà quanh sân ----------

  const { x0, x1, front, back, lane, gate } = CHO, ham = HAM.dong;
  function ground() {
    const tile = dye("paving", "#cdb89c", 0.6), brick = dye("paving", "#b57c5e", 0.5);
    box(tile, (x0 + ham) / 2, -0.2, (CHO.z0 + CHO.z1) / 2, ham - x0 + 1, 0.2, CHO.z1 - CHO.z0);
    box(brick, (lane[0] + lane[1]) / 2, -0.2, 5.3, lane[1] - lane[0], 0.2, 6.2);
    for (const z of [front + 0.55, back - 0.55]) box(M.beTong, (x0 + ham) / 2, -0.01, z, ham - x0, 0.016, 0.16);
    box(brick, 32, -0.006, 20.5, 14.4, 0.012, 6.6), box(M.beTong, 32, -0.008, 20.5, 14.9, 0.012, 7.1);
    for (const x of [13, 22.4, 39.4]) tube(M.sat, x, 0, 24.9, 0.3, 0.3, 0.008, { sides: 24 }), [0, 1, 2, 3].forEach((i) => box(M.than, x - 0.15 + i * 0.1, 0.008, 24.9, 0.03, 0.002, 0.4));
  }
  function nha() {
    const look = (name, sub, icon, bg, fg, hot, more = {}) => ({ name: { name, sub, icon, bg, fg, hot, ...more } });
    shop(9, 14.7, front, 1, 3, dye("plaster", "#cfe3d2", 3), { depth: 5.8, k: 41, room: room("nhathuoc", { lining: dye("smooth", "#eef6ef"), floor: dye("floorTile", "#e9efec", 0.6), door: 0.3 }), win: "khung", roof: "phap", awn: "bat", trim: M.trang, ...look("NHÀ THUỐC KHỎE RE", "Thuốc thiệt, lời khuyên thiệt", "💊", "#1f7a5a", "#ffffff", "#bfe0c8") });
    shop(14.7, 20.5, front, 1, 2, dye("wallTile", "#4f6f9a", 0.6), { depth: 5.8, k: 42, room: room("suadt", { lining: dye("smooth", "#dfe6f0"), floor: dye("floorTile", "#c9ced6", 0.6), door: -0.3 }), win: "lam", win2: "kinh", roof: "santhuong", awn: "be", trim: M.than, ...look("SỬA ĐIỆN THOẠI KHÔI", "Bể kính, chai pin, rớt tô canh", "📱", "#1b2440", "#7ff0ff", "#eab63a", { glow: "#4fd0e8" }) });
    shop(24.3, 30, front, 1, 2, M.vang, { depth: 5.8, k: 43, room: room("buucuc", { lining: dye("smooth", "#fbf1d6"), floor: M.gachBong, door: 0.2 }), win: "vom", roof: "ngoi", awn: "ngoi", trim: M.goToi, leaf: M.sach, ...look("BƯU CỤC 417", "Gửi gì cũng tới, hơi lâu", "📮", "#1f4f96", "#ffe08a", "#c2353c") });
    shop(30, 35.7, front, 1, 3, dye("plaster", "#e9c3cd", 3), { depth: 5.8, k: 44, room: room("nganhang", { lining: dye("smooth", "#f6ecef"), floor: dye("floorTile", "#efe6e8", 0.5), door: 0.6, skirt: M.than }), win: "kinh", roof: "bang", awn: "khong", trim: M.dong, ...look("NGÂN HÀNG HEO ĐẤT", "Tiết kiệm từng đồng lẻ", "🐷", "#a8344a", "#fff3f6", "#ffd45c", { look: "dai" }) });
    shop(35.7, 41.2, front, 1, 2, M.trangVoi, { depth: 5.8, k: 45, room: room("phongkham", { lining: dye("smooth", "#e6f2f0"), floor: dye("floorTile", "#dfeae8", 0.6), door: -0.3 }), win: "chop", roof: "dauhoi", awn: "be", leaf: M.xanhNhua, ...look("PHÒNG KHÁM BÁC SĨ AN", "Khám kỹ, nói nhỏ", "🩺", "#2b6f6b", "#ffffff", "#f6b7a8") });
    // Dãy phía nam nhìn lên
    shop(25, 32.5, back, -1, 3, dye("plaster", "#b8433c", 3), { depth: 6.1, k: 46, room: room("rap", { lining: dye("smooth", "#4a2a33"), floor: dye("floorTile", "#5a4046", 0.6), skirt: M.than }), win: "tron", roof: "phap", awn: "kinh", trim: M.dong, ...look("RẠP BỜ KÊNH", "Chiếu phim, mát, ngủ được", "🎬", "#25151c", "#ffd45c", "#ff5a6a", { glow: "#ff8a3c" }) });
    shop(32.5, 37, back, -1, 2, dye("plaster", "#a9c4d6", 3), { depth: 6.1, k: 47, room: room("vetau", { lining: dye("smooth", "#e6eff4"), floor: M.go }), win: "chop", win2: "vom", roof: "ngoi", awn: "bat", trim: M.trang, ...look("VÉ TÀU GA CHỢ", "Đi đâu cũng có đường về", "🚂", "#24507a", "#ffffff", "#eab63a") });
    shop(37, 41.2, back, -1, 3, M.kem, { depth: 6.1, k: 48, room: room("nhatro", { lining: dye("smooth", "#f7ecd9"), floor: M.go, door: 0.1 }), win: "bancong", roof: "santhuong", awn: "ton", trim: M.go, ...look("NHÀ TRỌ CÔ LAN", "Giới thiệu phòng, coi tận nơi", "🏠", "#8a4a1f", "#ffe9c4", "#48a35b") });
    wall(CHO.x1 + 0.2, 0, (front + back) / 2, 0.5, 4, back - front);
  }

  // ---------- Nhà lồng chợ ----------

  function longCho() {
    const [a, b, n, s] = [26, 38, 17.9, 23.1], mid = (a + b) / 2, zc = (n + s) / 2, post = dye("paint" in Scenery.BASE ? "paint" : "gloss", "#2f6b5a");
    for (let i = 0; i < 5; i++) for (const z of [n, s]) { const x = a + (i * (b - a)) / 4; box(M.beTong, x, 0, z, 0.34, 0.42, 0.34), box(post, x, 0.42, z, 0.16, 2.9, 0.16), box(post, x, 3.16, z, 0.3, 0.14, 0.3), wall(x, 0, z, 0.34, 3, 0.34); for (const d of [-1, 1]) if (x + d > a - 0.1 && x + d < b + 0.1) rod(post, [x, 2.5, z], [x + d * 0.62, 3.2, z], 0.035, 7); }
    for (const z of [n, s]) box(post, mid, 3.3, z, b - a + 0.5, 0.18, 0.18);
    for (let i = 0; i < 5; i++) { const x = a + (i * (b - a)) / 4; box(post, x, 3.3, zc, 0.14, 0.16, s - n), rod(post, [x, 3.4, n], [x, 4.75, zc], 0.05, 7), rod(post, [x, 3.4, s], [x, 4.75, zc], 0.05, 7), rod(post, [x, 3.4, zc], [x, 4.7, zc], 0.04, 7); }
    // Mái tôn hai tầng, khe thoáng ở giữa
    const slope = Math.atan2(1.3, 2.6), long = Math.hypot(1.3, 2.6) + 0.7;
    for (const q of [-1, 1]) add(M.tonDo, new THREE.BoxGeometry(b - a + 1.4, 0.05, long), place(mid, 4.02, zc + q * 1.62, q * slope)), add(M.trangVoi, new THREE.BoxGeometry(b - a + 1.44, 0.07, 0.06), place(mid, 3.17, zc + q * 3.24, q * slope)), add(M.tonDo, new THREE.BoxGeometry(b - a - 3, 0.05, 1.1), place(mid, 5.16, zc + q * 0.46, q * slope)), box(M.trangVoi, mid, 4.66, zc + q * 0.5, b - a - 3.4, 0.32, 0.05);
    add(M.do, new THREE.CylinderGeometry(0.09, 0.09, b - a - 3, 12), place(mid, 5.4, zc, 0, 0, PI / 2));
    // Đầu hồi phía tây: bảng CHỢ GA với cái đồng hồ
    const F = H.frame(a - 0.42, zc, WEST_);
    F.box(M.trangVoi, 0, 3.35, 0, 3.1, 0.9, 0.12), F.box(M.do, 0, 4.25, 0, 3.3, 0.1, 0.2), F.sign([["CHỢ GA", 1.5], ["Sáng họp, trưa tan, chiều họp lại", 0.62]], 0, 3.8, 0.075, 2.9, 0.78, { bg: "#a8242c", fg: "#ffe08a", lit: true });
    F.tube(M.trangVoi, 0, 4.75, -0.02, 0.44, 0.44, 0.12, { rx: PI / 2, sides: 34 }), set(F, Goods.clock("#a8242c").map(([m, g]) => [m, g.scale(2.3, 2.3, 1.6)]), 0, 4.75, 0.04);
    // Sáu sạp: rau, trái cây, cá, gạo đậu, vải, bánh
    const crate = (x, z, draw) => { box(M.goSang, x, 0.62, z, 0.62, 0.05, 0.5); for (const q of [-1, 1]) box(M.go, x + q * 0.3, 0.64, z, 0.025, 0.15, 0.5), box(M.go, x, 0.64, z + q * 0.245, 0.62, 0.15, 0.025); draw(x, 0.7, z); };
    const heap = (q, r, n = 15, tall = 1) => (x, y, z) => { for (let i = 0; i < n; i++) { const t = i * 2.4, d = Math.sqrt(i / n) * 0.19; ball(Array.isArray(q) ? q[i % q.length] : q, x + Math.cos(t) * d * 1.25, y + r * tall + (1 - Math.sqrt(i / n)) * 0.09, z + Math.sin(t) * d, r, tall); } };
    const greens = (q) => (x, y, z) => { for (let i = 0; i < 6; i++) leaves(dye("leaf", q), x - 0.2 + (i % 3) * 0.2, y + 0.07, z - 0.1 + Math.floor(i / 3) * 0.2, 0.1, 0.07, 0.1, 12, 0.15), rod(M.do, [x - 0.2 + (i % 3) * 0.2 - 0.04, y + 0.03, z - 0.1 + Math.floor(i / 3) * 0.2], [x - 0.2 + (i % 3) * 0.2 + 0.04, y + 0.03, z - 0.1 + Math.floor(i / 3) * 0.2], 0.012, 5); };
    const stall = (x, z, name, bg, items) => {
      for (const q of [-1, 1]) for (const d of [-1, 1]) box(M.go, x + q * 1.05, 0, z + d * 0.42, 0.07, 0.62, 0.07);
      box(M.go, x, 0.55, z, 2.24, 0.06, 1.06), box(cloth(bg), x, 0.18, z - 0.54, 2.2, 0.4, 0.02), box(cloth(bg), x, 0.18, z + 0.54, 2.2, 0.4, 0.02), wall(x, 0, z, 2.24, 0.95, 1.1);
      items.forEach((draw, i) => crate(x - 0.72 + (i % 3) * 0.72, z + (i < 3 ? -0.26 : 0.26), draw));
      for (const q of [-1, 1]) sign([[name, 1]], x, 2.5, z + q * 0.03, 1.5, 0.34, q > 0 ? SOUTH : NORTH, { bg, fg: "#fffaf0", lit: false }), rod(M.than, [x + q * 0.6, 2.66, z], [x + q * 0.6, 3.3, z], 0.006, 4);
      rod(M.than, [x, 1.95, z], [x, 2.32, z], 0.006, 4), tube(M.tonDo, x, 1.86, z, 0.05, 0.17, 0.1, { sides: 18 }), ball(M.den1, x, 1.86, z, 0.05);
    };
    const red = gloss("#d8352b"), org = gloss("#f08a2c"), grn = gloss("#5c9a35"), yel = gloss("#f0c53a"), vio = gloss("#6a3f7a"), egg = c("#f1dcc0");
    stall(28, 19.1, "RAU DÌ CHÍN", "#2f7a46", [greens("#4f9a3c"), greens("#8fc45a"), heap([red, gloss("#e0452f")], 0.045), heap(org, 0.04, 18, 0.8), greens("#3f7f3a"), heap(c("#c9a36a"), 0.05, 13, 0.8)]);
    stall(32, 19.1, "TRÁI CÂY", "#c9562f", [heap(org, 0.055, 13), heap([yel, gloss("#e0b02c")], 0.05), heap(red, 0.055, 13), heap(grn, 0.065, 9), heap(vio, 0.032, 24), heap([gloss("#e58fb0"), gloss("#d9607f")], 0.055, 11)]);
    stall(36, 19.1, "HỘT VỊT, GẠO", "#8a5a2a", [heap(egg, 0.036, 20, 1.25), heap(c("#dfe9ec"), 0.036, 20, 1.25), heap(egg, 0.036, 20, 1.25), ...["#f6f1e2", "#a8442c", "#d9c06a"].map((q) => (x, y, z) => (add(c(q), new THREE.ConeGeometry(0.2, 0.13, 20), place(x, y + 0.06, z)), box(M.goSang, x + 0.08, y + 0.08, z, 0.03, 0.03, 0.16, { rx: -0.3 })))]);
    stall(32, 21.9, "VẢI, NÓN", "#6a4a86", [0, 1, 2, 3, 4, 5].map((i) => (x, y, z) => { for (let k = 0; k < 4; k++) add(cloth(["#d8607a", "#4f9fd0", "#eab63a", "#59b7a5", "#8d5bb0", "#e0762f"][(i + k) % 6]), new THREE.CylinderGeometry(0.05, 0.05, 0.42, 14), place(x - 0.17 + k * 0.115, y + 0.05 + (k % 2) * 0.03, z, PI / 2)); }));
    stall(36, 21.9, "BÁNH NHÀ LÀM", "#a8344a", [0, 1, 2, 3, 4, 5].map((i) => (x, y, z) => { for (let k = 0; k < 6; k++) i % 3 === 0 ? tube(M.banhMi, x - 0.18 + (k % 3) * 0.18, y, z - 0.09 + Math.floor(k / 3) * 0.18, 0.07, 0.06, 0.05, { sides: 16 }) : i % 3 === 1 ? box(c(k % 2 ? "#8fc46a" : "#f3ead6"), x - 0.18 + (k % 3) * 0.18, y, z - 0.09 + Math.floor(k / 3) * 0.18, 0.13, 0.06, 0.13) : ball(c(["#e58fb0", "#f3e2a0"][k % 2]), x - 0.18 + (k % 3) * 0.18, y + 0.04, z - 0.09 + Math.floor(k / 3) * 0.18, 0.06, 0.8); }));
    // Sạp cá: bồn nước, cá bơi trong thau
    box(M.inox, 28, 0.5, 21.9, 2.3, 0.08, 1.1), box(M.beTong, 28, 0, 21.9, 2.1, 0.5, 0.9), wall(28, 0, 21.9, 2.3, 0.95, 1.1);
    for (let i = 0; i < 3; i++) { const x = 27.25 + i * 0.75, m2 = [M.xanhNhua, M.do, M.xanhNhua][i]; tube(m2, x, 0.58, 21.9, 0.33, 0.27, 0.2, { sides: 28 }), tube(dye("gloss", "#5f93a0"), x, 0.765, 21.9, 0.3, 0.3, 0.02, { sides: 28 }), add(m2, new THREE.TorusGeometry(0.322, 0.016, 6, 34), place(x, 0.784, 21.9, PI / 2)); for (let k = 0; k < 5; k++) { const t = k * 1.26 + i, g = new THREE.SphereGeometry(1, 12, 8).scale(0.085, 0.03, 0.03); add(gloss(["#7f8f9a", "#e0762f", "#5a6a72"][i]), g, place(x + Math.cos(t) * 0.16, 0.79, 21.9 + Math.sin(t) * 0.16, 0, -t + PI / 2)), add(gloss(["#6a7a85", "#c9562f", "#4a5a62"][i]), new THREE.ConeGeometry(0.03, 0.05, 8).scale(1, 1, 0.3), place(x + Math.cos(t) * 0.16 + Math.sin(t) * 0.1, 0.79, 21.9 + Math.sin(t) * 0.16 - Math.cos(t) * 0.1, PI / 2, -t, 0)); } }
    for (const q of [-1, 1]) sign([["CÁ KÊNH KHÁC", 1]], 28, 2.5, 21.9 + q * 0.03, 1.5, 0.34, q > 0 ? SOUTH : NORTH, { bg: "#24507a", fg: "#ffffff", lit: false }), rod(M.than, [28 + q * 0.6, 2.66, 21.9], [28 + q * 0.6, 3.3, 21.9], 0.006, 4);
    for (const x of [28, 32, 36]) lampAt.push([x, 3, zc, 1.2, 5]), rod(M.than, [x, 3.02, zc], [x, 3.3, zc], 0.008, 4), tube(M.sat, x, 2.94, zc, 0.06, 0.2, 0.1, { sides: 18 }), ball(M.den1, x, 2.93, zc, 0.06);
    thing("Ngó thau cá", [28, 0.5, 21.9], [2.3, 0.6, 1.1], "thungca"), thing("Mua dĩa trái cây 15K", [32, 0.6, 19.1], [2.2, 0.5, 1.1], "traicay"), thing("Mua bánh nhà làm 12K", [36, 0.6, 21.9], [2.2, 0.5, 1.1], "banhnha");
  }

  // ---------- Sân phía tây: cây bàng, giếng nước, xe thú nhún, sân cầu lông ----------

  function sanTay() {
    shadeTree(13.2, 18.3, 5, 2.7), shadeTree(18.6, 20.6, 4.2, 2.1, true);
    const ringBench = (x, z, r) => { add(M.go, new THREE.RingGeometry(r - 0.2, r + 0.2, 40), place(x, 0.452, z, -PI / 2)), add(M.go, new THREE.CylinderGeometry(r + 0.2, r + 0.2, 0.06, 40, 1, true), place(x, 0.42, z)), add(M.beTong, new THREE.CylinderGeometry(r, r, 0.4, 30, 1, true), place(x, 0.2, z)), add(M.beTong, new THREE.CylinderGeometry(r - 0.2, r - 0.2, 0.44, 30, 1, true).scale(-1, 1, 1), place(x, 0.22, z)), wall(x, 0, z, r * 1.9, 0.48, r * 1.9); };
    ringBench(13.2, 18.3, 1.05);
    // Giếng cũ có mái ngói nhỏ
    const [gx, gz] = [22.3, 17.5];
    add(M.gachDo, new THREE.CylinderGeometry(0.62, 0.66, 0.72, 30, 1, true), place(gx, 0.36, gz)), add(M.gachDo, new THREE.CylinderGeometry(0.48, 0.48, 0.72, 30, 1, true).scale(-1, 1, 1), place(gx, 0.36, gz)), add(M.beTong, new THREE.RingGeometry(0.46, 0.7, 34), place(gx, 0.73, gz, -PI / 2)), add(M.beTong, new THREE.CylinderGeometry(0.7, 0.7, 0.07, 34, 1, true), place(gx, 0.7, gz)), tube(gloss("#2b4a52"), gx, 0.2, gz, 0.47, 0.47, 0.02, { sides: 30 });
    for (const s of [-1, 1]) box(M.goToi, gx + s * 0.6, 0.7, gz, 0.08, 1.35, 0.08), add(M.ngoi ?? M.tonDo, new THREE.BoxGeometry(1.7, 0.05, 0.72), place(gx, 2.16, gz + s * 0.28, s * 0.62));
    rod(M.goToi, [gx - 0.6, 1.72, gz], [gx + 0.6, 1.72, gz], 0.045, 10), rod(M.giay, [gx, 1.7, gz], [gx, 1.06, gz], 0.009, 5), tube(M.go, gx, 0.86, gz, 0.13, 0.1, 0.2, { sides: 16 }), add(M.sat, new THREE.TorusGeometry(0.12, 0.007, 5, 18, PI), place(gx, 1.04, gz)), wall(gx, 0, gz, 1.3, 1.9, 1.3);
    thing("Ngó xuống giếng", [gx, 0.3, gz], [1.4, 1.1, 1.4], "gieng");
    // Xe thú nhún hình con gà, máy bỏ xu
    const [kx, kz] = [16.6, 16.4];
    box(gloss("#c2353c"), kx, 0, kz, 1.1, 0.24, 0.6), box(gloss("#eab63a"), kx, 0.24, kz, 1.0, 0.03, 0.5), tube(M.sat, kx, 0.27, kz, 0.07, 0.1, 0.16), add(gloss("#f3f1ea"), new THREE.SphereGeometry(0.32, 26, 18).scale(1.3, 0.9, 0.85), place(kx, 0.72, kz)), add(gloss("#f3f1ea"), new THREE.SphereGeometry(0.17, 22, 16).scale(1, 1.25, 1), place(kx + 0.4, 1.06, kz)), add(gloss("#eab63a"), new THREE.ConeGeometry(0.06, 0.16, 12), place(kx + 0.61, 1.05, kz, 0, 0, -PI / 2));
    for (let i = 0; i < 3; i++) ball(gloss("#d8352b"), kx + 0.33 + i * 0.08, 1.28 - Math.abs(i - 1) * 0.03, kz, 0.055), add(gloss(["#2f78c4", "#48a35b", "#d8352b"][i]), new THREE.SphereGeometry(0.1, 14, 10).scale(1.8, 0.7, 0.4), place(kx - 0.46, 0.84 + i * 0.07, kz + (i - 1) * 0.08, 0, 0, -0.7));
    for (const s of [-1, 1]) ball(M.than, kx + 0.51, 1.12, kz + s * 0.12, 0.028), add(gloss("#eab63a"), new THREE.SphereGeometry(0.2, 16, 12).scale(1.1, 0.7, 0.3), place(kx - 0.05, 0.76, kz + s * 0.27)), rod(M.inox, [kx + 0.28, 0.98, kz], [kx + 0.28, 0.98, kz + s * 0.25], 0.016, 8);
    box(gloss("#a8242c"), kx, 0.98, kz, 0.3, 0.05, 0.24), box(gloss("#2f78c4"), kx - 0.85, 0, kz, 0.24, 0.92, 0.24), sign([["2K", 1]], kx - 0.85, 0.7, kz + 0.125, 0.2, 0.16, SOUTH, { bg: "#ffe36a", fg: "#a8242c", lit: false, frame: false }), wall(kx - 0.1, 0, kz, 1.7, 1.2, 0.62);
    thing("Cưỡi gà nhún 2K", [kx, 0.2, kz], [1.5, 1.1, 0.7], "xethu");
    // Sân cầu lông kẻ vạch, lưới thật
    const [cx, cz, w, d] = [17.6, 27.6, 11.4, 4.6], green = dye("matte", "#3f8f6f"), ln = c("#f6f4ea");
    box(green, cx, -0.012, cz, w + 0.9, 0.02, d + 0.9);
    for (const s of [-1, 1]) box(ln, cx, 0.006, cz + s * d / 2, w, 0.006, 0.05), box(ln, cx + s * w / 2, 0.006, cz, 0.05, 0.006, d), box(ln, cx + s * 1.7, 0.006, cz, 0.05, 0.006, d), box(ln, cx + s * (1.7 + (w / 2 - 1.7) / 2), 0.006, cz, w / 2 - 1.7, 0.006, 0.05), rod(M.sat, [cx, 0, cz + s * (d / 2 + 0.1)], [cx, 1.5, cz + s * (d / 2 + 0.1)], 0.03), tube(M.sat, cx, 0, cz + s * (d / 2 + 0.1), 0.14, 0.17, 0.06), wall(cx, 0, cz + s * (d / 2 + 0.1), 0.2, 1.5, 0.2);
    for (let i = 0; i <= 30; i++) rod(M.than, [cx, 0.82, cz - d / 2 - 0.1 + (i * (d + 0.2)) / 30], [cx, 1.46, cz - d / 2 - 0.1 + (i * (d + 0.2)) / 30], 0.0035, 3);
    for (let i = 0; i < 6; i++) rod(M.than, [cx, 0.84 + i * 0.12, cz - d / 2 - 0.1], [cx, 0.84 + i * 0.12, cz + d / 2 + 0.1], 0.0035, 3);
    box(M.trang, cx, 1.45, cz, 0.02, 0.06, d + 0.2), wall(cx, 0, cz, 0.1, 1.5, d + 0.2);
    box(M.go, 13.4, 0.42, 30.35, 1.5, 0.05, 0.36), [-0.6, 0.6].forEach((s) => box(M.goToi, 13.4 + s, 0, 30.35, 0.06, 0.42, 0.32)), wall(13.4, 0, 30.35, 1.5, 0.48, 0.4);
    for (const [s, q] of [[-0.3, "#c2353c"], [0.25, "#2f78c4"]]) add(gloss(q), new THREE.TorusGeometry(0.11, 0.009, 7, 26).scale(0.85, 1.1, 1), place(13.4 + s, 0.476, 30.28, PI / 2, 0, s)), add(M.trang, new THREE.CircleGeometry(0.1, 22).scale(0.85, 1.1, 1), place(13.4 + s, 0.475, 30.28, -PI / 2)), rod(M.than, [13.4 + s, 0.476, 30.4], [13.4 + s + 0.03, 0.476, 30.5], 0.01, 6);
    thing("Đánh cầu lông", [cx, 0, cz], [0.6, 1.5, 4.4], "caulong");
    // Lưng mấy căn nhà trong hẻm: ống nước, tranh tường, dây phơi, chậu cây
    const V = H.frame(8.42, 20.8, EAST_);
    V.box(M.gachOp, 0, 0, 0, 12.6, 0.78, 0.12), V.box(M.trangVoi, 0, 0.78, 0.01, 12.6, 0.07, 0.16), V.wall(0, 0, -0.1, 12.6, 3, 0.3);
    V.sign([], 1.6, 1.75, 0.05, 6.2, 2.9, { bg: "transparent", lit: false, frame: false, art: mural });
    for (let i = 0; i < 4; i++) plant(9, 24.4 + i * 0.66, 0.9, i % 2 ? "hoa" : "dai");
    motorbike(10.2, 25.9, "#4f9fd0", 0.1), motorbike(11.1, 25.9, "#c2353c", 0.05);
    for (const [a, b] of [[[9, 4, 16.5], [20.4, 4.4, 24.6]], [[20.4, 4.3, 15], [9, 4.3, 24]], [[20.6, 4, 15], [25.6, 4, 18]], [[38.4, 4, 18], [41, 4.2, 15]], [[38.4, 4, 23], [41, 4.2, 26.2]]]) {
      const at = (t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t - (i === 1 ? Math.sin(t * PI) * 0.5 : 0)), n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.9);
      for (let i = 0; i < n; i++) rod(M.than, at(i / n), at((i + 1) / n), 0.006, 4), i && ball(M.den1, at(i / n)[0], at(i / n)[1] - 0.05, at(i / n)[2], 0.038);
    }
    for (const [x, z] of [[11, 22.6], [24.9, 16.1], [24.9, 25], [39.6, 20.5]]) tube(M.sat, x, 0, z, 0.1, 0.14, 0.35), tube(M.sat, x, 0, z, 0.035, 0.055, 3.1, { sides: 10 }), ball(M.den1, x, 3.22, z, 0.16), tube(M.sat, x, 3.34, z, 0.05, 0.2, 0.08, { sides: 16 }), wall(x, 0, z, 0.24, 3, 0.24), lampAt.push([x, 3.22, z, 1.2, 6]);
    bench(21.8, 22.6), bench(10.9, 20.9, 1);
    // Bảng chỉ đường giữa sân
    rod(M.goToi, [24, 0, 20.4], [24, 2.6, 20.4], 0.05, 10), ball(M.dong, 24, 2.64, 20.4, 0.06), wall(24, 0, 20.4, 0.2, 2.6, 0.2);
    for (const [t, y, f, off] of [["NHÀ LỒNG CHỢ ▶", 2.3, SOUTH, 0.55], ["◀ RA HẺM 417", 1.98, SOUTH, -0.55], ["BỜ KÊNH ▲", 1.66, SOUTH, 0]]) for (const q of [0, PI]) sign([[q ? t.replace(/[▶◀]/g, (m) => (m === "▶" ? "◀" : "▶")) : t, 1]], 24 + off, y, 20.4 + (q ? -0.062 : 0.062), 1.25, 0.26, f + q, { bg: "#2f6b52", fg: "#fff3cf", lit: false, frame: false });
  }
  // Tranh tường: đoàn tàu chạy qua xóm
  function mural(k, w, h) {
    const sky = k.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#f6b26b"), sky.addColorStop(0.6, "#fbe3b4"), (k.fillStyle = sky), k.beginPath(), k.roundRect(w * 0.01, h * 0.02, w * 0.98, h * 0.96, h * 0.05), k.fill(), k.save(), k.clip();
    (k.fillStyle = "#fff6dc"), k.beginPath(), k.arc(w * 0.78, h * 0.3, h * 0.15, 0, 7), k.fill();
    [["#8fb7a5", 0.56, 0.1], ["#5f9583", 0.66, 0.07]].forEach(([q, y, a], j) => { k.fillStyle = q, k.beginPath(), k.moveTo(0, h); for (let x = 0; x <= 40; x++) k.lineTo((x / 40) * w, h * (y + Math.sin(x * 0.5 + j * 2) * a)); k.lineTo(w, h), k.fill(); });
    for (let i = 0; i < 9; i++) { const x = w * (0.02 + i * 0.11), t = h * (0.16 + ((i * 7) % 4) * 0.05); k.fillStyle = ["#c2553c", "#e3b04b", "#4f7f9a", "#d98aa0", "#6f9a5c"][i % 5], k.fillRect(x, h * 0.78 - t, w * 0.09, t), (k.fillStyle = "#7a3b2a"), k.beginPath(), k.moveTo(x - w * 0.008, h * 0.78 - t), k.lineTo(x + w * 0.045, h * 0.7 - t), k.lineTo(x + w * 0.098, h * 0.78 - t), k.fill(), (k.fillStyle = "#ffe9a8"); for (let j = 0; j < 4; j++) k.fillRect(x + w * (0.016 + (j % 2) * 0.036), h * 0.81 - t + Math.floor(j / 2) * h * 0.075, w * 0.022, h * 0.045); }
    k.fillStyle = "#3a3f4a", k.fillRect(0, h * 0.9, w, h * 0.02); for (let i = 0; i < 30; i++) k.fillRect((i / 30) * w, h * 0.92, w * 0.012, h * 0.025);
    [["#2f6b52", 0.62], ["#c2353c", 0.42], ["#e0a53a", 0.22]].forEach(([q, x], i) => { k.fillStyle = q, k.beginPath(), k.roundRect(w * x, h * 0.72, w * 0.185, h * 0.155, h * 0.02), k.fill(), (k.fillStyle = "#dff1fb"); for (let j = 0; j < 4; j++) k.fillRect(w * (x + 0.014 + j * 0.043), h * 0.75, w * 0.03, h * 0.055); (k.fillStyle = "#25272a"); for (const a of [0.035, 0.15]) k.beginPath(), k.arc(w * (x + a), h * 0.885, h * 0.025, 0, 7), k.fill(); });
    (k.fillStyle = "#fffdf5"), [0, 1, 2, 3].forEach((i) => (k.beginPath(), k.arc(w * (0.79 - i * 0.05), h * (0.66 - i * 0.05), h * (0.03 + i * 0.012), 0, 7), k.fill()));
    k.restore(), Print.write(k, "GA CHỢ, CHỖ NÀO CŨNG LÀ TRẠM", w * 0.36, h * 0.16, w * 0.62, h * 0.1, { color: "#7a2a22" });
  }

  // Lưng tiệm 11/7: bản thân tiệm chỉ hiện khi đứng ngoài phố, nên mặt sau này luôn đứng đây che cho kín
  function lungTiem() {
    const w = TIEM.x1 - TIEM.x0, F = H.frame((TIEM.x0 + TIEM.x1) / 2, TIEM.z0 - 0.04, NORTH), grey = dye("metal", "#9aa3ab");
    F.box(M.trangVoi, 0, 0, -0.03, w, 3.5, 0.08), F.box(M.gachOp, 0, 0, 0.03, w, 0.9, 0.05), F.box(gloss("#e0762f"), 0, 2.9, 0.03, w, 0.13, 0.05), F.box(gloss("#2f8f55"), 0, 2.74, 0.03, w, 0.13, 0.05), F.box(gloss("#c2353c"), 0, 2.58, 0.03, w, 0.13, 0.05), F.box(M.trangVoi, 0, 3.5, 0.02, w + 0.1, 0.1, 0.3);
    for (const s of [-1, 1]) box(M.trangVoi, F.P(s * (w / 2 - 0.04), 0, 0)[0], 0, TIEM.z0 + 0.96, 0.1, 3.5, 1.96, { solid: true });
    wall((TIEM.x0 + TIEM.x1) / 2, 0, TIEM.z0, w, 3.4, 0.2);
    // Cửa nhập hàng, mái che nhỏ, hai cục nóng, ống nước, thùng hàng
    F.box(grey, 2.4, 0, 0.07, 1.16, 2.16, 0.07), F.box(gloss("#4f6a7a"), 2.4, 0.03, 0.11, 1, 2.05, 0.04), F.box(M.inox, 2.4, 0.06, 0.135, 0.94, 0.3, 0.01), F.rod(M.inox, [2.02, 0.85, 0.18], [2.02, 1.25, 0.18], 0.016), F.box(M.kinh, 2.4, 1.42, 0.135, 0.46, 0.4, 0.01), F.box(M.tonXanh, 2.4, 2.24, 0.42, 1.6, 0.03, 0.8, { rx: 0.18 });
    F.sign([["CỬA NHẬP HÀNG", 1.1], ["Khách đi cửa trước giùm Habibo", 0.72]], 2.4, 1.18, 0.137, 0.84, 0.28, { bg: "#ffe36a", fg: "#25272a", lit: false, frame: false });
    for (const u of [-3.6, -2.4]) { F.box(M.trang, u, 1.5, 0.27, 0.86, 0.6, 0.32), F.tube(M.than, u - 0.14, 1.8, 0.432, 0.24, 0.24, 0.012, { rx: PI / 2, sides: 26 }), [0.08, 0.15, 0.22].forEach((r) => F.add(M.inox, new THREE.TorusGeometry(r, 0.006, 5, 26), u - 0.14, 1.8, 0.445)), F.ball(M.inox, u - 0.14, 1.8, 0.45, 0.035); for (let i = 0; i < 6; i++) F.box(M.than, u + 0.3, 1.58 + i * 0.08, 0.432, 0.16, 0.022, 0.004); for (const s of [-0.3, 0.3]) F.box(M.sat, u + s, 1.46, 0.24, 0.035, 0.04, 0.42), F.rod(M.sat, [u + s, 1.46, 0.43], [u + s, 1.16, 0.06], 0.014, 6); F.rod(M.trang, [u + 0.36, 1.62, 0.12], [u + 0.36, 0.05, 0.12], 0.02, 7); }
    F.rod(M.beTong, [-0.9, 0, 0.1], [-0.9, 3.5, 0.1], 0.05, 10), [0.9, 2.3].forEach((y) => F.box(M.sat, -0.9, y, 0.08, 0.15, 0.04, 0.12));
    for (let i = 0; i < 4; i++) set(F, boxParcel(i, 1.35), 3.7 + (i % 2) * 0.58, i < 2 ? 0 : 0.34 + (i % 3) * 0.03, 0.36, (i - 1.5) * 0.08); F.wall(4, 0, 0.3, 1.3, 0.8, 0.55);
    F.sign([], 0.5, 1.72, 0.07, 1.9, 1.3, { bg: "transparent", lit: false, frame: false, art: (k, W, h) => { // Habibo giơ ngón cái, vẽ kiểu sơn phun
      k.fillStyle = "#ffe08a", k.beginPath(), k.arc(W * 0.5, h * 0.5, h * 0.46, 0, 7), k.fill(), (k.strokeStyle = "#c2353c"), (k.lineWidth = h * 0.03), k.stroke(), (k.font = `${h * 0.5}px "Segoe UI Emoji", sans-serif`), (k.textAlign = "center"), (k.textBaseline = "middle"), (k.fillStyle = "#000"), k.fillText("👍", W * 0.5, h * 0.42), Print.write(k, "MỞ CỬA 11 TIẾNG, 7 NGÀY", W * 0.5, h * 0.78, W * 0.4, h * 0.09, { color: "#a8242c" });
    } });
  }

  // ---------- Hai lối vô: vườn nhỏ từ trong hẻm, ngõ từ bờ kênh ----------

  function loiVao() {
    const path = dye("paving", "#b9a58a", 0.5);
    // Vườn: lối lát gạch đi vòng dưới gốc cây, qua cổng vòm dưới căn nhà
    box(path, 4.9, 0, 35.5, 4.9, 0.014, 1.5), box(path, 7.05, 0, 32.9, 1.1, 0.014, 3.9), box(path, 9.1, 0, 30.7, 4, 0.014, 2.3);
    box(M.kem, 9.2, 0, 28.25, 3, 6.4, 2.5, { solid: true }), box(M.kem, 9.2, 0, 32.35, 3, 6.4, 0.62, { solid: true }), box(M.kem, 8.08, 0, 34.83, 0.76, 6.4, 4.34, { solid: true }) /* chừa quán trà sữa bên trong */, box(M.kem, 9.2, 2.9, 30.75, 3, 3.5, 2.6);
    for (const [x, f] of [[7.69, WEST_], [10.71, EAST_]]) { const F = H.frame(x, 30.75, f); F.box(M.trangVoi, 0, 2.82, 0.03, 2.9, 0.16, 0.14), [-1, 1].forEach((s) => F.box(M.gachDo, s * 1.36, 0, 0.04, 0.2, 2.84, 0.14)), F.sign([[f > 0 ? "RA HẺM 417" : "VÔ CHỢ GA", 1.3], [f > 0 ? "đi ngang vườn, đừng đạp rau" : "đi thẳng là tới", 0.66]], 0, 3.34, 0.06, 2.2, 0.52, { bg: f > 0 ? "#2f6b52" : "#a8242c", fg: "#ffe08a", lit: true }), [-1, 1].forEach((s) => H.WIN.chop(F, s * 2.9, 4, 1, 1, M.xanh, M.kem)); }
    lampHangAt(9.2, 2.6, 30.75);
    // Vách nhà nhìn xuống vườn: cửa sổ, chậu hoa, giàn leo, ống nước, chân tường ốp gạch
    const Y = H.frame(7.69, 30.75, WEST_), blue = H.frame(5.4, 36.98, NORTH), yel = H.frame(5.4, 27.02, SOUTH);
    for (const [a, b] of [[-6.25, -1.5], [1.5, 3.75]]) Y.box(M.gachOp, (a + b) / 2, 0, 0.02, b - a, 0.62, 0.05), Y.box(M.trangVoi, (a + b) / 2, 0.62, 0.03, b - a, 0.06, 0.08);
    Y.box(M.trangVoi, -1.25, 3.72, 0.03, 10, 0.1, 0.1);
    for (const [u, y, kind] of [[-3.4, 1.3, "khung"], [-5, 4, "khung"], [-2.9, 4, "vom"], [2.7, 4, "khung"]]) H.WIN[kind](Y, u, y, Math.round(u * 3), 1.6, M.xanh, M.kem);
    Y.rod(M.beTong, [-4.55, 0, 0.09], [-4.55, 6.3, 0.09], 0.045, 10), [1, 2.6, 4.6].forEach((y) => Y.box(M.sat, -4.55, y, 0.07, 0.14, 0.04, 0.12));
    for (let i = 0; i < 9; i++) leaves(M.la, 7.6, 0.5 + i * 0.36, 36.5 - Math.sin(i * 0.8) * 0.22, 0.12, 0.26, 0.42 - i * 0.02, 34, 0.24), i % 3 === 1 && leaves(M.hoaGiay, 7.52, 0.6 + i * 0.36, 36.4, 0.1, 0.2, 0.3, 16, 0.18);
    for (const u of [-2.2, -0.4, 1.4]) for (let i = 0; i < 3; i++) leaves(M.la, 5.4 - u, 2.2 - i * 0.7, 36.86, 0.5, 0.42, 0.1, 30, 0.26);
    for (let i = 0; i < 7; i++) rod(M.go, [3.1 + i * 0.75, 0, 27.12], [3.1 + i * 0.75, 1.9, 27.12], 0.02, 6), i < 6 && rod(M.go, [3.1 + i * 0.75, 0.6, 27.12], [3.85 + i * 0.75, 1.4, 27.12], 0.012, 5), i % 2 || leaves(M.la, 3.3 + i * 0.75, 1.3, 27.2, 0.4, 0.5, 0.1, 40, 0.24);
    // Cỏ mọc quanh lối đi, đá lót bước
    const lane2 = (x, z) => (z > 34.6 && z < 36.4) || (x > 6.3 && z > 29.4) || (Math.abs(x - 4) < 0.5 && Math.abs(z - 30.3) < 0.9);
    for (let i = 0; i < 420; i++) { const x = 2.75 + R(4.8, 0), z = 27.2 + R(9.6, 0), a = i * 2.4; lane2(x, z) || blade(dye("blade", ["#5c9a45", "#8ab857", "#4d8f45"][i % 3]), [x, 0, z], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5], 0.12 + (i % 4) * 0.03, 0.025, 0.04); }
    for (let i = 0; i < 5; i++) tube(M.beTong, 5.1 + (i % 2) * 0.16, 0, 34.1 - i * 0.78, 0.2, 0.22, 0.03, { sides: 9 });
    wall(5.4, 0, 27.05, 6.2, 3, 0.2), wall(5.4, 0, 36.95, 6.2, 3, 0.2), wall(5.6, 0, 33.4, 0.5, 3, 0.5), wall(5.2, 0, 28.6, 0.4, 3, 0.4);
    for (const s of [0, 1]) { const z = gate[s] + (s ? 0.12 : -0.12); box(M.gachDo, 2.52, 0, z, 0.34, 2.5, 0.26), box(M.trangVoi, 2.52, 2.5, z, 0.44, 0.1, 0.36), ball(M.den1, 2.52, 2.72, z, 0.11), wall(2.52, 0, z, 0.34, 2.5, 0.26); }
    for (const s of [0, 1]) { const z = gate[s] + (s ? -0.02 : 0.02), q = s ? -1 : 1; for (let i = 0; i < 6; i++) rod(M.sat, [2.7 + i * 0.12, 0.12, z + q * 0.02], [2.7 + i * 0.12, 1.5 + Math.sin(i * 0.6) * 0.14, z + q * 0.02], 0.012, 6); for (const y of [0.2, 1.3]) rod(M.sat, [2.64, y, z + q * 0.02], [3.36, y, z + q * 0.02], 0.016, 6); } // hai cánh cổng mở sẵn
    sign([["CHỢ GA", 1.3], ["lối này nè", 0.7]], 2.3, 2.9, (gate[0] + gate[1]) / 2, 1.5, 0.5, WEST_, { bg: "#a8242c", fg: "#ffe08a", lit: true }), rod(M.sat, [2.46, 3.1, gate[0]], [2.46, 3.1, gate[1]], 0.025);
    for (const [x, z] of [[3.4, 28.4], [6.6, 27.7], [3.3, 31.2], [4.3, 32.4], [8.0, 36.5]]) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.1 + (i % 5) * 0.08; rod(c("#4d7a3a"), [x + Math.cos(a) * r, 0, z + Math.sin(a) * r], [x + Math.cos(a) * r, 0.24 + (i % 3) * 0.05, z + Math.sin(a) * r], 0.007, 4), ball(c(["#e8566f", "#f5c542", "#ffffff", "#8d6bc0"][(i + Math.round(x)) % 4]), x + Math.cos(a) * r, 0.26 + (i % 3) * 0.05, z + Math.sin(a) * r, 0.034, 0.7); }
    leaves(M.la, 4.4, 0.32, 27.6, 1.6, 0.3, 0.3, 120, 0.3), leaves(M.la, 3.2, 0.3, 33.6, 0.3, 0.3, 0.7, 50, 0.3);
    box(M.go, 4, 0.4, 30.3, 0.4, 0.05, 1.4), [-0.5, 0.5].forEach((s) => box(M.goToi, 4, 0, 30.3 + s, 0.34, 0.4, 0.06)), box(M.go, 3.82, 0.45, 30.3, 0.04, 0.42, 1.4), wall(4, 0, 30.3, 0.44, 0.48, 1.4); // ghế gỗ trong vườn
    // Ngõ ra bờ kênh: cổng chào, dây đèn, xe đạp dựa tường
    const mid = (lane[0] + lane[1]) / 2, wide = lane[1] - lane[0];
    for (const s of [-1, 1]) box(M.sat, mid + s * (wide / 2 - 0.16), 0, 2.3, 0.12, 3.5, 0.12), wall(mid + s * (wide / 2 - 0.16), 0, 2.3, 0.14, 3, 0.14), wall(mid + s * (wide / 2 + 0.1), 0, 8.4, 0.3, 4, 12.4);
    for (const q of [0, PI]) sign([["CHỢ GA 417", 1.3], [q ? "vô đây, có cá kênh khác" : "mời ra kênh hóng gió", 0.62]], mid, 3.24, 2.3 + (q ? -0.08 : 0.08), wide - 0.3, 0.72, q, { bg: "#a8242c", fg: "#ffe08a", lit: true });
    for (let j = 0; j < 4; j++) { const z = 4 + j * 2.9; for (let i = 0; i < 6; i++) { const at = (t) => [lane[0] + 0.05 + (wide - 0.1) * t, 3.7 - Math.sin(t * PI) * 0.35, z]; rod(M.than, at(i / 6), at((i + 1) / 6), 0.006, 4), i && ball(M.den1, at(i / 6)[0], at(i / 6)[1] - 0.05, z, 0.038); } }
    for (let i = 0; i < 5; i++) plant(lane[0] + 0.36, 4.2 + i * 2.1, 0.85, i % 2 ? "dai" : "hoa");
    const Q = H.frame(lane[1] + 0.02, 8.6, WEST_);
    Q.box(M.goToi, 0, 1, 0.02, 2.2, 1.24, 0.04), ["phim", "bong", "nhac"].forEach((name, i) => Q.sign([], (i - 1) * 0.68, 1.62, 0.055, 0.58, 0.82, { bg: "#f5efe0", lit: false, kind: "anh", tilt: (i - 1) * 0.02, sharp: 620, art: Print.sheet(name) })), Q.box(M.tonXanh, 0, 2.34, 0.24, 2.5, 0.03, 0.5, { rx: 0.2 });
    lampAt.push([mid, 3.4, 8.6, 1, 5]);
    // Bốn khúc vách của ngõ: chân ốp gạch, cửa sổ, tranh tường, thùng thư, đồng hồ nước, giàn lá
    const vach = (x, way, z0, z1, base) => { const F = H.frame(x, (z0 + z1) / 2, way), up = way > 0 ? -1 : 1, at = (z) => up * (z - (z0 + z1) / 2); F.box(base, 0, 0, 0.03, z1 - z0, 0.78, 0.06), F.box(M.trangVoi, 0, 0.78, 0.04, z1 - z0, 0.06, 0.1); return [F, at]; };
    const vine = (x, z, high, wide) => { for (let i = 0; i < 8; i++) leaves(M.la, x, 0.25 + (i * high) / 8, z + Math.sin(i * 1.3) * 0.14, 0.08, 0.24, wide * (1 - i * 0.06), 30, 0.22), i % 2 && leaves(M.hoaGiay, x, 0.3 + (i * high) / 8, z, 0.11, 0.18, wide * 0.8, 9, 0.16); };
    const [A, az] = vach(20.6, EAST_, 2.5, 8.2, M.gachOp);
    A.sign([], az(5.5), 1.08, 0.02, 4.3, 1.66, { bg: "transparent", lit: false, frame: false, sharp: 1500, art: tranhKenh }), A.box(M.goToi, az(7.9), 0, 0.05, 0.09, 3.4, 0.09);
    const [B2, bz] = vach(20.5, EAST_, 8.9, 14.5, M.beTong);
    H.WIN.khung(B2, bz(10.4), 1.25, 3, 1.5, M.trang, M.trang), H.WIN.khung(B2, bz(13.2), 1.25, 5, 1.5, M.trang, M.trang);
    B2.box(M.trang, bz(11.8), 1.35, 0.09, 0.4, 0.52, 0.16), B2.box(M.kinh, bz(11.8), 1.6, 0.175, 0.24, 0.18, 0.01), B2.rod(M.beTong, [bz(11.8), 1.87, 0.06], [bz(11.8), 3.1, 0.06], 0.02, 8), B2.rod(M.beTong, [bz(11.68), 0.84, 0.06], [bz(11.68), 1.35, 0.06], 0.02, 8);
    const [C2, cz] = vach(24.2, WEST_, 2.5, 7.3, M.gachDo);
    H.WIN.khung(C2, cz(4), 1.25, 2, 1.5, M.sach, M.trangVoi), vine(24.1, 5.7, 3, 0.42);
    C2.sign([["CƠM NHÀ LÀM", 1.2], ["cửa chính quẹo ra kênh", 0.7]], cz(6.75), 1.75, 0.04, 0.95, 0.42, { bg: "#7a4a8a", fg: "#ffffff", lit: false });
    const [D2, dz] = vach(24.3, WEST_, 9.9, 14.5, M.gachDo);
    H.WIN.khung(D2, dz(11), 1.25, 4, 1.5, M.sach, M.trangVoi), vine(24.2, 14, 3.3, 0.36);
    D2.box(M.goToi, dz(12.75), 1.06, 0.03, 1.34, 0.92, 0.04), D2.box(M.tonDo, dz(12.75), 2.02, 0.16, 1.5, 0.03, 0.36, { rx: 0.25 });
    for (let i = 0; i < 6; i++) { const u = dz(12.75) + ((i % 3) - 1) * 0.42, y = i < 3 ? 1.54 : 1.1; D2.box(gloss(["#2f6ac0", "#c2353c", "#48a35b", "#eab63a", "#8d5bb0", "#2f8071"][i]), u, y, 0.12, 0.36, 0.38, 0.16), D2.box(M.than, u, y + 0.28, 0.202, 0.24, 0.022, 0.006), D2.sign([[["417/1", "417/3", "417/5", "417/7", "417/9", "Abi"][i], 1]], u, y + 0.12, 0.204, 0.2, 0.09, { bg: "#fff6dc", fg: "#25272a", lit: false, frame: false }), i % 2 || D2.box(M.trang, u + 0.03, y + 0.27, 0.215, 0.15, 0.08, 0.004, { rx: 0.3, rz: 0.1 }); }
    box(M.kem, 8.65, 0, 11.6, 0.5, 9, 6), box(M.kem, 41.4, 0, 11.6, 0.5, 6.4, 6); // bịt hai khe cuối dãy
  }
  // Tranh tường ngoài ngõ: dưới nước có cá chép, sen, trên nước có ghe trái cây. Vẽ thẳng lên vách nên chừa nền trong
  function tranhKenh(k, w, h) {
    const wave = (y, color, amp, n) => { (k.fillStyle = color), k.beginPath(), k.moveTo(0, h); for (let i = 0; i <= 60; i++) k.lineTo((i / 60) * w, h * y + Math.sin((i / 60) * n * 6.28) * h * amp); k.lineTo(w, h), k.fill(); };
    const egg = (x, y, a, b, color, turn = 0) => { (k.fillStyle = color), k.beginPath(), k.ellipse(x * w, y * h, a * h, b * h, turn, 0, 7), k.fill(); };
    k.beginPath(), k.roundRect(w * 0.005, h * 0.02, w * 0.99, h * 0.96, h * 0.08), k.clip();
    (k.fillStyle = "#ffe2b0"), k.fillRect(0, 0, w, h), egg(0.84, 0.3, 0.15, 0.15, "#ff9a5a");
    for (const [x, y, s] of [[0.1, 0.14, 1], [0.44, 0.1, 0.8], [0.68, 0.17, 0.9]]) egg(x, y, 0.1 * s, 0.035 * s, "#fffaf0"), egg(x + 0.02, y - 0.03 * s, 0.06 * s, 0.04 * s, "#fffaf0");
    for (let i = 0; i < 9; i++) { const x = 0.02 + i * 0.115, b = 0.16 + ((i * 7) % 4) * 0.03; (k.fillStyle = ["#e98b6a", "#f2c05a", "#8fc0a0", "#d9788a"][i % 4]), k.fillRect(x * w, h * (0.47 - b), w * 0.1, h * b), (k.fillStyle = "#fff3d6"); for (let j = 0; j < 3; j++) k.fillRect((x + 0.014 + j * 0.028) * w, h * (0.5 - b), w * 0.016, h * 0.045); }
    wave(0.47, "#69b7c0", 0.008, 9), wave(0.58, "#3f98ab", 0.012, 7), wave(0.74, "#2b7590", 0.012, 5);
    (k.fillStyle = "#7a3f22"), k.beginPath(), k.moveTo(w * 0.3, h * 0.43), k.quadraticCurveTo(w * 0.42, h * 0.66, w * 0.56, h * 0.43), k.quadraticCurveTo(w * 0.43, h * 0.5, w * 0.3, h * 0.43), k.fill();
    for (let i = 0; i < 11; i++) egg(0.355 + i * 0.014, 0.425 - (i % 3) * 0.035, 0.03, 0.03, ["#e0852f", "#6fa84a", "#c2353c", "#f5c542"][i % 4]);
    egg(0.525, 0.33, 0.032, 0.036, "#e8b48c"), (k.fillStyle = "#8a5aa8"), k.fillRect(w * 0.516, h * 0.36, w * 0.018, h * 0.1), (k.fillStyle = "#f0d28a"), k.beginPath(), k.moveTo(w * 0.502, h * 0.32), k.lineTo(w * 0.525, h * 0.24), k.lineTo(w * 0.548, h * 0.32), k.fill();
    for (const [x, y, s, q, way] of [[0.14, 0.72, 1, "#f2683c", 1], [0.33, 0.85, 0.85, "#fff6e6", -1], [0.62, 0.76, 1.1, "#ffb03a", -1], [0.84, 0.87, 0.8, "#f2683c", 1]]) {
      k.save(), k.translate(x * w, y * h), k.scale(way * s * h, s * h), (k.fillStyle = q), k.beginPath(), k.ellipse(0, 0, 0.13, 0.055, 0, 0, 7), k.fill(), k.beginPath(), k.moveTo(-0.1, 0), k.quadraticCurveTo(-0.2, -0.1, -0.22, -0.07), k.quadraticCurveTo(-0.17, 0, -0.22, 0.08), k.quadraticCurveTo(-0.19, 0.08, -0.1, 0), k.fill();
      (k.fillStyle = q === "#fff6e6" ? "#f2683c" : "#fff6e6"), k.beginPath(), k.ellipse(-0.01, -0.02, 0.035, 0.03, 0.3, 0, 7), k.fill(), k.beginPath(), k.ellipse(0.06, -0.03, 0.025, 0.018, 0, 0, 7), k.fill(), (k.fillStyle = "#25272a"), k.beginPath(), k.arc(0.095, -0.012, 0.008, 0, 7), k.fill(), k.restore();
    }
    for (const [x, y] of [[0.05, 0.6], [0.24, 0.62], [0.74, 0.6], [0.94, 0.63]]) { egg(x, y, 0.09, 0.028, "#4f9a5a"), egg(x + 0.03, y + 0.02, 0.06, 0.02, "#6fb56a"); for (let i = -2; i <= 2; i++) egg(x + i * 0.007, y - 0.06 + Math.abs(i) * 0.012, 0.018, 0.05, i % 2 ? "#f7a8c0" : "#ee7f9f", i * 0.35); }
    (k.strokeStyle = "rgba(255,255,255,.55)"), (k.lineWidth = h * 0.008), (k.lineCap = "round");
    for (let i = 0; i < 16; i++) { const x = ((i * 0.37) % 1) * w, y = h * (0.52 + ((i * 0.23) % 0.42)); k.beginPath(), k.moveTo(x, y), k.quadraticCurveTo(x + h * 0.05, y - h * 0.02, x + h * 0.1, y), k.stroke(); }
    Print.write(k, "KÊNH SẠCH, CÁ VUI", w * 0.5, h * 0.945, w * 0.36, h * 0.07, { color: "#fff6dc" });
  }
  const lampHangAt = (x, y, z) => (rod(M.than, [x, 2.9, z], [x, y + 0.14, z], 0.007, 4), add(M.tonXanh, new THREE.CylinderGeometry(0.05, 0.19, 0.17, 20, 1, true), place(x, y + 0.07, z)), ball(M.den1, x, y + 0.02, z, 0.06), lampAt.push([x, y, z, 1, 4]));

  lungTiem(), kit.flush(); // nhìn qua cửa kính tiệm 11/7 là thấy, nên luôn phải vẽ
  const from = scene.children.length;
  ground(), nha(), longCho(), sanTay(), loiVao(), kit.flush();
  return scene.children.slice(from);
}
