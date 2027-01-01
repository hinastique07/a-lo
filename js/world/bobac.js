// Khu Bờ Bắc: bên kia kênh, qua cây cầu đi bộ ngay đầu hẻm. Dãy tiệm nhìn ra nước, phố đi bộ, quảng trường đài phun nước,
// ký túc xá, chung cư mini, sân trượt ván và bến xe, chỗ bạn đặt chân xuống ngày đầu tiên.

const BAC = { x0: -38, x1: 41.1, bank: -29.6, front: -36, back: -49, yard: -60, end: -100 };
const CAU = { half: 2.15, from: -4.9, to: -29.6, high: 1.7 }; // cầu đi bộ: nửa bề ngang, từ đâu tới đâu, giữa cầu cao bao nhiêu
const inBac = (z) => z < CAU.to;
// Chỗ này cao hơn mặt đất bao nhiêu. Cả xóm phẳng, chỉ có cây cầu là gồ lên ở giữa
function incline(x, z) {
  if (z > CAU.from || z < CAU.to || Math.abs(x) > CAU.half + 0.4) return 0;
  return CAU.high * Math.sin(((CAU.from - z) / (CAU.from - CAU.to)) * Math.PI) ** 2;
}

function buildBoBac(scene, { kit, sign, H, shop, row, room, FIT, T, bench, shadeTree, streetLamp, palm, stool, plant, motorbike, boat, bobbing, lampAt, thing }) {
  const { M, R, dye, paint, makeBatch } = Scenery, { box, tube, ball, rod, add, place, leaves, wall } = kit;
  const { counter, table, chair, seat, lampHang, frameArt, bell, fan, showcase, set, line, one, tag, Lw, Rw, Bw, fridge, SCREEN, CLEAR, pt } = T, inThing = T.thing;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const c = (q) => dye("matte", q), gloss = (q) => dye("gloss", q), cloth = (q) => dye("cloth", q), { box: B, soft, cyl, lathe, ring } = Goods.kit;
  const moving = { hands: [], drums: [], wheels: [], gush: 0, whirl: 0 }, JETS = 10, DROPS = 900;
  const { x0, x1, bank, front, back, yard, end } = BAC;

  // ---------- Đồ dùng riêng của khu này ----------

  // Xe đạp, dài theo u. Bánh có căm, yên, ghi đông, bàn đạp
  function bicycle(F, u, y, d, color, basket = true, ry = 0) {
    const s = Math.sin(ry), k = Math.cos(ry), at = (a, b, e = 0) => [u + a * k + e * s, y + b, d - a * s + e * k], m = gloss(color), r = 0.31;
    const bar = (mat, p, q, t = 0.016, to = F) => to.rod(mat, at(...p), at(...q), t, 8);
    for (const a of [-0.5, 0.52]) {
      const [p, q, e] = at(a, r);
      F.add(M.than, new THREE.TorusGeometry(r, 0.02, 7, 30), p, q, e, 0, ry), F.add(M.inox, new THREE.TorusGeometry(r - 0.025, 0.008, 5, 28), p, q, e, 0, ry), F.ball(M.inox, p, q, e, 0.026);
      for (let i = 0; i < 9; i++) { const t = (i * PI * 2) / 9; bar(M.inox, [a, r], [a + Math.cos(t) * (r - 0.03), r + Math.sin(t) * (r - 0.03)], 0.0022); }
    }
    bar(m, [-0.5, r], [-0.06, 0.3]), bar(m, [-0.5, r], [-0.2, 0.72]), bar(m, [-0.06, 0.3], [-0.22, 0.82]), bar(m, [-0.06, 0.3], [0.38, 0.66], 0.02), bar(m, [-0.19, 0.7], [0.36, 0.74], 0.018), bar(m, [0.52, r], [0.34, 0.86], 0.016);
    const top = F.top ?? F; // ghi đông với giỏ nằm riêng thì cất đi được
    bar(M.inox, [0.34, 0.86], [0.32, 0.96], 0.016, top), bar(M.inox, [0.3, 0.97, -0.26], [0.3, 0.97, 0.26], 0.011, top), [-1, 1].forEach((q) => bar(M.than, [0.28, 0.97, q * 0.19], [0.26, 0.96, q * 0.29], 0.018, top));
    { const [p, q, e] = at(-0.23, 0.84); F.add(M.than, new THREE.SphereGeometry(1, 16, 10).scale(0.13, 0.035, 0.075), p, q, e, 0, ry); }
    { const [p, q, e] = at(-0.06, 0.3); F.add(M.inox, new THREE.CylinderGeometry(0.085, 0.085, 0.01, 20), p, q, e, PI / 2, ry); }
    bar(M.sat, [-0.06, 0.3, 0.07], [-0.02, 0.16, 0.07], 0.009), bar(M.sat, [-0.06, 0.3, -0.07], [-0.1, 0.44, -0.07], 0.009), bar(M.sat, [-0.28, 0.3, 0.06], [-0.34, 0, 0.16], 0.009);
    // Giỏ trước: bốn vành, nan đứng, đáy
    if (basket) {
      const B = (i) => [0.085 + i * 0.006, 0.7 + i * 0.055];
      for (let i = 0; i < 4; i++) { const [b, y] = B(i); for (const e of [-1, 1]) bar(M.inox, [0.5 - b, y, e * b * 1.25], [0.5 + b, y, e * b * 1.25], 0.0045, top), bar(M.inox, [0.5 + e * b, y, -b * 1.25], [0.5 + e * b, y, b * 1.25], 0.0045, top); }
      const [p, y0] = B(0), [q, y1] = B(3);
      for (let i = 0; i < 6; i++) { const u = i / 2.5 - 1; for (const e of [-1, 1]) bar(M.inox, [0.5 + u * p, y0, e * p * 1.25], [0.5 + u * q, y1, e * q * 1.25], 0.003, top), bar(M.inox, [0.5 + e * p, y0, u * p * 1.25], [0.5 + e * q, y1, u * q * 1.25], 0.003, top); bar(M.inox, [0.5 - p, y0, u * p * 1.25], [0.5 + p, y0, u * p * 1.25], 0.003, top); }
      bar(M.inox, [0.38, 0.78], [0.42, 0.76], 0.01, top), bar(M.inox, [0.52, r], [0.5, y0, 0.08], 0.006), bar(M.inox, [0.52, r], [0.5, y0, -0.08], 0.006);
    }
  }
  // Giường một: khung gỗ, nệm, gối, mền
  const potted = (F, u, y, d, k, kind) => { // chậu nhỏ trên kệ
    const pot = ["#a8603c", "#ece9e0", "#5f8f8a", "#d9a441"][k % 4], r = 0.05 + (k % 3) * 0.008;
    F.tube(cloth(pot), u, y, d, r, r * 0.75, r * 1.7, { sides: 16 }), F.tube(c("#4a3426"), u, y + r * 1.62, d, r * 0.9, r * 0.9, 0.006, { sides: 14 });
    const top = y + r * 1.65;
    if (kind === "xuong") F.add(c(["#4d8f45", "#6fa35a", "#3f7d45"][k % 3]), new THREE.SphereGeometry(r * 0.95, 14, 12).scale(1, 1 + (k % 3) * 0.55, 1), u, top + r * 0.8, d), [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => F.rod(c("#f3ead6"), [u + Math.cos(i * 0.8) * r * 0.9, top + r * (0.5 + (i % 3) * 0.4), d + Math.sin(i * 0.8) * r * 0.9], [u + Math.cos(i * 0.8) * r * 1.3, top + r * (0.6 + (i % 3) * 0.4), d + Math.sin(i * 0.8) * r * 1.3], 0.0022, 3)), k % 3 || F.ball(c("#e8566f"), u, top + r * 1.9, d, r * 0.3);
    else for (let i = 0; i < 7; i++) { const a = i * 2.4; F.add(c(["#5c9a45", "#4d8f45", "#8ab857"][(i + k) % 3]), new THREE.SphereGeometry(1, 8, 6).scale(0.018, 0.055 + (i % 3) * 0.014, 0.034), u + Math.cos(a) * r * 0.5, top + 0.045 + (i % 3) * 0.018, d + Math.sin(a) * r * 0.5, Math.sin(a) * 0.5, a, -Math.cos(a) * 0.5), kind === "hoa" && i % 2 && F.ball(c(["#e8566f", "#f5c542", "#ffffff", "#b06fd0"][k % 4]), u + Math.cos(a) * r * 0.8, top + 0.11 + (i % 3) * 0.02, d + Math.sin(a) * r * 0.8, 0.016); }
  };

  // ---------- Ruột mấy căn tiệm ----------

  Object.assign(FIT, {
    // Giặt ủi: bốn máy cửa tròn, kệ túi đồ, sào treo áo, bàn ủi
    giatui(F, w, D) {
      const n = w / 2 - 0.24, b = -D + 0.24, blue = gloss("#3a7fb0"), E = Rw(F, w, -2.9), L = Lw(F, w, -2.7);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
        const d = -1.55 - i * 0.86, y = j * 0.96, q = -n + 0.36, [x, , z] = F.P(q + 0.345, 0, d);
        F.box(M.trang, q, y + 0.03, d, 0.68, 0.9, 0.78), F.box(M.than, q + 0.335, y + 0.8, d, 0.02, 0.1, 0.7), F.box(SCREEN(j ? "#ffb35c" : "#7fe0c0"), q + 0.348, y + 0.82, d + 0.18, 0.004, 0.05, 0.16), F.tube(M.inox, q + 0.35, y + 0.83, d - 0.2, 0.035, 0.035, 0.03, { rz: PI / 2, sides: 18 });
        F.add(M.inox, new THREE.TorusGeometry(0.245, 0.032, 10, 32), q + 0.35, y + 0.42, d, 0, PI / 2), F.add(M.than, new THREE.CircleGeometry(0.23, 30), q + 0.346, y + 0.42, d, 0, PI / 2);
        // Lồng giặt: đồ bên trong xoay vòng
        const g = new THREE.Group(), m = makeBatch(g);
        ["#e58fb0", "#f3f1ea", "#4f9fd0", "#eab63a", "#48a35b"].forEach((k, e) => m.ball(cloth(k), 0, Math.cos(e * 1.26) * 0.11, Math.sin(e * 1.26) * 0.11, 0.07 + (e % 2) * 0.02, 1, 0.4, 1.1));
        m.flush(false), g.position.set(x + Math.sin(F.facing) * 0, y + 0.42, z), scene.add(g), moving.drums.push({ g, s: (i + j) % 3 ? 3.2 + i * 0.4 : 0 });
        F.add(CLEAR, new THREE.SphereGeometry(0.22, 22, 10, 0, PI * 2, 0, PI / 2).scale(1, 0.35, 1), q + 0.39, y + 0.42, d, 0, 0, -PI / 2);
      }
      F.wall(-n + 0.36, 0, -2.85, 0.7, 2, 3.5), F.box(M.goSang, -n + 0.36, 1.92, -2.85, 0.72, 0.04, 3.5);
      for (let i = 0; i < 6; i++) F.tube([gloss("#3a7fb0"), gloss("#e0762f"), gloss("#48a35b")][i % 3], -n + 0.3, 1.96, -1.4 - i * 0.2, 0.06, 0.07, 0.22, { sides: 16 }), F.tube(M.trang, -n + 0.3, 2.18, -1.4 - i * 0.2, 0.03, 0.03, 0.04, { sides: 12 });
      // Quầy nhận đồ, cân, máy tính tiền
      counter(F, 0.85, -D + 1.9, 2.3, 0.62, blue, M.trang, 0.95), set(F, Goods.till(), 1.55, 1, -D + 1.86, PI), F.box(M.inox, 0.25, 1, -D + 1.9, 0.42, 0.07, 0.4), F.box(SCREEN("#9ff0c8"), 0.25, 1.02, -D + 2.103, 0.16, 0.035, 0.004);
      F.add(cloth("#f0c9a8"), new THREE.SphereGeometry(0.19, 18, 12).scale(1, 0.8, 0.85), 0.25, 1.2, -D + 1.9), F.ball(cloth("#f0c9a8"), 0.25, 1.37, -D + 1.9, 0.05), bell(F, 0.85, 1, -D + 2.1);
      // Sào đồ ủi xong, mỗi cái bọc nilông
      F.rod(M.inox, [-0.5, 2.12, b + 0.3], [n - 0.15, 2.12, b + 0.3], 0.016);
      for (let i = 0; i < 11; i++) { const u = -0.35 + i * 0.27; F.rod(M.inox, [u, 2.12, b + 0.3], [u, 2.04, b + 0.3], 0.005, 5), H.shirt(F, u, 2.02, b + 0.3, ["#f3f1ea", "#4f9fd0", "#e58fb0", "#eab63a", "#48a35b", "#8d5bb0"][i % 6], 0.95, PI / 2 - 0.25), F.box(CLEAR, u, 1.2, b + 0.3, 0.05, 0.85, 0.5); }
      cabinet(F, 0.85, b + 0.24, 2.9, 0.86, 0.42, blue, 2, 5), line(F, 7, -0.4, 2.1, 0.86, b + 0.24, (i) => [[cloth(["#f3f1ea", "#a9d6c4", "#f3c6d8", "#dfeaf0"][i % 4]), soft(0.3, 0.06, 0.24)], [cloth(["#4f9fd0", "#eab63a", "#f3f1ea"][i % 3]), soft(0.3, 0.06, 0.24, 0, 0.065)], [cloth("#e8dcc8"), soft(0.29, 0.05, 0.23, 0, 0.13)]]);
      // Vách phải: kệ túi đồ có tên, ghế chờ
      for (const y of [0.45, 1.05, 1.65]) { E.box(M.goSang, 0.3, y, 0.2, 2.5, 0.03, 0.38); for (let i = 0; i < 6; i++) { const u = -0.75 + i * 0.42, q = ["#3a7fb0", "#c2455c", "#e0a53a", "#5f9f6a"][(i + Math.round(y * 5)) % 4]; E.add(cloth(q), new THREE.SphereGeometry(0.16, 16, 12).scale(1, 1.15, 0.9), u, y + 0.2, 0.2), E.add(cloth(q), new THREE.ConeGeometry(0.06, 0.1, 12), u, y + 0.41, 0.2, PI), E.box(M.trang, u, y + 0.14, 0.348, 0.13, 0.07, 0.004); } }
      for (const s of [-0.95, 1.55]) E.box(M.goToi, s, 0, 0.2, 0.05, 2.1, 0.38); E.wall(0.3, 0, 0.2, 2.5, 2.1, 0.4);
      for (let i = 0; i < 2; i++) chair(F, n - 0.35, -0.85 - i * 0.56, 0, gloss("#dfeaf0"));
      L.sign([["GIẶT SẤY 15K/KÝ", 1.2], ["Ủi thêm 5K một món, lấy trong ngày", 0.7]], 0.15, 2.42, 0.03, 2.9, 0.42, { bg: "#1f5a86", fg: "#ffffff", lit: false });
      Goods.hang(E, [["dongho", -1.45, 2.2, "#3a7fb0"], ["o", 2, 0.4]]), Goods.hang(Bw(F, D), [["lanh", 0.9, 2.5]]), set(F, Goods.bin("#3a7fb0"), -0.75, 0, b + 0.3), fan(F, 0.3, -2);
      inThing(F, "Ngó máy giặt quay", -n + 0.5, 0.1, -2.85, 0.7, 1.8, 3.5, "maygiat"), inThing(F, "Đọc tên mấy túi đồ", n - 0.2, 0.4, -2.9, 0.5, 1.7, 2.6, "tuido");
    },
    // Cây cảnh: kệ bậc thang, chậu treo, khay xương rồng, bàn gói
    cayhoa(F, w, D) {
      const n = w / 2 - 0.24, b = -D + 0.24, L = Lw(F, w, -2.9), E = Rw(F, w, -2.6);
      for (const [Q, s] of [[L, 1], [E, 0]]) for (let r = 0; r < 4; r++) { const y = 0.34 + r * 0.44, d = 0.52 - r * 0.12; Q.box(M.goSang, 0, y, d, 3.5, 0.03, 0.26), Q.box(M.go, 0, y - 0.05, d + 0.12, 3.5, 0.05, 0.02); for (let i = 0; i < 15; i++) potted(Q, -1.6 + i * 0.228, y + 0.03, d + ((i % 2) - 0.5) * 0.05, i + r * 3, s ? (r % 2 ? "hoa" : "la") : r < 2 ? "xuong" : "la"); }
      for (const Q of [L, E]) { for (const s of [-1.72, 0, 1.72]) Q.rod(M.goToi, [s, 0, 0.66], [s, 1.95, 0.1], 0.022, 6), Q.rod(M.goToi, [s, 0, 0.08], [s, 1.95, 0.08], 0.02, 6); Q.wall(0, 0, 0.3, 3.5, 1.9, 0.62); }
      // Chậu treo trần, dây rủ
      for (let i = 0; i < 6; i++) { const u = -1.4 + (i % 3) * 1.4, d = -1.7 - Math.floor(i / 3) * 1.9, [x, , z] = F.P(u, 0, d); F.rod(M.giay, [u, 2.9, d], [u, 2.46, d], 0.004, 4), F.tube(cloth(i % 2 ? "#ece9e0" : "#a8603c"), u, 2.3, d, 0.13, 0.09, 0.16, { sides: 18 }); for (let k = 0; k < 7; k++) { const a = k * 0.9, q = [x + Math.cos(a) * 0.15, z + Math.sin(a) * 0.15]; leaves(M.la, q[0], 2.24 - (k % 3) * 0.1, q[1], 0.07, 0.2 + (k % 3) * 0.06, 0.07, 9, 0.12); } leaves(M.la, x, 2.5, z, 0.17, 0.08, 0.17, 16, 0.16); }
      // Bàn gói cây cuối tiệm
      counter(F, 0, -D + 1.55, 2.5, 0.66, M.goSang, M.go, 0.88), set(F, Goods.till(), 0.85, 0.93, -D + 1.5, PI);
      F.tube(cloth("#d9b87a"), -0.9, 0.93, -D + 1.5, 0.05, 0.05, 0.5, { rz: PI / 2, sides: 16 }), F.tube(gloss("#e8566f"), -0.35, 0.93, -D + 1.62, 0.05, 0.05, 0.05), F.tube(gloss("#4f9f7a"), -0.2, 0.93, -D + 1.58, 0.05, 0.05, 0.05), F.add(M.inox, new THREE.TorusGeometry(0.035, 0.008, 6, 14), 0.1, 0.945, -D + 1.7, PI / 2), F.add(M.inox, new THREE.TorusGeometry(0.035, 0.008, 6, 14), 0.1, 0.945, -D + 1.62, PI / 2), F.rod(M.inox, [0.12, 0.945, -D + 1.66], [0.32, 0.945, -D + 1.68], 0.008, 6);
      // Cây lớn hai góc, bao đất, bình tưới
      F.plant(-n + 0.45, -D + 0.75, 1.9, "dai"), F.plant(n - 0.45, -D + 0.75, 1.8, "la"), F.plant(-n + 0.4, -0.65, 1.3, "hoa"), F.plant(n - 0.4, -0.65, 1.2, "dai");
      for (let i = 0; i < 4; i++) F.box(cloth(["#6a4a34", "#5f8f45"][i % 2]), n - 1.15, 0.02 + i * 0.13, b + 0.35, 0.56, 0.13, 0.36, { ry: ((i % 3) - 1) * 0.08 }); F.wall(n - 1.15, 0, b + 0.35, 0.56, 0.5, 0.36);
      F.tube(gloss("#48a35b"), -n + 1.2, 0, b + 0.35, 0.12, 0.14, 0.24, { sides: 20 }), F.rod(gloss("#48a35b"), [-n + 1.3, 0.06, b + 0.35], [-n + 1.56, 0.3, b + 0.35], 0.018, 8), F.add(gloss("#48a35b"), new THREE.ConeGeometry(0.045, 0.05, 14), -n + 1.58, 0.31, b + 0.35, 0, 0, 2.3), F.add(gloss("#48a35b"), new THREE.TorusGeometry(0.09, 0.012, 6, 16, PI), -n + 1.2, 0.24, b + 0.35);
      F.sign([["CÂY ĐỂ BÀN TỪ 25K", 1.3], ["ba ngày tưới một lần", 0.75]], 0, 2.15, b + 0.03, 2.3, 0.62, { bg: "#f4f1e2", fg: "#2f6b3a", lit: false }), fan(F, 0, -2.7);
      inThing(F, "Sờ thử xương rồng", n - 0.35, 0.3, -2.6, 0.7, 1, 3.4, "xuongrong"), inThing(F, "Ngửi chậu hoa", -n + 0.35, 0.7, -2.9, 0.7, 1.2, 3.4, "ngaihoa");
    },
    // Thú cưng: hồ cá cả bức vách, chuồng mèo ba tầng, lồng chuột chạy, bao thức ăn
    thucung(F, w, D) {
      const n = w / 2 - 0.24, b = -D + 0.24, L = Lw(F, w, -2.7), E = Rw(F, w, -2.6), water = dye(new THREE.MeshStandardMaterial({ color: "#8fd0e0", roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }));
      L.box(M.goToi, 0, 0, 0.26, 3.4, 0.62, 0.5), L.wall(0, 0, 0.26, 3.4, 2.1, 0.5);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { // sáu hồ
        const u = -1.12 + i * 1.12, y = 0.64 + r * 0.74;
        L.box(SCREEN(["#1f5f86", "#1f7a7a", "#2f5f9a"][(i + r) % 3]), u, y, 0.03, 1.06, 0.6, 0.02), L.box(c("#d9c08a"), u, y, 0.27, 1.06, 0.05, 0.46), L.box(water, u, y + 0.04, 0.27, 1.04, 0.5, 0.45), L.box(M.than, u, y + 0.58, 0.27, 1.1, 0.07, 0.5), L.box(H.LIGHT, u, y + 0.57, 0.27, 0.9, 0.012, 0.1);
        for (const s of [-0.53, 0.53]) L.box(M.than, u + s, y, 0.49, 0.025, 0.6, 0.025);
        for (let k = 0; k < 5; k++) { const a = u - 0.36 + k * 0.18, q = ["#f2683c", "#ffd45c", "#4f9fd0", "#f3f1ea", "#e58fb0"][(k + i + r) % 5], up = y + 0.17 + ((k * 3 + i) % 4) * 0.08, way = k % 2 ? 1 : -1; L.add(gloss(q), new THREE.SphereGeometry(1, 12, 8).scale(0.05, 0.03, 0.018), a, up, 0.2 + (k % 3) * 0.09), L.add(gloss(q), new THREE.ConeGeometry(0.028, 0.045, 3).rotateZ(way * PI / 2), a - way * 0.065, up, 0.2 + (k % 3) * 0.09), L.ball(M.than, a + way * 0.032, up + 0.006, 0.217 + (k % 3) * 0.09, 0.006); }
        for (let k = 0; k < 4; k++) L.add(c(["#3f8f4a", "#5fae55"][k % 2]), new THREE.ConeGeometry(0.018, 0.2 + (k % 3) * 0.08, 5), u - 0.42 + k * 0.28, y + 0.14 + (k % 3) * 0.03, 0.12, 0, 0, 0.1 * (k % 2 ? 1 : -1));
        L.ball(c("#8d8a82"), u + 0.3, y + 0.06, 0.3, 0.06, 0.7);
      }
      // Chuồng mèo ba tầng, mèo ngủ cuộn tròn
      for (let r = 0; r < 3; r++) { const y = 0.1 + r * 0.66; E.box(M.goSang, 0.35, y, 0.33, 2.1, 0.035, 0.6), E.box(c("#f0e4d0"), 0.35, y, 0.045, 2.1, 0.64, 0.02); for (let i = 0; i <= 20; i++) E.rod(M.inox, [-0.69 + i * 0.104, y + 0.03, 0.62], [-0.69 + i * 0.104, y + 0.66, 0.62], 0.004, 4);
        const q = ["#e0954a", "#5a5f66", "#f3ead6"][r], u = 0.1 + r * 0.25, f = cloth(q); E.add(cloth(["#4f9fd0", "#d9607f", "#5f9f6a"][r]), new THREE.TorusGeometry(0.2, 0.05, 8, 24), u, y + 0.08, 0.33, PI / 2), E.add(f, new THREE.SphereGeometry(1, 20, 14).scale(0.18, 0.1, 0.15), u, y + 0.13, 0.33), E.ball(f, u + 0.12, y + 0.16, 0.42, 0.07), [-1, 1].forEach((s) => (E.add(f, new THREE.ConeGeometry(0.022, 0.04, 8), u + 0.12 + s * 0.035, y + 0.235, 0.42), E.rod(M.than, [u + 0.12 + s * 0.025 - 0.01, y + 0.17, 0.489], [u + 0.12 + s * 0.025 + 0.01, y + 0.17, 0.489], 0.003, 4))), E.ball(c("#d98a8a"), u + 0.12, y + 0.152, 0.49, 0.007), E.add(f, new THREE.TorusGeometry(0.14, 0.022, 7, 18, PI * 1.1), u, y + 0.12, 0.33, PI / 2, 0, 0.4);
        E.tube(M.inox, 0.95, y + 0.035, 0.4, 0.06, 0.05, 0.03, { sides: 16 }), E.ball(gloss(["#c2353c", "#eab63a", "#4f9fd0"][r]), 1.15, y + 0.075, 0.45, 0.04); }
      for (const s of [-0.72, 1.42]) E.box(M.goToi, s, 0, 0.33, 0.05, 2.12, 0.62); E.box(M.goToi, 0.35, 2.08, 0.33, 2.2, 0.05, 0.64), E.wall(0.35, 0, 0.33, 2.2, 2.1, 0.62);
      // Lồng chuột có bánh xe chạy, đặt trên quầy
      counter(F, 0.2, -D + 1.75, 2.6, 0.64, gloss("#e9a24a"), M.goSang, 0.92), set(F, Goods.till(), 1.1, 0.97, -D + 1.7, PI);
      F.box(gloss("#5f9f8a"), -0.55, 0.97, -D + 1.78, 0.62, 0.06, 0.38), F.box(CLEAR, -0.55, 1.03, -D + 1.78, 0.6, 0.36, 0.36); for (const a of [-0.3, 0.3]) for (const e of [-0.18, 0.18]) F.rod(M.inox, [-0.55 + a, 1.03, -D + 1.78 + e], [-0.55 + a, 1.4, -D + 1.78 + e], 0.006, 5); F.box(M.inox, -0.55, 1.39, -D + 1.78, 0.62, 0.012, 0.38);
      { const [x, , z] = F.P(-0.68, 0, -D + 1.8), g = new THREE.Group(), m = makeBatch(g); m.add(gloss("#e2607f"), new THREE.TorusGeometry(0.11, 0.008, 6, 26)); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; m.box(gloss("#e2607f"), Math.cos(a) * 0.11, Math.sin(a) * 0.11 - 0.003, 0.03, 0.012, 0.006, 0.07, { rz: a }); } m.rod(M.inox, [-0.11, 0, 0], [0.11, 0, 0], 0.004), m.rod(M.inox, [0, -0.11, 0], [0, 0.11, 0], 0.004); m.flush(false), g.position.set(x, 1.18, z), scene.add(g), moving.wheels.push(g); }
      F.add(cloth("#e9c08a"), new THREE.SphereGeometry(1, 14, 10).scale(0.05, 0.035, 0.035), -0.68, 1.115, -D + 1.83), F.ball(cloth("#e9c08a"), -0.635, 1.125, -D + 1.83, 0.024), F.ball(M.than, -0.617, 1.13, -D + 1.848, 0.004);
      // Kệ thức ăn sau quầy
      for (let r = 0; r < 4; r++) { F.box(M.goSang, 0, 0.28 + r * 0.52, b + 0.2, w - 1, 0.03, 0.38); for (let i = 0; i < 9; i++) { const u = -(w - 1.5) / 2 + i * ((w - 1.5) / 8), q = ["#c2353c", "#2f78c4", "#e0a53a", "#5f9f6a", "#8d5bb0"][(i + r * 2) % 5]; F.box(gloss(q), u, 0.31 + r * 0.52, b + 0.22, 0.3, 0.38 - (i % 3) * 0.05, 0.16), F.add(c("#fff6e0"), new THREE.CircleGeometry(0.085, 20), u, 0.49 + r * 0.52, b + 0.303), F.ball(c("#7a5230"), u, 0.475 + r * 0.52, b + 0.304, 0.03), [-1, 0, 1].forEach((s) => F.ball(c("#7a5230"), u + s * 0.03, 0.525 + r * 0.52 - Math.abs(s) * 0.01, b + 0.304, 0.012)); } } F.wall(0, 0, b + 0.2, w - 1, 2, 0.4);
      F.sign([["NHẬN NUÔI MÈO LẠC", 1.1], ["miễn phí, có sổ tiêm", 0.72]], 0, 2.62, b + 0.05, 3, 0.42, { bg: "#fff3d6", fg: "#a3492f", lit: false });
      Goods.hang(E, [["dongho", -1.3, 2.1, "#e9a24a"], ["o", -1.3, 0.4]]), set(F, Goods.bin("#e9a24a"), -n + 0.3, 0, -0.6), F.plant(n - 0.38, -0.7, 1.1, "la"), fan(F, 0, -2.6);
      inThing(F, "Ngắm hồ cá", -n + 0.35, 0.6, -2.7, 0.7, 1.5, 3.4, "hoca"), inThing(F, "Chào mèo đang ngủ", n - 0.4, 0.1, -2.95, 0.8, 2, 2.1, "meongu"), inThing(F, "Coi chuột chạy vòng", -0.55, 0.97, -D + 1.85, 0.7, 0.5, 0.5, "chuotchay");
    },
    // Đồ chơi và trò chơi bàn: kệ hộp, diều, con quay, bàn chơi thử
    dochoi(F, w, D) {
      const n = w / 2 - 0.24, b = -D + 0.24, L = Lw(F, w, -2.8), E = Rw(F, w, -2.8), C = ["#d8453f", "#f0b93a", "#2f78c4", "#48a35b", "#e58fb0", "#8d5bb0", "#e0762f", "#59b7a5"];
      for (const [Q, s] of [[L, 0], [E, 3]]) for (let r = 0; r < 5; r++) {
        Q.box(M.goSang, 0, 0.2 + r * 0.42, 0.18, 3.6, 0.03, 0.34);
        for (let i = 0, u = -1.68; u < 1.55; i++) { const k = (i * 3 + r * 5 + s) % 8, wide = 0.22 + (k % 3) * 0.07, h = 0.2 + (k % 4) * 0.03, x = u + wide / 2;
          if (k === 5) Q.ball(gloss(C[(i + r) % 8]), x, 0.34 + r * 0.42, 0.2, 0.11), Q.add(M.trang, new THREE.TorusGeometry(0.11, 0.012, 6, 24), x, 0.34 + r * 0.42, 0.2, 0.4, 0.5);
          else if (k === 2) { Q.box(gloss(C[i % 8]), x, 0.24 + r * 0.42, 0.2, 0.13, 0.15, 0.1), Q.box(gloss("#c9ced6"), x, 0.4 + r * 0.42, 0.2, 0.1, 0.09, 0.09); for (const e of [-1, 1]) Q.ball(SCREEN("#ffe36a"), x + e * 0.022, 0.45 + r * 0.42, 0.247, 0.011), Q.box(M.sat, x + e * 0.085, 0.26 + r * 0.42, 0.2, 0.03, 0.12, 0.05); }
          else Q.box(gloss(C[k]), x, 0.23 + r * 0.42, 0.18, wide - 0.02, h, 0.24), Q.box(M.trang, x, 0.25 + r * 0.42 + h * 0.5, 0.302, wide * 0.7, h * 0.28, 0.004), Q.ball(gloss(C[(k + 3) % 8]), x, 0.24 + r * 0.42 + h * 0.26, 0.302, h * 0.14, 1);
          u += wide + 0.015; }
      }
      for (const Q of [L, E]) { for (const s of [-1.82, 1.82]) Q.box(M.goToi, s, 0, 0.18, 0.05, 2.4, 0.36); Q.box(M.goToi, 0, 2.34, 0.18, 3.66, 0.06, 0.36), Q.wall(0, 0, 0.18, 3.66, 2.3, 0.38); }
      // Bàn chơi thử: bàn cờ, xúc xắc, quân gỗ
      const t = -2.35;
      table(F, 0, t, 1.15, 1.15, M.go), F.box(c("#f3ead6"), 0, 0.742, t, 0.62, 0.014, 0.62); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) (i + j) % 2 && F.box(c("#3f6f5a"), -0.27 + i * 0.077, 0.753, t - 0.27 + j * 0.077, 0.075, 0.005, 0.075);
      for (let i = 0; i < 14; i++) F.tube(gloss(i % 2 ? "#c2353c" : "#25272a"), -0.27 + ((i * 5) % 8) * 0.077, 0.758, t - 0.27 + ((i * 3) % 8) * 0.077, 0.025, 0.028, 0.02, { sides: 16 });
      for (const [a, e] of [[0.42, 0.3], [0.48, 0.16]]) F.box(M.trang, a, 0.74, t + e, 0.05, 0.05, 0.05, { ry: a * 5 }), F.ball(M.than, a, 0.79, t + e, 0.006); for (const [a, e] of [[-0.85, 0], [0.85, 0], [0, 0.85]]) seat(F, a, t + e, gloss(C[Math.round(a * 2 + e * 3 + 4) % 8]));
      // Diều treo trần, quầy cuối tiệm
      for (let i = 0; i < 5; i++) { const u = -1.6 + i * 0.8, d = -1.6 - (i % 2) * 1.8, q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.34, 0, -0.26, 0, 0, 0, -0.42, 0, 0, 0.34, 0, 0, -0.42, 0, 0.26, 0, 0, 0, -0.42, 0, -0.26, 0, 0, 0, 0.34, 0, 0.26, 0, 0, 0, -0.42, 0, 0, 0.34, 0], 3)), q.setAttribute("uv", new THREE.Float32BufferAttribute(Array(24).fill(0), 2)), q.computeVertexNormals(); F.add(cloth(C[i]), q, u, 2.55, d, 1.1, i, 0), F.rod(M.goSang, [u - 0.02, 2.57, d], [u + 0.02, 2.9, d], 0.004, 4), F.rod(cloth(C[(i + 2) % 8]), [u, 2.4, d + 0.2], [u + 0.1, 2.12, d + 0.3], 0.012, 5); }
      counter(F, 0.2, -D + 1.3, 2.4, 0.6, gloss("#3f8f8a"), M.goSang, 0.9), set(F, Goods.till(), 1, 0.95, -D + 1.26, PI); for (let i = 0; i < 4; i++) { const u = -0.7 + i * 0.28; F.add(gloss(C[i]), new THREE.ConeGeometry(0.06, 0.08, 20), u, 1.02, -D + 1.36, PI), F.tube(M.goSang, u, 1.06, -D + 1.36, 0.008, 0.008, 0.05); F.add(M.trang, new THREE.TorusGeometry(0.05, 0.006, 5, 20), u, 1.055, -D + 1.36, PI / 2); }
      F.sign([["CHƠI THỬ MIỄN PHÍ", 1.2], ["đồ hư thì đổi trong 7 ngày", 0.72]], 0, 2.25, b + 0.03, 2.9, 0.62, { bg: "#ffd45c", fg: "#7a2a22", lit: false }), Goods.hang(Bw(F, D), [["dongho", -1.95, 2.25, "#3f8f8a"]]), set(F, Goods.bin("#3f8f8a"), -n + 0.55, 0, -D + 0.6), fan(F, 0, -3.3);
      inThing(F, "Chơi thử bàn cờ", 0, 0.7, t, 1.2, 0.35, 1.2, "bancotest"), inThing(F, "Búng con quay", -0.3, 0.95, -D + 1.36, 1.2, 0.3, 0.4, "conquay");
    },
    // Phòng tập: máy chạy, ghế đẩy tạ, giá tạ tay, gương lớn, bao cát
    gym(F, w, D) {
      const n = w / 2 - 0.24, b = -D + 0.24, L = Lw(F, w, -2.9), E = Rw(F, w, -2.9), red = gloss("#d8453f"), plate = (Q, u, y, d, r) => (Q.add(M.than, new THREE.CylinderGeometry(r, r, 0.045, 24), u, y, d, 0, 0, PI / 2), Q.add(red, new THREE.TorusGeometry(r * 0.72, 0.008, 5, 22), u + 0.024, y, d, 0, PI / 2), Q.add(M.inox, new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.052, 14), u, y, d, 0, 0, PI / 2));
      F.box(c("#2f333c"), 0, 0.002, -D / 2, w - 0.5, 0.012, D - 0.6); for (let i = 1; i < 5; i++) F.box(c("#454b57"), 0, 0.013, -i * 1.2, w - 0.5, 0.003, 0.02);
      L.box(M.inox, 0, 0.5, 0.005, 3.9, 1.95, 0.02), L.box(M.canhKinh, 0, 0.55, 0.018, 3.8, 1.85, 0.012);
      // Giá tạ tay dưới gương
      for (const [y, d] of [[0.28, 0.34], [0.56, 0.24]]) { L.box(M.sat, 0, y, d, 3, 0.04, 0.22, { rx: 0.25 }); for (let i = 0; i < 9; i++) { const u = -1.34 + i * 0.335, r = 0.045 + (i % 5) * 0.008; for (const s of [-0.075, 0.075]) L.add(M.than, new THREE.CylinderGeometry(r, r, 0.07, 6), u + s, y + 0.08, d, 0, 0, PI / 2); L.rod(M.inox, [u - 0.05, y + 0.08, d], [u + 0.05, y + 0.08, d], 0.014, 8); } }
      for (const s of [-1.45, 1.45]) L.box(M.sat, s, 0, 0.28, 0.06, 0.62, 0.34); L.wall(0, 0, 0.28, 3, 0.7, 0.4);
      // Ghế đẩy tạ
      const t = -2.1;
      F.box(red, 0.05, 0.42, t, 0.3, 0.08, 1.15), F.box(M.than, 0.05, 0.1, t, 0.07, 0.34, 1), F.box(M.than, 0.05, 0.04, t + 0.45, 0.5, 0.06, 0.08), F.box(M.than, 0.05, 0.04, t - 0.45, 0.5, 0.06, 0.08); for (const s of [-0.42, 0.42]) F.box(M.sat, 0.05 + s, 0, t - 0.42, 0.06, 1.05, 0.06), F.box(M.sat, 0.05 + s, 1.02, t - 0.38, 0.06, 0.1, 0.03); F.rod(M.inox, [-0.85, 1.07, t - 0.4], [0.95, 1.07, t - 0.4], 0.014, 10); for (const s of [-1, 1]) plate(F, 0.05 + s * 0.68, 1.07, t - 0.4, 0.2), plate(F, 0.05 + s * 0.75, 1.07, t - 0.4, 0.15); F.wall(0.05, 0, t - 0.1, 1.7, 1, 1.2);
      // Hai máy chạy bộ nhìn ra phố
      for (const d of [-1.5, -3]) { E.box(M.than, d + 2.9, 0.02, 0.95, 0.7, 0.16, 1.6), E.box(c("#1d1f25"), d + 2.9, 0.18, 1, 0.5, 0.012, 1.4); for (const s of [-0.32, 0.32]) E.box(M.inox, d + 2.9 + s, 0.16, 0.3, 0.05, 1.05, 0.06, { rx: -0.12 }), E.rod(M.than, [d + 2.9 + s, 1.02, 0.25], [d + 2.9 + s, 0.98, 0.72], 0.022, 8); E.box(M.than, d + 2.9, 1.16, 0.22, 0.66, 0.3, 0.06, { rx: -0.3 }), E.box(SCREEN("#7ff0c0"), d + 2.9, 1.22, 0.26, 0.4, 0.16, 0.004, { rx: -0.3 }), E.wall(d + 2.9, 0, 0.85, 0.76, 1.3, 1.6); }
      // Bao cát treo góc sau, cân, kệ khăn
      F.rod(M.sat, [-1.1, 2.9, b + 0.9], [-1.1, 1.95, b + 0.9], 0.012, 6), F.tube(red, -1.1, 0.75, b + 0.9, 0.19, 0.19, 1.15, { sides: 26 }), F.tube(M.than, -1.1, 1.1, b + 0.9, 0.193, 0.193, 0.12, { sides: 26 }), F.tube(M.than, -1.1, 1.86, b + 0.9, 0.1, 0.19, 0.1, { sides: 20 }), F.wall(-1.1, 0, b + 0.9, 0.4, 2, 0.4);
      counter(F, 1.35, -D + 1.25, 1.5, 0.56, M.than, red, 1), set(F, Goods.till(), 1.5, 1.05, -D + 1.22, PI), line(F, 4, n - 0.9, n - 0.2, 1.5, b + 0.16, (i) => [[cloth(["#f3f1ea", "#d8453f"][i % 2]), cyl(0.06, 0.06, 0.2).rotateX(PI / 2).translate(0, 0.06, -0.1)]]), F.box(M.goSang, 1.35, 1.47, b + 0.15, 1.7, 0.03, 0.26), line(F, 5, 0.65, 1.3, 1.5, b + 0.15, (i) => one([1, 3, 0, 4, 2][i], 0.2));
      F.sign([["MỖI TUẦN BA BUỔI", 1.15], ["đóng tiền tại quầy, có biên lai", 0.75]], 0.1, 2.38, b + 0.03, 3.4, 0.62, { bg: "#14161f", fg: "#ff6a5a", lit: true }), Goods.hang(E, [["lanh", 0, 2.45], ["dongho", 1.75, 2.15, "#d8453f"]]), fan(F, 0.1, -3.5), set(F, Goods.bin("#25272a"), -n + 0.35, 0, -0.6);
      inThing(F, "Đấm bao cát", -1.1, 0.8, b + 0.9, 0.5, 1.2, 0.5, "baocat"), inThing(F, "Nâng thử tạ", 0.05, 0.7, t - 0.35, 1.7, 0.6, 0.6, "nangta"), inThing(F, "Chạy máy một phút", n - 0.8, 0.1, -2.25, 1.5, 1.3, 2.2, "maychay");
    },
    // Cầm đồ: song sắt, két, tủ món người ta gửi lại, mỗi món một tờ giấy
    camdo(F, w, D) {
      const n = w / 2 - 0.24, b = -D + 0.24, green = gloss("#2f4f3f"), L = Lw(F, w, -2.1), E = Rw(F, w, -2.2);
      counter(F, 0, -D + 2.5, w - 0.5, 0.62, green, M.goSang, 1); for (let i = 0; i <= 26; i++) { const u = -(w - 0.6) / 2 + (i * (w - 0.6)) / 26; Math.abs(u) < 0.32 && i % 2 === 0 || F.rod(M.dong, [u, Math.abs(u) < 0.34 ? 1.5 : 1.05, -D + 2.6], [u, 2.3, -D + 2.6], 0.008, 6); } F.box(M.dong, 0, 2.28, -D + 2.6, w - 0.5, 0.05, 0.05), F.box(M.dong, 0, 1.48, -D + 2.6, 0.74, 0.03, 0.04), F.wall(0, 1, -D + 2.6, w - 0.5, 1.4, 0.1);
      Goods.desk(F, -0.9, 1.05, -D + 2.4, { screen: "ban", way: -1, pad: "#2f4f3f" }), F.box(M.than, 0.75, 1.05, -D + 2.42, 0.28, 0.05, 0.2), F.tube(M.inox, 0.75, 1.1, -D + 2.42, 0.08, 0.08, 0.012, { sides: 20 }), F.add(M.dong, new THREE.TorusGeometry(0.03, 0.006, 6, 18), 0.75, 1.118, -D + 2.42, PI / 2), set(F, Goods.pens("#8a6a3a"), 0.3, 1.05, -D + 2.3); // cân vàng
      // Kệ đồ cầm phía sau: quạt, nón, đàn, máy, đồng hồ, nồi cơm
      for (let r = 0; r < 4; r++) F.box(M.goToi, 0, 0.14 + r * 0.6, b + 0.24, w - 0.7, 0.035, 0.44); for (const s of [-1, 0, 1]) F.box(M.goToi, s * (w - 0.74) / 2, 0, b + 0.24, 0.05, 2.42, 0.44); F.wall(0, 0, b + 0.24, w - 0.7, 2.4, 0.46);
      const paper = (u, y) => F.box(c("#fff3c4"), u, y, b + 0.47, 0.11, 0.07, 0.004, { rz: 0.06 }), P = [[-2.1, "#c2353c"], [-1.65, "#2f6ac0"], [-1.2, "#f3f1ea"]];
      P.forEach(([u, q]) => (F.add(gloss(q), new THREE.SphereGeometry(0.15, 20, 12, 0, PI * 2, 0, PI * 0.58), u, 0.83, b + 0.26), F.add(M.than, new THREE.TorusGeometry(0.147, 0.01, 5, 24), u, 0.795, b + 0.26, PI / 2), paper(u, 0.76))); // nón bảo hiểm
      for (const [u, q] of [[-0.55, "#c98f3f"], [0.5, "#a8442c"]]) { for (const [y, r] of [[0.33, 0.14], [0.53, 0.105]]) F.tube(gloss(q), u, y - 0.035, b + 0.22, r, r, 0.07, { rx: PI / 2, sides: 24 }); F.tube(M.than, u, 0.4, b + 0.262, 0.04, 0.04, 0.006, { rx: PI / 2 }), F.box(M.goToi, u, 0.58, b + 0.25, 0.04, 0.12, 0.02); paper(u + 0.2, 0.2); }
      for (const [u, y] of [[1.1, 0.78], [1.65, 0.78]]) F.tube(M.trang, u, y, b + 0.25, 0.16, 0.14, 0.2, { sides: 24 }), F.ball(M.trang, u, y + 0.2, b + 0.25, 0.155, 0.35), F.box(M.do, u, y + 0.07, b + 0.41, 0.08, 0.05, 0.02), paper(u + 0.12, y - 0.02);
      for (const u of [-1.9, -1.1]) F.box(M.than, u, 1.38, b + 0.25, 0.46, 0.3, 0.04), F.box(c("#2b3346"), u, 1.4, b + 0.272, 0.42, 0.25, 0.004), F.box(M.than, u, 1.375, b + 0.34, 0.46, 0.014, 0.24), paper(u, 1.36); for (let i = 0; i < 5; i++) { const u = 0.35 + i * 0.4; F.tube(M.dong, u, 1.47, b + 0.3, 0.045, 0.045, 0.014, { rx: PI / 2, sides: 20 }), F.tube(M.trang, u, 1.47, b + 0.309, 0.038, 0.038, 0.004, { rx: PI / 2, sides: 20 }), F.box(M.goToi, u, 1.38, b + 0.3, 0.022, 0.18, 0.006), paper(u + 0.1, 1.35); }
      for (const [u, q] of [[-1.7, "#4f9fd0"], [-0.9, "#e58fb0"], [0.5, "#48a35b"], [1.5, "#eab63a"]]) F.tube(M.trang, u, 1.975, b + 0.25, 0.1, 0.12, 0.03, { sides: 20 }), F.rod(M.trang, [u, 2, b + 0.25], [u, 2.12, b + 0.25], 0.012, 6), F.add(M.inox, new THREE.TorusGeometry(0.12, 0.008, 5, 26), u, 2.24, b + 0.27), [0, 1, 2].forEach((i) => F.add(gloss(q), new THREE.SphereGeometry(1, 10, 6).scale(0.03, 0.055, 0.006), u + Math.cos(i * 2.1) * 0.05, 2.24 + Math.sin(i * 2.1) * 0.05, b + 0.27, 0, 0, i * 2.1 - PI / 2)), paper(u + 0.17, 1.95);
      // Két sắt, ghế chờ, bảng lãi
      set(F, Goods.safe("#4a5a63", 0.75), n - 0.5, 0, -0.95, -PI / 2), F.wall(n - 0.5, 0, -0.95, 0.6, 0.85, 0.7); for (let i = 0; i < 2; i++) chair(F, -n + 0.35, -1.1 - i * 0.56, 0, M.goToi);
      frameArt(L, 0.1, 1.72, 0.02, 1.7, 1, { lines: [["VAY LÀ PHẢI TRẢ", 1.25, "#a8242c"], ["Hỏi lãi một NĂM bao nhiêu", 0.9], ["Ai chỉ nói lãi một NGÀY", 0.9], ["là người ta đang giấu con số", 0.9]], bg: "#fdf6e6", fg: "#2b3a30" });
      frameArt(E, -0.2, 1.8, 0.02, 1.2, 0.8, { lines: [["NHẬN CẦM", 1.3, "#2f4f3f"], ["Xe, máy, đồng hồ", 0.9], ["Lãi 5% một tháng, giữ 4 tuần", 0.8], ["Không nhận: căn cước, thẻ sinh viên", 0.72]], bg: "#eef3ea", fg: "#25332b" });
      Goods.hang(E, [["dongho", 0.95, 2.3, "#8a6a3a"], ["o", 0.6, 0.4]]), F.box(cloth("#7a2f35"), 0, 0.004, -1.7, 2, 0.012, 1.6), fan(F, 0, -1.8), lampHang(F, -0.9, -D + 2.45, 2.1, M.dong), lampHang(F, 0.9, -D + 2.45, 2.1, M.dong);
      inThing(F, "Ngó kệ đồ cầm", 0, 1.1, -D + 2.6, w - 0.8, 1.1, 0.3, "docam");
    },
    // Xe đạp: xe treo, giá đứng, bàn thợ, lốp, ống bơm
    xedap(F, w, D) {
      const n = w / 2 - 0.24, b = -D + 0.24, L = Lw(F, w, -2.9), E = Rw(F, w, -2.7);
      ["#d8453f", "#2f78c4", "#48a35b"].forEach((q, i) => { const d = -0.95 - i * 0.95; bicycle(F, -n + 1, 0, d, q, i !== 1), F.wall(-n + 1, 0, d, 1.7, 1, 0.3); });
      for (const [y, q] of [[1.45, "#eab63a"], [0.35, "#8d5bb0"]]) bicycle(E, -0.15, y, 0.28, q, false), y > 1 && [-0.55, 0.3].forEach((u) => E.rod(M.sat, [u, y + 0.78, 0.02], [u, y + 0.72, 0.4], 0.014, 6)); E.box(M.goToi, -0.15, 0.3, 0.26, 1.7, 0.05, 0.4), E.wall(-0.15, 0, 0.28, 1.8, 1.3, 0.5);
      // Lốp treo, kệ phụ tùng
      for (let i = 0; i < 6; i++) L.add(M.than, new THREE.TorusGeometry(0.27, 0.022, 7, 30), -1.5 + i * 0.34, 2.12, 0.08 + (i % 2) * 0.05), L.add(c(["#c2353c", "#3a3f4a"][i % 2]), new THREE.TorusGeometry(0.27, 0.008, 5, 30), -1.5 + i * 0.34, 2.12, 0.104 + (i % 2) * 0.05), L.rod(M.sat, [-1.5 + i * 0.34, 2.38, 0], [-1.5 + i * 0.34, 2.38, 0.2], 0.009, 5);
      // Bàn thợ cuối tiệm, bảng đồ nghề, xe đang lật ngửa
      counter(F, 0.3, b + 0.42, w - 1.5, 0.62, M.goToi, M.goSang, 0.88), set(Bw(F, D), Goods.toolboard(2.3, 0.95), 0.3, 1.25, 0), set(F, Goods.mug("#2f78c4"), 1.4, 0.93, b + 0.4), F.box(M.sat, -0.9, 0.93, b + 0.42, 0.18, 0.13, 0.22), F.box(M.inox, -0.9, 1.05, b + 0.46, 0.17, 0.05, 0.03);
      for (let i = 0; i < 3; i++) F.add(M.inox, new THREE.TorusGeometry(0.08 - i * 0.015, 0.012, 5, 22), 0.1 + i * 0.2, 0.945, b + 0.45, PI / 2); line(F, 3, 0.75, 1.15, 0.93, b + 0.3, (i) => one([13, 14, 15][i], 0.19));
      F.box(M.than, 0.75, 0, -3.3, 0.9, 0.03, 0.9), F.rod(M.sat, [0.75, 0, -3.3], [0.75, 1.2, -3.3], 0.025, 8), bicycle(F, 0.8, 0.55, -3.3, "#e0762f", false), F.wall(0.75, 0, -3.3, 1.3, 1.5, 0.4);
      F.tube(gloss("#c2353c"), -0.35, 0.03, -3.9, 0.03, 0.035, 0.52), F.rod(M.inox, [-0.35, 0.55, -3.9], [-0.35, 0.74, -3.9], 0.01), F.rod(M.than, [-0.5, 0.74, -3.9], [-0.2, 0.74, -3.9], 0.018), F.box(M.sat, -0.35, 0, -3.9, 0.26, 0.03, 0.1), F.wall(-0.35, 0, -3.9, 0.2, 0.7, 0.2);
      F.sign([["XE CŨ 350K, CÒN TỐT", 1.3], ["bơm miễn phí, vá 20K", 0.72]], 0.3, 2.5, b + 0.03, 2.6, 0.5, { bg: "#1f4f96", fg: "#ffe08a", lit: false }), Goods.hang(E, [["dongho", 1.35, 2.15, "#2f78c4"], ["lich", 1.35, 1.35]]), fan(F, 0, -2.4), set(F, Goods.bin("#2f78c4"), n - 0.3, 0, -0.55);
      inThing(F, "Bơm bánh xe", -0.35, 0, -3.9, 0.5, 0.9, 0.5, "bomxe"), inThing(F, "Quay thử bàn đạp", 0.8, 0.6, -3.3, 1.4, 1, 0.5, "bandap");
    },
    // Phòng vé bến xe: quầy, bảng giờ chạy, tủ giữ hành lý
    benxe(F, w, D) {
      const n = w / 2 - 0.24, b = -D + 0.24, org = gloss("#d9702c"), L = Lw(F, w, -1.9), E = Rw(F, w, -2);
      counter(F, -0.2, -D + 1.7, w - 1.3, 0.62, org, M.trang, 1); for (const u of [-1.4, 0.2]) Goods.desk(F, u, 1.05, -D + 1.6, { screen: "kien", way: -1, pad: "#d9702c" }), F.box(CLEAR, u + 0.05, 1.05, -D + 1.92, 1.3, 0.66, 0.02), F.box(M.inox, u + 0.05, 1.7, -D + 1.92, 1.34, 0.03, 0.04);
      F.sign([["GIỜ CHẠY", 1, "#ffd45c"], ["Quê Ngoại      07:30", 0.85], ["Đồi Cỏ            09:00", 0.85], ["Hồ Ếch           13:15", 0.85], ["Biển Xa          16:40", 0.85]], -0.2, 2.16, b + 0.03, 3.7, 1.15, { bg: "#14161f", fg: "#9ff0c8", lit: true });
      // Kệ giữ hàng gửi sau lưng chị Nguyệt
      for (const u of [-2.25, -0.2, 1.85]) for (const d of [0.06, 0.44]) F.box(M.sat, u, 0, b + d, 0.045, 1.5, 0.045);
      for (let r = 0, k = 3; r < 3; r++) F.box(M.goSang, -0.2, 0.1 + r * 0.48, b + 0.25, 4.1, 0.03, 0.44), (k = Goods.parcels(F, -2.2, 1.8, 0.13 + r * 0.48, b + 0.25, 0.42, k));
      F.wall(-0.2, 0, b + 0.24, 4.1, 1.5, 0.46), F.sign([["NHẬN HÀNG GỬI", 1]], -0.2, 0.6, -D + 2.035, 1.7, 0.26, { bg: "#fff6dc", fg: "#a8442c", lit: false, frame: false });
      Goods.put(F, Goods.carton(0.42, 0.3, 0.34, 0), 1.3, 1.05, -D + 1.7, 0.12), Goods.put(F, Goods.parcel(1).parts, 1.72, 1.05, -D + 1.68, -0.1);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const u = -0.72 + i * 0.48, y = 0.06 + r * 0.46; E.box(gloss((i + r) % 3 ? "#5f7f94" : "#d9702c"), u, y, 0.22, 0.46, 0.44, 0.42), E.box(M.than, u, y + 0.34, 0.434, 0.2, 0.012, 0.006), E.tube(M.inox, u + 0.15, y + 0.2, 0.436, 0.018, 0.018, 0.014, { rx: PI / 2 }), E.sign([[String(r * 4 + i + 1), 1]], u - 0.12, y + 0.25, 0.437, 0.09, 0.09, { bg: "#ffffff", fg: "#25272a", lit: false, frame: false }); } E.wall(0, 0, 0.22, 1.95, 1.9, 0.44);
      for (let i = 0; i < 3; i++) chair(F, -n + 0.35, -1 - i * 0.56, 0, org); [["#a8442c", 0.4], ["#3f6f94", 0.52]].forEach(([q, h], i) => (F.box(gloss(q), -n + 0.95 + i * 0.02, 0.04, -1.1 - i * 0.55, 0.26, h, 0.42), F.rod(M.than, [-n + 0.95, h + 0.04, -1.2 - i * 0.55], [-n + 0.95, h + 0.12, -1.2 - i * 0.55], 0.008), F.rod(M.than, [-n + 0.95, h + 0.12, -1.2 - i * 0.55], [-n + 0.95, h + 0.12, -1 - i * 0.55], 0.008), F.wall(-n + 0.95, 0, -1.1 - i * 0.55, 0.28, 0.5, 0.42)));
      frameArt(L, 0, 1.75, 0.02, 1.6, 0.9, { lines: [["MỚI XUỐNG XE?", 1.25, "#a8442c"], ["Ôm chặt balo", 0.9], ["Nhận hàng gửi tại quầy, không mất phí", 0.78]], bg: "#fff3dc", fg: "#33291c" }), Goods.hang(L, [["lanh", 0.1, 2.45], ["o", 1, 0.4]]), Goods.hang(E, [["dongho", 1.3, 2.2, "#d9702c"]]), set(F, Goods.bin("#d9702c"), n - 0.32, 0, -0.55), fan(F, 0, -1.9);
      inThing(F, "Coi bảng giờ chạy", -0.2, 1.6, b + 0.1, 3.6, 1.1, 0.2, "giochay");
    },
    // Phòng quản lý ký túc xá: tủ chìa khóa, bảng thông báo, tivi, võng của chú
    quanly(F, w, D) {
      const n = w / 2 - 0.24, b = -D + 0.24, L = Lw(F, w, -2.2), E = Rw(F, w, -2.2), Q = Bw(F, D);
      table(F, 0.2, -D + 2.1, 1.9, 0.8, M.go), chair(F, 0.2, -D + 1.35, -1, M.goToi), Goods.desk(F, -0.25, 0.74, -D + 2.05, { screen: "ban", way: -1, pad: "#2f6b52" }), set(F, Goods.mug("#d9a441"), 0.85, 0.74, -D + 1.95), set(F, Goods.pad(), 0.5, 0.74, -D + 2.2, PI), bell(F, 0.95, 0.74, -D + 2.3);
      Q.box(M.goToi, 0, 1.15, 0.04, 2.6, 1.3, 0.05); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const u = -1.15 + i * 0.21, y = 2.3 - r * 0.3; Q.ball(M.dong, u, y, 0.075, 0.009), (i * 5 + r) % 7 && (Q.add(M.dong, new THREE.TorusGeometry(0.022, 0.005, 5, 14), u, y - 0.025, 0.08), Q.box(M.inox, u, y - 0.115, 0.08, 0.012, 0.07, 0.005), Q.box(gloss(["#c2353c", "#2f6ac0", "#48a35b", "#eab63a"][r]), u + 0.03, y - 0.1, 0.08, 0.034, 0.045, 0.006)); }
      set(L, Goods.corkboard(2.2, 1.1, 3), 0, 1.2, 0); frameArt(E, 0.2, 1.7, 0.02, 1.5, 1.2, { lines: [["NỘI QUY KÝ TÚC XÁ", 1.15, "#2f6b52"], ["1. Mười giờ rưỡi khóa cổng", 0.8], ["2. Không nấu ăn trong phòng", 0.8], ["3. Khách về trước 9 giờ tối", 0.8], ["4. Tiền chỉ đóng tại đây, có biên lai", 0.8]], bg: "#f6f3e4", fg: "#2b332c" });
      F.box(M.than, n - 0.4, 0.86, b + 0.4, 0.5, 0.42, 0.4), F.box(SCREEN("#8fb8d8"), n - 0.4, 0.92, b + 0.605, 0.38, 0.28, 0.004), F.box(M.go, n - 0.4, 0, b + 0.4, 0.6, 0.86, 0.5), F.wall(n - 0.4, 0, b + 0.4, 0.6, 1.3, 0.5), F.rod(M.inox, [n - 0.45, 1.28, b + 0.4], [n - 0.62, 1.6, b + 0.4], 0.004, 4), F.rod(M.inox, [n - 0.35, 1.28, b + 0.4], [n - 0.18, 1.58, b + 0.4], 0.004, 4);
      fridge(F, -n + 0.45, b + 0.35), F.box(cloth("#6a4a86"), -n + 0.45, 0.14, -1.2, 0.66, 0.28, 1.5), F.box(cloth("#6a4a86"), -n + 0.2, 0.4, -1.2, 0.16, 0.45, 1.5), F.wall(-n + 0.45, 0, -1.2, 0.7, 0.8, 1.5), Goods.hang(E, [["dongho", -1.2, 2.2, "#2f6b52"], ["lich", -1.2, 1.3], ["o", 1.4, 0.4]]), set(F, Goods.bin("#2f6b52"), n - 0.3, 0, -0.6), fan(F, 0, -2.2);
      inThing(F, "Đọc bảng thông báo", -n + 0.05, 1.2, -2.2, 0.2, 1.1, 2.2, "bangtin");
    },
  });
  // Ba phòng cho thuê. Vỏ phòng rộng đúng bằng phòng 04 trong hẻm, nên đồ đạc của bạn dọn qua là vừa khít (xem HOME trong alley.js).
  // Ở đây chỉ bày thứ có sẵn của chủ nhà. X, Z đổi chỗ trong phòng 04 ra chỗ tương ứng trong phòng này.
  const homes = {}, DEEP = 6.3;
  const tro = (lining, floor, more) => (w) => ({ front: "nha", deep: DEEP, lining, floor, u1: -w / 2 + 5.26, door: -w / 2 + 4.38, gap: 0.95, ...more });
  const nha = (id, build) => (F, w, D) => {
    const [x, , z] = F.P(-w / 2 + 0.23, 0, -D + 0.23);
    homes[id] = [x + 7.2, z - 17.08];
    build(F, (a) => a + 7.43 - w / 2, (b) => b - 16.85 - D, H.frame(x + 4.8, z + 1.72, WEST_));
  };
  Object.assign(FIT, {
    // Trọ bờ kênh: vách ván, cái chèo treo tường, một cái xô hứng dột
    phongkenh: nha("kenh", (F, X, Z, E) => {
      for (let i = 0; i < 9; i++) E.box(c(i % 2 ? "#b98a5c" : "#c2946a"), -0.8 + i * 0.2, 1.1, 0.012, 0.19, 1.15, 0.024); E.box(M.goToi, 0, 0.96, 0.12, 1.9, 0.045, 0.26); for (const s of [-0.7, 0.7]) E.box(M.goToi, s, 0.78, 0.07, 0.05, 0.2, 0.14);
      E.add(gloss("#e0762f"), new THREE.TorusGeometry(0.24, 0.07, 12, 34), 0.42, 1.68, 0.1); for (let i = 0; i < 4; i++) E.add(M.trang, new THREE.TorusGeometry(0.24, 0.073, 12, 10, 0.42).rotateZ(i * 1.57 + 0.2), 0.42, 1.68, 0.1);
      E.rod(M.goSang, [-0.75, 1.5, 0.05], [0.02, 2.06, 0.05], 0.018, 8), E.box(M.goSang, -0.67, 1.42, 0.05, 0.13, 0.36, 0.025, { rz: -0.94 });
      F.tube(gloss("#3f86c9"), X(-2.8), 0, Z(19.05), 0.15, 0.115, 0.26, { sides: 24 }), F.tube(c("#7fb4c9"), X(-2.8), 0.19, Z(19.05), 0.135, 0.135, 0.006, { sides: 22 }), F.wall(X(-2.8), 0, Z(19.05), 0.3, 0.3, 0.3);
      F.add(c("#b9a27c"), new THREE.CircleGeometry(0.34, 26), X(-2.95), G2 - 0.075, Z(19.05), PI / 2), F.add(c("#a88d63"), new THREE.RingGeometry(0.3, 0.35, 26), X(-2.95), G2 - 0.077, Z(19.05), PI / 2);
    }),
    // Ký túc xá: dãy tủ khóa sắt thấp, thời khóa biểu chung, bảng phân công đổ rác
    phongktx: nha("ktx", (F, X, Z, E) => {
      for (let i = 0; i < 4; i++) E.box(gloss(i % 2 ? "#5f8f7a" : "#7fa591"), -0.72 + i * 0.48, 0.05, 0.19, 0.47, 0.92, 0.36), E.box(M.than, -0.72 + i * 0.48, 0.78, 0.373, 0.2, 0.012, 0.006), E.box(M.than, -0.72 + i * 0.48, 0.74, 0.373, 0.2, 0.012, 0.006), E.tube(M.inox, -0.56 + i * 0.48, 0.5, 0.375, 0.02, 0.02, 0.016, { rx: PI / 2 }); E.box(M.inox, 0, 0.965, 0.19, 1.95, 0.025, 0.38), E.wall(0, 0, 0.19, 1.95, 1, 0.38);
      E.sign([["PHÂN CÔNG ĐỔ RÁC", 1.2, "#2f6b52"], ["T2 Khang     T3 Đạt", 0.85], ["T4 Nam     T5 tới lượt bạn", 0.85]], 0, 1.8, 0.02, 1.3, 0.62, { bg: "#f6f3e4", fg: "#2b332c", lit: false });
    }),
    // Chung cư mini: kệ bếp liền máy giặt, tranh lớn, máy lạnh đời mới
    phongchungcu: nha("chungcu", (F, X, Z, E) => {
      E.box(M.trang, 0, 0.05, 0.2, 1.95, 0.9, 0.38), E.box(M.than, 0, 0.955, 0.2, 2, 0.035, 0.42), E.wall(0, 0, 0.2, 1.95, 1, 0.4);
      E.add(M.inox, new THREE.TorusGeometry(0.2, 0.026, 10, 32), 0.52, 0.45, 0.395), E.add(M.than, new THREE.CircleGeometry(0.19, 28), 0.52, 0.45, 0.394), E.box(SCREEN("#7fe0c0"), 0.72, 0.83, 0.393, 0.2, 0.05, 0.004); for (const u of [-0.72, -0.2]) E.box(c("#e4e2dc"), u, 0.09, 0.393, 0.48, 0.82, 0.008), E.rod(M.inox, [u + 0.17, 0.5, 0.41], [u + 0.17, 0.75, 0.41], 0.008, 7);
      frameArt(E, 0, 1.78, 0.02, 1.7, 0.95, { bg: "#f0c9a0" }, (k, W, h) => { const g = k.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3f5f94"), g.addColorStop(0.6, "#f0a96a"), g.addColorStop(1, "#f7dca0"), (k.fillStyle = g), k.fillRect(0, 0, W, h), (k.fillStyle = "#fff3cf"), k.beginPath(), k.arc(W * 0.7, h * 0.52, h * 0.13, 0, 7), k.fill(); for (let i = 0; i < 16; i++) { const a = h * (0.2 + ((i * 37) % 40) / 100); (k.fillStyle = i % 2 ? "#26304c" : "#33406a"), k.fillRect((i * W) / 16, h - a, W / 15, a), (k.fillStyle = "#ffd98a"); for (let j = 0; j < 5; j++) (i * 3 + j) % 3 || k.fillRect(((i + 0.3) * W) / 16, h - a + h * 0.05 * (j + 0.6), W * 0.012, h * 0.018); } });
    }),
  });
  const G2 = 3;
  Object.assign(FIT, {
    sanhcu(F, w, D) {
      const n = w / 2 - 0.24, b = -D + 0.24, Q = Bw(F, D), L = Lw(F, w, -2.6), E = Rw(F, w, -2.6), dark = gloss("#2b3346");
      // Hai cửa thang máy, bảng số tầng
      for (const [u, y] of [[-1.5, "3"], [0.1, "5"]]) { Q.box(M.inox, u, 0, 0.03, 1.24, 2.3, 0.08); for (const s of [-1, 1]) Q.box(dye("metal", "#c9ced6"), u + s * 0.265, 0.03, 0.075, 0.515, 2.14, 0.03); Q.box(M.than, u, 0.03, 0.092, 0.012, 2.14, 0.004), Q.sign([[y, 1]], u, 2.44, 0.06, 0.5, 0.22, { bg: "#14161f", fg: "#ff6a5a", lit: true, frame: false }); }
      Q.box(M.than, -0.7, 1.1, 0.04, 0.1, 0.24, 0.02), Q.ball(SCREEN("#ffd45c"), -0.7, 1.27, 0.055, 0.02), Q.ball(M.inox, -0.7, 1.17, 0.055, 0.02); frameArt(Q, 1.72, 1.7, 0.02, 1.1, 0.8, { lines: [["THANG MÁY", 1.2, "#2b3346"], ["Tối đa 8 người", 0.8], ["Kẹt thì bấm chuông vàng", 0.8]], bg: "#eef1f4", fg: "#2b3346" });
      // Hộp thư từng căn, bàn bảo vệ, ghế chờ
      for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const u = -0.9 + i * 0.3, y = 0.9 + r * 0.26; L.box(gloss((i + r * 2) % 5 ? "#8b97a3" : "#c9a24a"), u, y, 0.08, 0.285, 0.245, 0.14), L.box(M.than, u, y + 0.17, 0.152, 0.17, 0.014, 0.006), (i * 3 + r) % 4 || L.box(M.giay, u + 0.02, y + 0.14, 0.165, 0.13, 0.08, 0.05, { rx: 0.4 }); }
      counter(F, 1.55, -1.95, 0.62, 1.9, dark, M.trang, 1), Goods.desk(F, 1.62, 1.05, -2.1, { screen: "ban", way: -1, pad: "#2b3346" }), set(F, Goods.mug("#c9a24a"), 1.5, 1.05, -1.4), chair(F, n - 0.34, -1.9, 1, M.than);
      F.box(cloth("#5f7f94"), -n + 0.5, 0.16, -4.55, 0.78, 0.26, 1.5), F.box(cloth("#5f7f94"), -n + 0.17, 0.4, -4.55, 0.2, 0.42, 1.5), F.wall(-n + 0.5, 0, -4.55, 0.8, 0.8, 1.5); for (const [d, q] of [[-4.95, "#eab63a"], [-4.15, "#d8607a"]]) F.box(cloth(q), -n + 0.36, 0.44, d, 0.14, 0.34, 0.34, { rz: 0.25 });
      F.plant(-n + 0.42, -D + 0.62, 1.7, "dai"), F.plant(n - 0.4, -D + 0.65, 1.5, "la"), F.plant(-n + 0.4, -0.7, 1.2, "la"), F.box(cloth("#3a4a5f"), 0, 0.004, -2.6, 1.7, 0.012, 3.6), Goods.hang(E, [["dongho", -0.2, 2.15, "#c9a24a"]]), set(F, Goods.bin("#2b3346"), -n + 0.3, 0, -1.3);
      inThing(F, "Bấm thang máy", -0.7, 0.9, b + 0.1, 2.9, 1.3, 0.3, "thangmay"), inThing(F, "Ngó hộp thư", -n + 0.1, 0.9, -2.6, 0.3, 1.1, 2.2, "hopthu");
    },
  });
  function cabinet(F, u, d, w, h, t, m, rows, cols) {
    F.box(M.than, u, 0, d, w - 0.04, 0.07, t - 0.04), F.box(m, u, 0.06, d, w, h - 0.06, t), F.wall(u, 0, d, w, h, t);
    const a = (w - 0.06) / cols, e = (h - 0.14) / rows;
    for (let i = 0; i < cols; i++) for (let r = 0; r < rows; r++) { const x = u - w / 2 + 0.03 + (i + 0.5) * a, y = 0.1 + r * e; F.box(m, x, y, d + t / 2 + 0.008, a - 0.025, e - 0.025, 0.016), F.box(M.inox, x, y + e * 0.62, d + t / 2 + 0.024, a * 0.3, 0.016, 0.014); }
  }

  // ---------- Cầu đi bộ ----------

  function cau() {
    const { half, from, to } = CAU, n = 26, step = (from - to) / n, teal = gloss("#2f8f8a"), cream = M.trangVoi, y = (z) => incline(0, z), arc = (z) => y(z) + 0.95 + 2.5 * Math.sin(((from - z) / (from - to)) * PI);
    for (let i = 0; i < n; i++) {
      const a = from - i * step, e = a - step, z = (a + e) / 2, up = (y(a) + y(e)) / 2, tilt = -Math.atan2(y(a) - y(e), step);
      for (const k of [-0.25, 0.25]) box(k > 0 ? M.go : M.goSang, 0, y(z + k * step) - 0.09, z + k * step, half * 2, 0.09, step * 0.485, { rx: tilt });
      for (const s of [-1, 1]) {
        box(cream, s * (half + 0.1), up - 0.34, z, 0.24, 0.46, step + 0.03, { rx: tilt });
        rod(teal, [s * (half + 0.1), y(a) + 1.05, a], [s * (half + 0.1), y(e) + 1.05, e], 0.042, 10), rod(teal, [s * (half + 0.1), y(a) + 0.58, a], [s * (half + 0.1), y(e) + 0.58, e], 0.018, 6);
        rod(teal, [s * (half + 0.1), arc(a), a], [s * (half + 0.1), arc(e), e], 0.085, 10);
        box(cream, s * (half + 0.1), y(a) + 0.1, a, 0.1, 0.95, 0.1); for (let k = 1; k < 4; k++) { const q = a - (step * k) / 4; rod(cream, [s * (half + 0.1), y(q) + 0.1, q], [s * (half + 0.1), y(q) + 1.03, q], 0.014, 5); }
        if (i && i % 2 === 0) rod(M.inox, [s * (half + 0.1), y(a) + 1.05, a], [s * (half + 0.1), arc(a), a], 0.014, 6);
      }
      if (i > 4 && i < n - 3 && i % 5 === 3) rod(teal, [-half - 0.1, arc(a), a], [half + 0.1, arc(a), a], 0.05, 8);
      if (i % 2 && i > 2 && i < n - 2) for (const s of [-1, 1]) ball(M.den1, s * (half + 0.1), arc(a) - 0.14, a, 0.05);
    }
    for (const s of [-1, 1]) {
      wall(s * (half + 0.12), 0, (from + to) / 2, 0.24, 4, from - to);
      for (const z of [from, to]) box(cream, s * (half + 0.14), 0, z, 0.42, 1.5, 0.42), box(teal, s * (half + 0.14), 1.5, z, 0.5, 0.08, 0.5), tube(M.sat, s * (half + 0.14), 1.58, z, 0.03, 0.04, 0.7), ball(M.den1, s * (half + 0.14), 2.42, z, 0.16), lampAt.push([s * (half + 0.14), 2.42, z, 1, 4]);
    }
    for (const z of [-10.6, -23.9]) { const top = y(z) - 0.34; for (const s of [-1, 1]) tube(M.beTong, s * 1.5, -2.5, z, 0.24, 0.3, top + 2.5, { sides: 16 }); box(M.beTong, 0, top - 0.28, z, half * 2, 0.3, 0.6); }
    for (const [z, f, go, here] of [[from + 0.24, SOUTH, ["QUA BỜ BẮC", "Xe đạp, bến xe, cầm đồ, bến ghe"], ["HẺM 417", "Chợ Ga bên trái, trường đi thẳng"]], [to - 0.24, NORTH, ["VỀ HẺM 417", "Trường, chợ, công viên, đồn công an"], ["BỜ BẮC", "Bến ghe bên trái, bến xe bên phải"]]]) { rod(teal, [-half - 0.1, 3.5, z - Math.cos(f) * 0.24], [half + 0.1, 3.5, z - Math.cos(f) * 0.24], 0.05, 8); for (const s of [-1, 1]) rod(teal, [s * (half + 0.1), 1.5, z - Math.cos(f) * 0.24], [s * (half + 0.1), 3.5, z - Math.cos(f) * 0.24], 0.05, 8); sign([[go[0], 1.4], [go[1], 0.66]], 0, 3.22, z - Math.cos(f) * 0.16, 2.7, 0.7, f, { bg: "#1f5a5a", fg: "#ffe9b8" }), sign([[here[0], 1.3], [here[1], 0.66]], 0, 3.22, z - Math.cos(f) * 0.32, 2.7, 0.7, f + PI, { bg: "#1f5a5a", fg: "#ffe9b8", frame: false }); }
  }

  // ---------- Bờ kè phía bắc và dãy tiệm nhìn ra kênh ----------

  function boKe() {
    const tile = dye("paving", "#c9b7a4", 0.6), teal = gloss("#2f8f8a");
    box(tile, (x0 + x1) / 2, -0.2, (bank + front) / 2, x1 - x0 + 0.8, 0.2, bank - front), box(M.beTong, 0, -0.012, front + 0.5, x1 - x0, 0.016, 0.16);
    box(tile, 78, -0.12, bank - 3.4, 60, 0.2, 7);
    for (const [a, b] of [[x0, -CAU.half - 0.3], [CAU.half + 0.3, x1]]) {
      const n = Math.round((b - a) / 2);
      for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; box(M.trangVoi, x, 0, bank, 0.2, 1.05, 0.2), ball(M.trangVoi, x, 1.12, bank, 0.1); }
      for (const y of [0.3, 0.62, 0.94]) rod(teal, [a, y, bank], [b, y, bank], 0.03);
      wall((a + b) / 2, 0, bank, b - a, 1.2, 0.24);
    }
    for (const x of [-32, -25.6, -18.4, -11, 11, 18.4, 25.6, 33]) tube(M.sat, x, 0, bank - 0.6, 0.035, 0.06, 2.9, { sides: 10 }), ball(M.den1, x, 3.02, bank - 0.6, 0.15), wall(x, 0, bank - 0.6, 0.2, 2.8, 0.2), lampAt.push([x, 3.02, bank - 0.6, 1.1, 5.5]);
    for (const x of [-28.8, -14.6, 14.6, 29.4]) bench(x, bank - 1.1);
    for (const [x, h, l] of [[-35.4, 5.6, 0.1], [-22, 6.4, -0.1], [-8, 5.2, 0.12], [8.2, 6, -0.12], [22, 5.4, 0.1], [36.8, 6.2, -0.08]]) palm(x, bank - 1.3, h, l), tube(M.beTong, x, 0, bank - 1.3, 0.5, 0.56, 0.16, { sides: 24 }), tube(c("#5f4632"), x, 0.13, bank - 1.3, 0.44, 0.44, 0.04, { sides: 24 }), wall(x, 0, bank - 1.3, 0.5, 3, 0.5);
    // Đầu phía đông bờ kè, sát đường tàu. Đầu phía tây mở ra bến ghe
    for (const [x, f, t] of [[x1 + 0.1, WEST_, [["ĐƯỜNG TÀU", 1.1], ["không đi tiếp lối này", 0.7]]]]) box(M.kem, x, 0, (bank + front) / 2, 0.24, 2.2, bank - front + 0.4, { solid: true }), box(M.trangVoi, x, 2.2, (bank + front) / 2, 0.34, 0.08, bank - front + 0.4), sign(t, x + Math.sin(f) * 0.14, 1.45, (bank + front) / 2, 2.1, 0.5, f, { bg: "#2f6b52", fg: "#ffffff", lit: false, frame: false });
  }
  const look = (name, sub, icon, bg, fg, hot, more = {}) => ({ name: { name, sub, icon, bg, fg, hot, ...more } });
  const P3 = (q) => dye("plaster", q, 3), S3 = (q) => dye("smooth", q), T3 = (q, s = 0.6) => dye("floorTile", q, s), deep = 6.5;
  // Hai căn đầu phố ở mỗi bên lối đi, đứng dưới hẻm ngó lên cầu là thấy
  function gocPho() {
    shop(-10.2, -4.5, front, 1, 3, P3("#e2b04a"), { depth: deep, k: 51, room: room("quan", { front: "cuon", floor: M.gachBong, lining: S3("#f5ead0") }, { soup: "#c9924a", color: "#2f6b52", board: "#2a4a3a", menu: [["PHỞ", 1.5], ["Tái 40K    Chín 40K", 1], ["Thêm bánh 5K", 0.8], ["Trứng trụng 8K", 0.7]], label: "Gọi tô phở 40K", buy: "pho" }), win: "vom", win2: "khung", roof: "phap", awn: "bat", ...look("PHỞ BÁC TỪ TỐN", "Nước dùng ninh 12 tiếng", "🍲", "#2f5a3f", "#fff3cf", "#e0a02c") });
    shop(4.5, 10.2, front, 1, 2, P3("#8fc4bd"), { depth: deep, k: 52, room: room("dochoi", { lining: S3("#fdf3d8"), floor: T3("#f0e4c8"), door: 0 }), win: "tron", roof: "santhuong", awn: "bat", trim: M.trang, ...look("ĐỒ CHƠI TÝ QUẬY", "Đồ gỗ, cờ, diều, con quay", "🪁", "#d8453f", "#fff6d0", "#ffd45c", { look: "tron" }) });
    shop(-10.2, -4.5, back, -1, 3, dye("wallTile", "#4a4f5c", 0.7), { depth: deep, k: 53, room: room("gym", { lining: S3("#cfd3da"), floor: T3("#4a4f5a"), skirt: M.than, door: 0.1 }), win: "kinh", roof: "tum", awn: "khong", trim: M.than, ...look("PHÒNG TẬP CHỊ TRÀ", "Sinh viên 120K một tháng", "🏋️", "#14161f", "#ff6a5a", "#ffd45c", { look: "den" }) });
    shop(4.5, 10.2, back, -1, 2, P3("#a9b7a0"), { depth: deep, k: 54, room: room("camdo", { lining: S3("#e4e0cc"), floor: M.gachBong, door: 0 }), win: "chop", roof: "ngoi", awn: "ngoi", leaf: M.sach, trim: M.goToi, ...look("CẦM ĐỒ BÀ HAI LÚA", "Lãi 5% một tháng, có giấy", "⚖️", "#2f4f3f", "#ffe08a", "#d9a441") });
    // Lối đi bộ giữa hai dãy, cổng chào, bồn hoa, tranh tường
    const brick = dye("paving", "#b57c5e", 0.5);
    box(brick, 0, -0.2, (front + back) / 2, 9.2, 0.2, front - back);
    for (const s of [-1, 1]) { box(M.beTong, s * 3.8, 0, front - 0.4, 0.5, 0.5, 0.5), box(M.do, s * 3.8, 0.5, front - 0.4, 0.26, 3.5, 0.26), wall(s * 3.8, 0, front - 0.4, 0.5, 4, 0.5); for (const z of [-39.6, -45.4]) { box(M.beTong, s * 3.9, 0, z, 0.8, 0.42, 2.4), box(c("#5f4632"), s * 3.9, 0.4, z, 0.66, 0.04, 2.24), leaves(M.la, s * 3.9, 0.62, z, 0.3, 0.2, 1.05, 90, 0.26), leaves(M.hoaGiay, s * 3.9, 0.72, z, 0.3, 0.16, 1.05, 34, 0.18), wall(s * 3.9, 0, z, 0.8, 0.9, 2.4); } bench(s * 3.2, -42.5, 1); }
    for (const [x, f, z, art] of [[-4.45, EAST_, -39.3, tranhCa], [4.45, WEST_, -39.3, tranhDieu], [-4.45, EAST_, -45.8, tranhDieu], [4.45, WEST_, -45.8, tranhCa]]) sign([], x + Math.sin(f) * 0.06, 1.95, z, 4.6, 1.9, f, { bg: "transparent", lit: false, frame: false, sharp: 130, art });
    box(M.do, 0, 4, front - 0.4, 8.2, 0.24, 0.3), box(gloss("#d9a441"), 0, 4.24, front - 0.4, 8.5, 0.08, 0.5);
    for (const f of [SOUTH, NORTH]) sign([["PHỐ BỜ BẮC", 1.4], [f ? "về hẻm: đi thẳng, qua cầu" : "xe máy gửi ngoài, xe đạp vào được", 0.62]], 0, 4.82, front - 0.4 + Math.cos(f) * 0.1, 4.6, 0.96, f, { bg: "#a8242c", fg: "#ffe08a" });
    for (let j = 0; j < 3; j++) { const z = -38.8 - j * 3.9; for (let i = 0; i < 8; i++) { const at = (t) => [-4.4 + 8.8 * t, 5 - Math.sin(t * PI) * 0.5, z]; rod(M.than, at(i / 8), at((i + 1) / 8), 0.006, 4); if (i) set(H.frame(at(i / 8)[0], z, SOUTH), Goods.lantern(["#c2353c", "#e0a53a", "#2f8f8a", "#d9607f"][(i + j) % 4], 0.9), 0, at(i / 8)[1], 0); } lampAt.push([0, 4.3, z, 1.2, 6]); }
  }

  // ---------- Phố đi bộ ----------

  function phoDiBo(west) {
    const brick = dye("paving", "#c08a6a", 0.5), [a, b] = west ? [x0, -4.5] : [-4.5, x1];
    box(brick, (a + b) / 2, -0.2, (back + yard) / 2, b - a + 0.4, 0.2, back - yard);
    for (const z of [back - 1.5, yard + 1.5]) box(M.beTong, (a + b) / 2, -0.012, z, b - a, 0.016, 0.14);
    for (let x = a + 3; x < b - 1; x += 6) box(dye("paving", "#8f6a54", 0.5), x, -0.008, (back + yard) / 2, 0.5, 0.012, back - yard - 3.2);
  }
  // Xe hàng trên phố: thân gỗ, mái sọc, bánh xe, đồ bày do từng xe tự lo
  function stall(x, z, f, [name, sub], q, [a, b], build) {
    const F = H.frame(x, z, f);
    F.box(gloss(q), 0, 0.3, 0, 1.9, 0.56, 0.8), F.box(M.goSang, 0, 0.86, 0, 2.06, 0.05, 0.96), F.wall(0, 0, 0, 2, 1.9, 0.95);
    for (const u of [-0.95, 0.95]) for (const d of [-0.4, 0.4]) F.rod(M.goToi, [u, 0.3, d], [u, 2.25, d], 0.025, 7);
    for (const u of [-0.6, 0.6]) for (const d of [-0.44, 0.44]) { F.add(M.goToi, new THREE.TorusGeometry(0.24, 0.03, 7, 24), u, 0.27, d); for (let i = 0; i < 4; i++) F.rod(M.goSang, [u - Math.cos(i * 0.785) * 0.23, 0.27 - Math.sin(i * 0.785) * 0.23, d], [u + Math.cos(i * 0.785) * 0.23, 0.27 + Math.sin(i * 0.785) * 0.23, d], 0.012, 5); }
    for (let i = 0; i < 9; i++) F.box(cloth(i % 2 ? a : b), -1.07 + i * 0.2675, 2.28, 0.34, 0.27, 0.03, 0.74, { rx: 0.3 }), F.box(cloth(i % 2 ? a : b), -1.07 + i * 0.2675, 2.28, -0.34, 0.27, 0.03, 0.74, { rx: -0.3 }), F.box(cloth(i % 2 ? a : b), -1.07 + i * 0.2675, 2.03, 0.69, 0.25, 0.16, 0.014);
    F.sign([[name, 1.3], [sub, 0.7]], 0, 0.58, 0.41, 1.7, 0.46, { bg: q, fg: "#fff6dc", lit: false, frame: false }), F.rod(M.than, [0, 2.3, 0], [0, 2.02, 0], 0.005, 4), F.ball(M.den1, 0, 1.98, 0, 0.06), build(F), lampAt.push([x, 1.98, z, 1.1, 4.5]);
  }
  const bin3 = (x, z) => ["#48a35b", "#eab63a", "#2f78c4"].forEach((q, i) => (box(gloss(q), x + (i - 1) * 0.42, 0.05, z, 0.38, 0.72, 0.4), box(M.than, x + (i - 1) * 0.42, 0.6, z + 0.202, 0.24, 0.07, 0.01), box(gloss(q), x + (i - 1) * 0.42, 0.78, z, 0.41, 0.05, 0.43), i || wall(x, 0, z, 1.3, 0.85, 0.44)));

  // ---------- Nửa phía tây: dãy tiệm, ký túc xá ----------

  function tay() {
    phoDiBo(true);
    shop(-38, -32.4, front, 1, 2, P3("#d98f6a"), { depth: deep, k: 55, room: room("phongkenh", tro(S3("#e9d9b4"), M.go)(5.6)), win: "khung", roof: "ngoi", awn: "ngoi", trim: M.goSang, leaf: M.xanhNhua, ...look("TRỌ BỜ KÊNH CÔ SƯƠNG", "Phòng trống, hỏi tại nhà", "🛶", "#2b6f8a", "#ffffff", "#ffd45c") });
    shop(-32.4, -26.8, front, 1, 3, P3("#a9c4d6"), { depth: deep, k: 56, room: room("giatui", { lining: S3("#e6f0f6"), floor: T3("#dfe8ec"), door: 0.3 }), win: "lam", roof: "santhuong", awn: "be", trim: M.trang, ...look("GIẶT ỦI SẠCH BONG", "Số 9 Bờ Bắc, lấy trong ngày", "🫧", "#1f5a86", "#ffffff", "#8fe0ff") });
    row(-26.8, -21.4, front, 1);
    shop(-21.4, -15.8, front, 1, 2, P3("#dfe3c0"), { depth: deep, k: 57, room: room("cayhoa", { front: "cuon", lining: S3("#eef0dc"), floor: M.gach }), win: "vom", roof: "phap", awn: "ton", leaf: M.xanhLa, ...look("VƯỜN NHỎ CHỊ LỤA", "Cây để bàn, đất, chậu", "🪴", "#2f6b3a", "#fff6dc", "#f0b93a") });
    row(-15.8, -10.2, front, 1), row(x0, -26.8, back, -1);
    shop(-26.8, -21.2, back, -1, 2, P3("#e7c47a"), { depth: deep, k: 58, room: room("xedap", { front: "cuon", lining: S3("#efe6d2"), floor: M.beTong }), win: "chop", win2: "gach", roof: "ton", awn: "ton", ...look("XE ĐẠP ÔNG CHÂU", "Bán xe cũ, sửa, bơm", "🚲", "#1f4f96", "#ffe08a", "#e0762f") });
    row(-21.2, -10.2, back, -1);
    // Sân ký túc xá: hàng rào, cổng, tòa nhà bốn tầng
    const lawn = dye("paving", "#c4b79c", 1.1), K = { a: -37.6, b: -7.4, gate: -20.6, z: -84 }, pale = P3("#e9d9a8"), same = { depth: 9, k: 60, win: "khung", roof: "bang", awn: "khong", leaf: M.xanh, base: M.gachDo };
    box(lawn, (K.a + K.b) / 2, -0.2, (yard + K.z) / 2, K.b - K.a + 0.4, 0.2, yard - K.z);
    for (const [p, q] of [[K.a, K.gate - 2], [K.gate + 2, K.b]]) { box(M.gachDo, (p + q) / 2, 0, yard, q - p, 0.6, 0.24), box(M.trangVoi, (p + q) / 2, 0.6, yard, q - p + 0.06, 0.07, 0.3); for (let x = p + 0.15; x < q; x += 0.22) rod(M.xanhLa, [x, 0.67, yard], [x, 1.75, yard], 0.014, 5); for (const y of [0.85, 1.6]) rod(M.xanhLa, [p, y, yard], [q, y, yard], 0.02, 6); wall((p + q) / 2, 0, yard, q - p, 3, 0.26); }
    for (const s of [-1, 1]) box(M.gachDo, K.gate + s * 2, 0, yard, 0.5, 2.7, 0.5), box(M.trangVoi, K.gate + s * 2, 2.7, yard, 0.6, 0.1, 0.6), ball(M.den1, K.gate + s * 2, 2.95, yard, 0.15), wall(K.gate + s * 2, 0, yard, 0.5, 3, 0.5);
    for (const f of [SOUTH, NORTH]) sign([["KÝ TÚC XÁ BỜ BẮC", 1.3], [f ? "nhớ mang chìa khóa" : "khóa cổng lúc mười giờ rưỡi", 0.66]], K.gate, 3.3, yard + Math.cos(f) * 0.07, 4.4, 0.8, f, { bg: "#2f6b52", fg: "#ffffff" });
    for (const s of [-1, 1]) rod(M.sat, [K.gate + s * 2, 2.7, yard], [K.gate + s * 2, 3.7, yard], 0.04, 6);
    box(M.gachDo, K.b, 0, (yard + K.z) / 2, 0.24, 1.9, yard - K.z, { solid: true }), box(M.trangVoi, K.b, 1.9, (yard + K.z) / 2, 0.34, 0.08, yard - K.z), box(M.gachDo, K.a, 0, (yard + K.z) / 2, 0.24, 2.6, yard - K.z, { solid: true }), box(M.trangVoi, K.a, 2.6, (yard + K.z) / 2, 0.34, 0.08, yard - K.z);
    tuongXanh(K.a, K.z, yard, 2.6, 1), tuongXanh(K.b, K.z, yard, 1.9, -1), tuongXanh(K.b, -99.6, yard, 1.9, 1, [["CÔNG AN PHƯỜNG NHẮC", 1.2], ["Trúng thưởng mà bắt đóng phí trước là lừa đảo", 0.75]], -73);
    shop(K.a, -31.9, K.z, 1, 4, pale, { ...same, ground: "nha" });
    shop(-31.9, -26.2, K.z, 1, 4, pale, { ...same, room: room("phongktx", tro(S3("#e4ecdf"), T3("#d9d4c4"))(5.7)) });
    shop(-26.2, -20.5, K.z, 1, 4, pale, { ...same, room: room("quanly", { lining: S3("#eef0e2"), floor: M.gachBong, door: 0, deep: 5.6 }), ...look("PHÒNG QUẢN LÝ", "Đóng tiền phòng, nhận chìa khóa", "🗝️", "#2f6b52", "#ffffff", "#eab63a") });
    shop(-20.5, -14, K.z, 1, 4, pale, { ...same, ground: "nha" }), shop(-14, K.b, K.z, 1, 4, pale, { ...same, ground: "nha" });
    // Giàn phơi đồ, nhà để xe, sân đá cầu, bàn đá, cây bàng
    for (const z of [-64, -66.4]) { for (const x of [-36.4, -30.6]) tube(M.sat, x, 0, z, 0.03, 0.04, 1.9), box(M.sat, x, 1.86, z, 0.06, 0.05, 0.7), wall(x, 0, z, 0.14, 1.9, 0.14); for (const s of [-0.28, 0.28]) rod(M.trang, [-36.4, 1.9, z + s], [-30.6, 1.9, z + s], 0.006, 4); const F = H.frame(-33.5, z, SOUTH); for (let i = 0; i < 9; i++) H.shirt(F, -2.45 + i * 0.6, 1.855, i % 2 ? 0.28 : -0.28, ["#d8453f", "#4f9fd0", "#f3f1ea", "#eab63a", "#48a35b", "#8d5bb0", "#e58fb0"][(i * 3 + Math.round(-z)) % 7], 0.9); }
    { const F = H.frame(-34.2, -75.4, EAST_); for (const u of [-3, 0, 3]) for (const d of [-0.9, 0.9]) F.rod(M.sat, [u, 0, d], [u, 2.25 + d * 0.15, d], 0.03, 7); F.box(M.tonXanh, 0, 2.24, 0, 6.8, 0.04, 2.5, { rx: 0.14 }); ["#d8453f", "#2f78c4", "#eab63a", "#48a35b", "#8d5bb0"].forEach((q, i) => bicycle(F, -2.4 + i * 1.2, 0, 0, q, i % 2 === 0, PI / 2 - 0.06)); F.box(M.inox, 0, 0.02, 0.35, 6, 0.05, 0.05), F.wall(0, 0, 0, 6.6, 1, 1.5); F.sign([["NHÀ ĐỂ XE", 1.1], ["nhớ khóa xe", 0.7]], 0, 1.95, 1.12, 2.4, 0.42, { bg: "#1f4f96", fg: "#ffffff", lit: false }); motorbike(-33.9, -80.4, "#c2353c", 0.1), motorbike(-32.9, -80.4, "#3a7d5a", 0.05); }
    { const [cx, cz] = [-14, -69.5], g = c("#4f8f7a"), ln = c("#f6f4ea"); box(g, cx, -0.012, cz, 8, 0.02, 5.6); for (const s of [-1, 1]) box(ln, cx, 0.006, cz + s * 2.5, 7.4, 0.006, 0.06), box(ln, cx + s * 3.7, 0.006, cz, 0.06, 0.006, 5), rod(M.sat, [cx, 0, cz + s * 2.7], [cx, 1.6, cz + s * 2.7], 0.03), wall(cx, 0, cz + s * 2.7, 0.12, 1.6, 0.12); for (let i = 0; i <= 26; i++) rod(M.than, [cx, 1, cz - 2.7 + i * 0.2077], [cx, 1.56, cz - 2.7 + i * 0.2077], 0.0035, 3); for (let i = 0; i < 5; i++) rod(M.than, [cx, 1.02 + i * 0.135, cz - 2.7], [cx, 1.02 + i * 0.135, cz + 2.7], 0.0035, 3); box(M.trang, cx, 1.55, cz, 0.02, 0.06, 5.4), wall(cx, 0, cz, 0.1, 1.6, 5.4); thing("Đá cầu", [cx, 0, cz], [0.7, 1.6, 5], "dacau"); }
    shadeTree(-26.4, -67, 4.8, 2.5), shadeTree(-10.2, -77.6, 3.8, 1.8, true), shadeTree(-24.6, -78.4, 3.5, 1.6);
    for (const [x, z] of [[-26.4, -71], [-21.6, -75.4]]) { tube(M.beTong, x, 0, z, 0.5, 0.5, 0.08, { sides: 26 }), tube(M.beTong, x, 0.08, z, 0.14, 0.2, 0.6), tube(M.beTong, x, 0.66, z, 0.56, 0.56, 0.08, { sides: 30 }), wall(x, 0, z, 1, 0.76, 1); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.78; tube(M.beTong, x + Math.cos(a) * 0.95, 0, z + Math.sin(a) * 0.95, 0.19, 0.16, 0.42, { sides: 18 }); } }
    // Sách vở, bút của nhóm học trên bàn đá
    { const book = (x, z, ry, q) => { const s = Math.sin(ry), k = Math.cos(ry); for (const e of [-1, 1]) box(gloss(q), x + e * 0.075 * k, 0.742, z - e * 0.075 * s, 0.15, 0.012, 0.2, { ry }), box(c("#fffaf0"), x + e * 0.073 * k, 0.753, z - e * 0.073 * s, 0.138, 0.01, 0.186, { ry }); };
      book(-21.42, -75.2, 0.78, "#2f78c4"), book(-21.78, -75.6, 0.78, "#d8453f"), box(gloss("#48a35b"), -21.35, 0.742, -75.62, 0.15, 0.03, 0.21, { ry: -0.4 }), box(gloss("#eab63a"), -21.34, 0.772, -75.61, 0.14, 0.022, 0.2, { ry: 0.1 }), rod(gloss("#25272a"), [-21.62, 0.752, -75.34], [-21.52, 0.752, -75.45], 0.005, 6), tube(gloss("#8d5bb0"), -21.86, 0.74, -75.2, 0.035, 0.03, 0.09, { sides: 16 }); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) (i + j) % 2 && box(M.than, -26.4 - 0.21 + i * 0.06, 0.741, -71 - 0.21 + j * 0.06, 0.06, 0.003, 0.06);
    thing("Ngồi coi người ta đánh cờ", [-26.4, 0.4, -71], [1.2, 0.5, 1.2], "coco");
    for (const [x, z] of [[-29, -61.2], [-12, -61.2], [-28.6, -81.8], [-17, -81.8]]) tube(M.sat, x, 0, z, 0.035, 0.055, 3.1, { sides: 10 }), ball(M.den1, x, 3.22, z, 0.16), wall(x, 0, z, 0.2, 3, 0.2), lampAt.push([x, 3.22, z, 1.2, 6]);
    for (let i = 0; i < 5; i++) plant(-31.2 + i * 2.9 + (i > 1 ? 1.4 : 0), K.z + 0.5, 1, i % 2 ? "hoa" : "dai");
    // Đồ trên phố: xe hàng, cây, ghế
    stall(-31, -54.4, SOUTH, ["XIÊN NƯỚNG", "15K một xiên"], "#a8442c", ["#c2353c", "#fff3dc"], (F) => { F.box(M.than, -0.3, 0.91, 0, 1, 0.16, 0.5), F.box(SCREEN("#ff6a2a"), -0.3, 1.04, 0, 0.92, 0.012, 0.42); for (let i = 0; i < 8; i++) { const u = -0.72 + i * 0.12; F.rod(M.goSang, [u, 1.1, -0.3], [u, 1.1, 0.34], 0.005, 4); for (let k = 0; k < 5; k++) F.ball(c(["#a8502c", "#5c9a45", "#d8453f", "#e0b060"][(i + k) % 4]), u, 1.1, -0.18 + k * 0.09, 0.035); } for (let i = 0; i < 3; i++) F.tube(gloss(["#c2353c", "#7a3a1e", "#eab63a"][i]), 0.45 + i * 0.16, 0.91, 0.1, 0.035, 0.04, 0.18); });
    stall(-15, -54.6, NORTH, ["KẸO BÔNG GÒN", "10K một cây"], "#d9607f", ["#f3a5b8", "#ffffff"], (F) => { F.tube(M.inox, -0.4, 0.91, 0, 0.32, 0.28, 0.16, { sides: 28 }), F.tube(c("#ffd9e6"), -0.4, 1.03, 0, 0.1, 0.1, 0.06); ["#f8b8d0", "#b8dcf8", "#fff3b8", "#d8f0c0"].forEach((q, i) => { const u = 0.1 + i * 0.22; F.rod(M.goSang, [u, 0.9, 0.1], [u, 1.3, 0.1], 0.007, 5); for (let k = 0; k < 6; k++) F.ball(cloth(q), u + Math.cos(k * 1.05) * 0.05, 1.42 + Math.sin(k * 1.05) * 0.07, 0.1, 0.085); }); });
    thing("Mua xiên nướng 15K", [-31, 0.85, -54.4], [1.9, 0.9, 1], "xiennuong"), thing("Mua kẹo bông 10K", [-15, 0.85, -54.6], [1.9, 0.9, 1], "keobong");
    shadeTree(-35, -54.6, 3.8, 1.7), shadeTree(-23, -54.6, 4.2, 1.9, true), shadeTree(-7.6, -54.6, 3.8, 1.7);
    for (const [x, z] of [[-27, -55.2], [-19, -55.2], [-11, -55.2]]) bench(x, z);
    bin3(-20, -50.3), plant(-27.6, -50, 1.1, "hoa"), plant(-20.6, -50, 1, "dai"), motorbike(-29.6, -50.4, "#e8e4d8", 0.06), motorbike(-34.6, -50.4, "#eab63a", 0.1);
    for (const x of [-30.4, -18.8]) streetLamp(x, -58.6, 0.9);
    // Trước dãy nhìn ra kênh
    for (const [x, q] of [[-23.5, "#2f6ac0"], [-12.4, "#d9607f"]]) motorbike(x, front + 0.9, q, PI / 2);
    table2(-30.6, front + 1.3), plant(-35.9, front + 0.5, 1.2, "hoa"), plant(-21, front + 0.5, 1.4, "dai"), plant(-16.2, front + 0.5, 1.3, "hoa"), plant(-27, front + 0.5, 1, "la");
    // Đầu phố phía tây: hai căn nhà quay mặt ra
    for (const [z, w, k] of [[-51.8, 5.6, 2], [-57.2, 5.6, 5]]) H.house(H.frame(x0, z, EAST_), w, 2 + (k % 2), [M.lam, M.hong][k % 2], { near: false, k });
  }
  const table2 = (x, z) => { tube(M.goSang, x, 0.66, z, 0.34, 0.34, 0.035, { sides: 26 }), tube(M.sat, x, 0, z, 0.03, 0.2, 0.66), wall(x, 0, z, 0.56, 0.7, 0.56), stool(x - 0.62, z, M.do), stool(x + 0.62, z, M.xanhNhua), tube(M.kinh, x + 0.1, 0.695, z, 0.03, 0.026, 0.11), tube(M.cam, x + 0.1, 0.7, z, 0.027, 0.023, 0.08); };

  // ---------- Quảng trường: điện thoại khổng lồ, tháp đồng hồ ----------

  function quangTruong() {
    const tile = dye("paving", "#d8c9ac", 0.7), dark = dye("paving", "#a5705a", 0.5), [cx, cz] = [0, -73];
    box(tile, -0.1, -0.2, (yard + end) / 2, 14.8, 0.2, yard - end);
    for (const r of [4.4, 6.4]) add(dark, new THREE.RingGeometry(r - 0.16, r + 0.16, 60), place(cx, 0.008, cz, -PI / 2)); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; add(dark, new THREE.PlaneGeometry(0.2, 1.9), new THREE.Matrix4().makeRotationY(a).setPosition(cx + Math.sin(a) * 5.4, 0.007, cz + Math.cos(a) * 5.4).multiply(new THREE.Matrix4().makeRotationX(-PI / 2))); }
    // Bồn nước tròn
    const stone = dye("plaster", "#ece4d2", 1.6), pool = dye(new THREE.MeshStandardMaterial({ color: "#4f9fb0", roughness: 0.06, metalness: 0.1, envMapIntensity: 1.3 }));
    add(stone, new THREE.CylinderGeometry(3.2, 3.3, 0.5, 56, 1, true), place(cx, 0.25, cz)), add(stone, new THREE.CylinderGeometry(2.86, 2.86, 0.5, 56, 1, true).scale(-1, 1, 1), place(cx, 0.25, cz)), add(stone, new THREE.RingGeometry(2.8, 3.36, 60), place(cx, 0.505, cz, -PI / 2)), add(pool, new THREE.CircleGeometry(2.88, 50), place(cx, 0.36, cz, -PI / 2)); wall(cx, 0, cz, 6.72, 2.5, 6.72), Object.assign(kit.solids.at(-1), { fit: true, wet: true });
    for (let i = 0; i < JETS; i++) { const a = (i * PI * 2) / JETS; tube(M.inox, cx + Math.cos(a) * 2.45, 0.3, cz + Math.sin(a) * 2.45, 0.03, 0.04, 0.14); }
    // Đài phun nước hai tầng bằng đá, trên đỉnh là búp sen
    const gold = gloss("#d9a441"), carve = (list) => new THREE.LatheGeometry(list.map(([r, y]) => new THREE.Vector2(r, y)), 48);
    add(stone, carve([[0.95, 0.3], [0.95, 0.46], [0.72, 0.56], [0.42, 0.7], [0.3, 0.95], [0.34, 1.15], [0.5, 1.28], [1.1, 1.4], [1.52, 1.62], [1.6, 1.74], [1.5, 1.76], [1.36, 1.64], [0.3, 1.58], [0.26, 1.7], [0.2, 2], [0.24, 2.16], [0.5, 2.26], [0.78, 2.42], [0.84, 2.52], [0.76, 2.53], [0.66, 2.45], [0.16, 2.4], [0.13, 2.56], [0.2, 2.62]]), place(cx, 0, cz));
    add(pool, new THREE.CircleGeometry(1.44, 40), place(cx, 1.69, cz, -PI / 2)), add(pool, new THREE.CircleGeometry(0.72, 32), place(cx, 2.48, cz, -PI / 2));
    for (let i = 0; i < 16; i++) { const a = (i * PI) / 8; add(stone, new THREE.SphereGeometry(0.13, 12, 8).scale(1, 1.5, 0.5), place(cx + Math.sin(a) * 1.5, 1.6, cz + Math.cos(a) * 1.5, 0, a)); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const a = (i * PI) / 4 + r * 0.39; add(r ? gold : stone, new THREE.SphereGeometry(0.1, 12, 10).scale(0.75, 1.9, 0.4), place(cx + Math.sin(a) * (0.15 - r * 0.07), 2.74 + r * 0.09, cz + Math.cos(a) * (0.15 - r * 0.07), 0, a)); }
    // Giọt nước bay theo vòng cung: mười vòi ngoài bắn vô, hai tầng trên chảy xuống. Xem update()
    moving.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.013, 7, 6), new THREE.MeshStandardMaterial({ color: "#e4f6fb", roughness: 0.1, transparent: true, opacity: 0.72 }), DROPS), moving.drops.position.set(cx, 0, cz), (moving.drops.frustumCulled = false), scene.add(moving.drops);
    thing("Ném đồng xu xuống hồ", [cx, 0.3, cz], [6.2, 1.2, 6.2], "daiphun");
    // Tháp đồng hồ cuối trục đường
    const [tx, tz] = [0, -94], brick = dye("wallTile", "#b5634a", 0.9), tone = M.trangVoi;
    box(tone, tx, 0, tz, 4.4, 0.3, 4.4, { solid: true }), box(brick, tx, 0.3, tz, 3.2, 9.2, 3.2, { solid: true }); for (const a of [-1, 1]) for (const b of [-1, 1]) box(tone, tx + a * 1.6, 0.3, tz + b * 1.6, 0.34, 9.2, 0.34);
    for (const y of [3.4, 6.4, 9.4]) box(tone, tx, y, tz, 3.7, 0.24, 3.7); box(tone, tx, 9.6, tz, 3.4, 2.7, 3.4), box(tone, tx, 12.3, tz, 3.9, 0.26, 3.9), add(M.ngoi ?? M.tonDo, new THREE.ConeGeometry(2.7, 2.6, 4).rotateY(PI / 4), place(tx, 13.85, tz)), rod(gold, [tx, 15, tz], [tx, 16.2, tz], 0.05, 8), ball(gold, tx, 16.2, tz, 0.16);
    for (const f of [0, PI / 2, PI, -PI / 2]) { const F = H.frame(tx, tz, f); F.disc(M.trang, 0, 10.95, 1.72, 1.1, 0.06, 44), F.add(gold, new THREE.TorusGeometry(1.1, 0.07, 10, 48), 0, 10.95, 1.75); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; F.box(M.than, Math.sin(a) * 0.92, 10.95 + Math.cos(a) * 0.92 - 0.09, 1.756, i % 3 ? 0.04 : 0.07, 0.18, 0.01, { rz: -a }); }
      for (const [long, wide, k] of [[0.55, 0.08, 1 / 12], [0.84, 0.05, 1]]) { const g = new THREE.Group(), m = makeBatch(g); m.box(M.than, 0, -0.1, 0, wide, long + 0.1, 0.02), m.flush(false); const [x, y, z] = F.P(0, 10.95, 1.78 + k * 0.01), spin = new THREE.Group(); spin.add(g), spin.position.set(x, y, z), (spin.rotation.y = f), scene.add(spin), moving.hands.push([g, k]); }
      for (const y of [1.6, 4.5, 7.3]) F.box(H.pane(Math.round(y)), 0, y, 1.61, 0.7, 1.3, 0.04), F.add(tone, new THREE.TorusGeometry(0.42, 0.06, 6, 20, PI), 0, y + 1.3, 1.63), F.box(tone, 0, y - 0.1, 1.66, 0.9, 0.1, 0.16); }
    { const F = H.frame(tx, tz + 1.6, SOUTH); F.box(M.goToi, 0, 0.3, 0.06, 1, 1.15, 0.05), F.sign([["THÁP ĐỒNG HỒ", 1.1], ["Giờ chuẩn của khu Bờ Bắc", 0.62]], 0, 3.05, 0.2, 2.6, 0.42, { bg: "#7a2a22", fg: "#ffe9b8", lit: false }); }
    thing("Ngước nhìn tháp đồng hồ", [tx, 0.3, tz + 1.7], [3, 2.6, 0.5], "thapdongho");
    for (const [x, z, f] of [[-5.6, -66, 1], [5.4, -66], [-5.6, -84, 1], [5.4, -84]]) shadeTree(x, z, 3.9, 1.75, f);
    for (const s of [-1, 1]) for (const z of [-70.6, -75.4, -88.6]) bench(s * 5.9, z, 1); for (const [x, z] of [[-5.9, -62], [5.7, -62], [-5.9, -79.6], [5.7, -79.6], [-4.4, -92], [4.4, -92]]) tube(M.sat, x, 0, z, 0.035, 0.06, 3.3, { sides: 10 }), ball(M.den1, x, 3.44, z, 0.18), wall(x, 0, z, 0.2, 3, 0.2), lampAt.push([x, 3.44, z, 1.3, 7]);
    for (const s of [-1, 1]) { box(M.beTong, s * 5.3, 0, -97.4, 2.4, 0.42, 0.9), leaves(M.la, s * 5.3, 0.66, -97.4, 1.1, 0.24, 0.36, 110, 0.28), leaves(M.hoaGiay, s * 5.3, 0.8, -97.4, 1.1, 0.16, 0.36, 40, 0.2), wall(s * 5.3, 0, -97.4, 2.4, 0.9, 0.9); }
    box(M.gachDo, -7.4, 0, -92, 0.24, 1.9, 16, { solid: true }), box(M.trangVoi, -7.4, 1.9, -92, 0.34, 0.08, 16);
    row(-13, 15, end, 1);
  }

  // ---------- Nửa phía đông: dãy tiệm, chung cư mini, sân trượt ván, bến xe ----------

  function dong() {
    phoDiBo(false);
    row(10.2, 15.8, front, 1);
    shop(15.8, 21.4, front, 1, 2, P3("#f0d9a8"), { depth: deep, k: 61, room: room("thucung", { lining: S3("#fbefd8"), floor: T3("#eadfca"), door: 0 }), win: "tron", win2: "khung", roof: "phap", awn: "bat", trim: M.goSang, ...look("NHÀ CHUNG CỦA MIU", "Nhận nuôi mèo, bán cá cảnh", "🐠", "#d98a2c", "#fffaf0", "#48a35b", { look: "tron" }) });
    row(21.4, x1, front, 1), row(10.2, x1, back, -1);
    // Chung cư mini: bảy tầng, mặt kính sẫm, căn 1A dưới trệt
    const grey = P3("#8f9aa6"), same = { depth: 11, k: 62, win: "kinh", roof: "bang", awn: "khong", trim: M.than, base: M.than }, cu = -62;
    shop(8, 14, cu, 1, 7, grey, { ...same, room: room("sanhcu", { lining: S3("#e6e8ea"), floor: dye("floorTile", "#4f5661", 0.8), door: 0, deep: DEEP, skirt: M.than }), ...look("CHUNG CƯ MINI", "Có thang máy, bảo vệ 24 giờ", "🏢", "#1b2440", "#bfe6ff", "#4fd0e8", { look: "den" }) });
    shop(14, 20, cu, 1, 7, grey, { ...same, k: 64, room: room("phongchungcu", tro(S3("#f1eee8"), dye("wood", "#c9a678", 0.9), { skirt: M.trang })(6)) });
    box(dye("paving", "#a9a49a", 0.7), 14, -0.2, (yard + cu) / 2, 13, 0.204, yard - cu + 0.2);
    for (const x of [8.5, 12.6, 15.1]) box(M.than, x, 0, cu + 0.75, 0.8, 0.5, 0.5), leaves(M.la, x, 0.78, cu + 0.75, 0.34, 0.3, 0.2, 60, 0.22), wall(x, 0, cu + 0.75, 0.8, 1, 0.5);
    for (const q of [[7.25, 0.24, -66.6, 13], [20.35, 0.24, -66.6, 13]]) box(M.beTong, q[0], 0, q[2], q[1], 2.2, q[3], { solid: true });
    // Sân trượt ván phía sau: dốc, hộp, thanh trượt, vách phun sơn
    const slab = dye("smooth", "#a9adb3"), conc = dye("concrete", "#d3d1c8", 2), [sx, sz] = [14, -86];
    box(slab, sx, -0.2, -85.4, 13.4, 0.2, 25.2), box(M.beTong, 20.53, 0, -73.05, 0.62, 2.5, 0.34, { solid: true });
    const ramp = (x, z, w, f, h = 1.3, long = 2.4) => { const pts = [[0, 0]]; for (let i = 0; i <= 10; i++) { const a = (i / 10) * 1.1; pts.push([(Math.sin(a) / Math.sin(1.1)) * long, h * (1 - Math.cos(a)) / (1 - Math.cos(1.1))]); } pts.push([long + 0.9, h], [long + 0.9, 0]); const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2); add(conc, g, new THREE.Matrix4().makeRotationY(f).setPosition(x, 0, z)); const k = Math.cos(f), s = -Math.sin(f), at = (d) => [x + k * d, z + s * d]; const [ex, ez] = at(long); rod(M.inox, [ex - Math.abs(s) * w / 2, h, ez - Math.abs(k) * w / 2], [ex + Math.abs(s) * w / 2, h, ez + Math.abs(k) * w / 2], 0.035, 10); for (const [a, b, top] of [[0.3, 1, 0.26], [1, 1.7, 0.6], [1.7, long + 0.9, h]]) { const [mx, mz] = at((a + b) / 2); wall(mx, 0, mz, Math.abs(k) * (b - a) + Math.abs(s) * w, top, Math.abs(s) * (b - a) + Math.abs(k) * w); } };
    ramp(17, -85, 9, 0), ramp(11, -84, 7, PI, 1, 2);
    box(conc, 14, 0, -79, 3.2, 0.42, 1, { solid: true }); for (const s of [-1, 1]) rod(M.inox, [12.4, 0.43, -79 + s * 0.5], [15.6, 0.43, -79 + s * 0.5], 0.022, 7); rod(M.do, [12.6, 0.55, -91.6], [15.8, 0.35, -91.6], 0.035, 9); for (const x of [13, 15.4]) rod(M.sat, [x, 0, -91.6], [x, 0.5, -91.6], 0.025, 7); wall(14.2, 0, -91.6, 3.2, 0.5, 0.16);
    box(M.beTong, sx, 0, end + 2.4, 13.4, 2.8, 0.3, { solid: true }); for (const [x, z0, z1] of [[7.3, -98, -73], [20.7, -98, -73]]) if (x > 10) box(M.beTong, x, 0, (z0 + z1) / 2, 0.24, 2.4, z1 - z0, { solid: true }); else for (const [p, q] of [[z0, -88.6], [-82.4, z1]]) box(M.beTong, x, 0, (p + q) / 2, 0.24, 0.9, q - p, { solid: true }), box(M.trangVoi, x, 0.9, (p + q) / 2, 0.32, 0.06, q - p);
    box(M.beTong, 7.42, 0, end + 1.15, 0.24, 2.8, 2.6, { solid: true }); // bịt khe sau lưng tường, không là lách ra khỏi thế giới

    sign([], sx, 1.5, end + 2.56, 11.6, 2.3, SOUTH, { bg: "transparent", lit: false, frame: false, sharp: 110, art: phunSon });
    sign([["SÂN VÁN BỜ BẮC", 1.2], ["đội nón, đeo bao gối trước khi vào sân", 0.64]], 7.14, 1.5, -80.4, 2, 0.5, WEST_, { bg: "#14161f", fg: "#ffd45c", lit: false }), box(M.sat, 7.3, 0.9, -81.3, 0.07, 0.9, 0.07), box(M.sat, 7.3, 0.9, -79.5, 0.07, 0.9, 0.07);
    for (const [x, z, q] of [[13.4, -79.02, "#e0762f"], [16.2, -88.8, "#2f78c4"]]) { const y = z > -80 ? 0.42 : 0; box(gloss(q), x, y + 0.08, z, 0.78, 0.02, 0.21), [-0.26, 0.26].forEach((a) => [-0.08, 0.08].forEach((b) => tube(M.trang, x + a, y + 0.025, z + b, 0.027, 0.027, 0.03, { rx: PI / 2, sides: 12 }))); }
    tuongXanh(20.7, -98, -73.4, 2.4, -1, [["GIỮ SÂN SẠCH", 1.3], ["uống xong bỏ lon vào thùng", 0.7]], -77.4, "#ffd45c"), tuongXanh(20.7, -83.8, -73.3, 2.4, 1), tuongXanh(20.35, -72.8, -61, 2.2, 1, [["VÉ CHỈ BÁN TẠI QUẦY", 1.3], ["đừng mua của người lạ ngoài bến", 0.7]], -66.4, "#a8432a"), tuongXanh(7.25, -72.8, -61, 2.2, -1);
    thing("Trượt ván thử", [13.4, 0.4, -79], [1.2, 0.4, 1.2], "truotvan"), bench(9, -76.2), bench(18.6, -76.2);
    for (const [x, z] of [[8.2, -75], [19.8, -95.6], [8.2, -95.6]]) tube(M.sat, x, 0, z, 0.045, 0.075, 5, { sides: 10 }), box(M.den1, x, 4.95, z, 0.5, 0.08, 0.3), box(M.sat, x, 5.03, z, 0.56, 0.06, 0.36), wall(x, 0, z, 0.24, 3, 0.24), lampAt.push([x, 4.95, z, 1.5, 9]);
    // Bến xe: sân đậu, mái che, phòng vé, hai chiếc xe đang chờ giờ
    const X = { a: 21, b: x1, z: -84 }, mid = (X.a + X.b) / 2;
    box(dye("road", "#9a9aa0", 3), mid - 0.2, -0.2, (yard + X.z) / 2, X.b - X.a + 0.7, 0.2, yard - X.z);
    for (let i = 0; i < 5; i++) box(c("#f3f1ea"), 32.6 + i * 1.9 - 0.2 * i, 0.002, -78, 0.1, 0.004, 9.6);
    shop(21.2, 27.4, X.z, 1, 2, P3("#e0a070"), { depth: 6, k: 65, room: room("benxe", { lining: S3("#f7ead8"), floor: T3("#e4d9c6"), door: 0 }), win: "lam", roof: "bang", awn: "be", trim: M.trang, ...look("PHÒNG VÉ", "Bán vé, nhận hàng gửi", "🎫", "#b8502c", "#fff6dc", "#ffd45c") });
    row(27.4, x1, X.z, 1);
    const steel = gloss("#d9702c"), [rx, rz] = [27.4, -69.6];
    for (const x of [rx - 4, rx, rx + 4]) { for (const s of [-1, 1]) tube(M.sat, x, 0, rz + s * 1.5, 0.07, 0.1, 3.3, { sides: 12 }), rod(M.sat, [x, 2.3, rz + s * 1.5], [x, 2.84, rz + s * 2.42], 0.035, 7), wall(x, 0, rz + s * 1.5, 0.24, 3, 0.24); rod(M.sat, [x, 2.82, rz - 2.5], [x, 2.82, rz + 2.5], 0.04, 7); }
    add(M.tonDo, new THREE.CylinderGeometry(5.6, 5.6, 10.4, 20, 1, true, PI / 2 - 0.54, 1.08).rotateZ(PI / 2), place(rx, -2.05, rz)), add(M.trangVoi, new THREE.CylinderGeometry(5.56, 5.56, 10.3, 20, 1, true, PI / 2 - 0.54, 1.08).scale(1, 1, 1).rotateZ(PI / 2).scale(-1, 1, 1), place(rx, -2.05, rz));
    for (const f of [SOUTH, NORTH]) sign([["BẾN XE BỜ BẮC", 1.4], ["Nhận hàng gửi trong phòng vé", 0.62]], rx, 3.02, rz + Math.cos(f) * 2.78, 4.6, 0.66, f, { bg: "#b8502c", fg: "#fff6dc" });
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = rx - 2 + i * 4; for (let k = 0; k < 4; k++) box(steel, x - 0.9 + k * 0.6, 0.42, rz + s * 0.34, 0.52, 0.04, 0.44), box(steel, x - 0.9 + k * 0.6, 0.5, rz + s * 0.13, 0.5, 0.42, 0.035); for (const q of [-0.95, 0.95]) box(M.sat, x + q, 0, rz + s * 0.34, 0.05, 0.42, 0.4); wall(x, 0, rz + s * 0.3, 2.4, 0.9, 0.5); }
    lampAt.push([rx - 2.6, 2.9, rz, 1.3, 7], [rx + 2.6, 2.9, rz, 1.3, 7]); for (const x of [rx - 2.6, rx + 2.6]) box(M.sat, x, 2.96, rz, 1.3, 0.05, 0.16), box(M.den1, x, 2.92, rz, 1.2, 0.045, 0.1);
    for (const [i, x, t] of [[0, 34.2, "QUÊ NGOẠI"], [1, 37.8, "BIỂN XA"]]) { const g = new THREE.Group(), m = makeBatch(g); Vehicles.bus(m), m.box(M.than, 0, 2.34, 4.03, 1.5, 0.32, 0.1), m.flush(), g.position.set(x, 0, -77.4), scene.add(g), wall(x, 0, -77.4, 2.4, 2.9, 8.3); sign([[t, 1]], 0, 2.5, 4.085, 1.44, 0.27, 0, { bg: "#17181d", fg: "#ffb03b", lit: false, frame: false, parent: g }); for (const s of [-1, 1]) sign([[i ? "GIÓ BIỂN" : "ĐƯỜNG QUÊ", 1.2], [i ? "Bờ Bắc ⇄ Biển Xa" : "Bờ Bắc ⇄ Quê Ngoại", 0.7]], s * 1.165, 1, -2.35, 2.3, 0.5, (s * PI) / 2, { bg: "transparent", fg: "#ffffff", lit: false, frame: false, parent: g }); }
    // Trạm xe buýt nội khu, cổng bến
    for (const s of [-1, 1]) box(M.beTong, 26 + s * 4.6, 0, yard - 0.2, 0.46, 3.4, 0.46, { solid: true }); box(steel, 26, 3.4, yard - 0.2, 9.9, 0.34, 0.4);
    for (const f of [SOUTH, NORTH]) sign([["BẾN XE BỜ BẮC", 1]], 26, 4, yard - 0.2 + Math.cos(f) * 0.08, 5.2, 0.7, f, { bg: "#b8502c", fg: "#fff6dc" });
    for (const [p, q] of [[30.9, x1]]) { box(M.gachDo, (p + q) / 2, 0, yard - 0.2, q - p, 0.9, 0.24, { solid: true }), box(M.trangVoi, (p + q) / 2, 0.9, yard - 0.2, q - p, 0.07, 0.32); leaves(M.la, (p + q) / 2, 1.1, yard - 0.2, (q - p) / 2, 0.24, 0.24, 160, 0.3); wall((p + q) / 2, 0.9, yard - 0.2, q - p, 0.6, 0.3); }
    { const [bx, bz] = [23, -61.6]; rod(M.sat, [bx, 0, bz], [bx, 2.6, bz], 0.035, 8), wall(bx, 0, bz, 0.14, 2.6, 0.14); for (const f of [EAST_, WEST_]) sign([["XE BUÝT 417", 1.1], ["Bờ Bắc ⇄ Cổng trường", 0.75]], bx + Math.sin(f) * 0.05, 2.25, bz, 1.1, 0.5, f, { bg: "#1f4f96", fg: "#ffffff", lit: false }); thing("Đi xe buýt tới cổng trường", [bx, 0.6, bz], [0.7, 2, 0.9], "xenam", "busTo"); }
    for (let i = 0; i < 4; i++) plant(21.8 + i * 0.7, X.z + 0.6, 1, i % 2 ? "hoa" : "dai"); bin3(31.6, -72.6); shadeTree(38.6, -63.4, 3.6, 1.6);
    // Phố: xe hàng, ghế, cây, máy chụp hình lấy liền
    stall(12.4, -54.4, SOUTH, ["NƯỚC MÍA", "10K một ly"], "#3f8f4a", ["#48a35b", "#fff6dc"], (F) => { F.box(M.inox, -0.3, 0.91, 0, 0.7, 0.5, 0.5), [-0.1, 0.1].forEach((y) => F.tube(M.inox, -0.3, 1.16 + y - 0.3, 0.27, 0.08, 0.08, 0.6, { rz: PI / 2, sides: 18 })); for (let i = 0; i < 9; i++) F.rod(c(i % 2 ? "#a9b85a" : "#7f9a45"), [0.3 + (i % 5) * 0.07, 0.94 + Math.floor(i / 5) * 0.06, -0.38], [0.32 + (i % 5) * 0.07, 0.94 + Math.floor(i / 5) * 0.06, 0.4], 0.028, 8); for (let i = 0; i < 3; i++) F.tube(M.kinh, 0.72, 0.91, -0.2 + i * 0.16, 0.04, 0.034, 0.14), F.tube(c("#c9cf6a"), 0.72, 0.92, -0.2 + i * 0.16, 0.036, 0.03, 0.1); });
    stall(36, -54.6, NORTH, ["BẮP NƯỚNG", "12K một trái"], "#c98a1e", ["#eab63a", "#7a3a1e"], (F) => { F.box(M.than, -0.2, 0.91, 0, 1.2, 0.14, 0.5), F.box(SCREEN("#ff6a2a"), -0.2, 1.02, 0, 1.1, 0.012, 0.42); for (let i = 0; i < 6; i++) F.add(gloss(i % 3 ? "#f0c53a" : "#d99a2c"), new THREE.CapsuleGeometry(0.045, 0.22, 4, 12), -0.66 + i * 0.18, 1.1, 0, PI / 2), F.add(c("#8fb05a"), new THREE.ConeGeometry(0.045, 0.14, 8), -0.66 + i * 0.18, 1.1, -0.22, -PI / 2); F.tube(c("#5c9a45"), 0.66, 0.91, 0.1, 0.1, 0.08, 0.08, { sides: 18 }); });
    thing("Mua nước mía 10K", [12.4, 0.85, -54.4], [1.9, 0.9, 1], "nuocmia"), thing("Mua bắp nướng 12K", [36, 0.85, -54.6], [1.9, 0.9, 1], "bapnuong");
    { const F = H.frame(24.6, -54.6, NORTH); F.box(gloss("#e8b0c8"), -0.55, 0, 0, 0.9, 2.2, 1.1), F.box(gloss("#e8b0c8"), 0.55, 2.08, 0, 1.4, 0.14, 1.1), F.box(gloss("#c9688b"), 0.05, 2.2, 0, 2.3, 0.12, 1.2), F.box(SCREEN("#cfeaff"), -0.55, 1.2, 0.56, 0.5, 0.36, 0.01), F.tube(M.than, -0.55, 1.64, 0.56, 0.06, 0.06, 0.04, { rx: PI / 2 }); for (let i = 0; i < 7; i++) F.tube(cloth(i % 2 ? "#a8344a" : "#c9485f"), 0.02 + i * 0.19, 0.35, 0.5, 0.07, 0.09, 1.72, { sides: 9 }); F.tube(M.goSang, 0.55, 0.42, 0, 0.2, 0.2, 0.05), F.tube(M.sat, 0.55, 0, 0, 0.03, 0.16, 0.42), F.wall(0, 0, 0, 2.1, 2.3, 1.1), F.sign([["CHỤP HÌNH LẤY LIỀN", 1.1], ["mặt nào ra mặt đó", 0.7]], 0.05, 2.5, 0.62, 2, 0.42, { bg: "#a8344a", fg: "#fff3f6" }); ["#f3e2a0", "#cfe3f1", "#f3cfdc"].forEach((q, i) => (F.box(M.trang, -0.55, 0.3 + i * 0.26, 0.56, 0.2, 0.23, 0.008), F.box(c(q), -0.55, 0.34 + i * 0.26, 0.566, 0.16, 0.16, 0.006), F.ball(c("#dca57d"), -0.55, 0.42 + i * 0.26, 0.57, 0.035))); thing("Chụp hình lấy liền 20K", [24.6, 0.2, -54.6], [2.2, 2, 1.3], "chuphinh"); lampAt.push([24.6, 2.5, -53.9, 1, 4]); }
    shadeTree(7.6, -54.6, 3.8, 1.7, true), shadeTree(18.4, -54.6, 4.1, 1.9), shadeTree(30.4, -54.6, 3.9, 1.8, true); for (const x of [15.4, 21.4, 33.2]) bench(x, -55.2); bin3(20.2, -50.3), motorbike(13, -50.4, "#8d5bb0", 0.08), motorbike(28.6, -50.4, "#2f6ac0", 0.05), plant(11.4, -50, 1.1, "hoa"), plant(25, -50, 1, "dai"); for (const x of [20.9, 32.6]) streetLamp(x, -58.6, 0.9);
    motorbike(13.4, front + 0.9, "#48a35b", PI / 2), motorbike(25.2, front + 0.9, "#25272a", PI / 2), table2(30.6, front + 1.4), plant(15.9, front + 0.5, 1.2, "la"), plant(21.2, front + 0.5, 1.1, "hoa"), plant(33.6, front + 0.5, 1.2, "dai");
  }
  const nen = (k, w, h, a, b) => { k.beginPath(), k.roundRect(w * 0.01, h * 0.03, w * 0.98, h * 0.94, h * 0.05), k.clip(); const g = k.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a), g.addColorStop(1, b), (k.fillStyle = g), k.fillRect(0, 0, w, h); };
  // Hai bức tranh tường: đàn cá đội nón lá bơi dưới kênh, và chiều thả diều trên bờ kè
  function tranhCa(k, w, h) {
    nen(k, w, h, "#7fd0cf", "#1f6f86"); k.lineCap = "round";
    for (let r = 0; r < 4; r++) { (k.strokeStyle = "rgb(255 255 255 / 0.35)"), (k.lineWidth = h * 0.018), k.beginPath(); for (let i = 0; i <= 40; i++) k[i ? "lineTo" : "moveTo"]((i / 40) * w, h * (0.13 + r * 0.25) + Math.sin(i * 0.9 + r) * h * 0.02); k.stroke(); }
    [[0.2, 0.36, 0.17, "#ff8a4a"], [0.47, 0.62, 0.22, "#ffd24a"], [0.78, 0.34, 0.19, "#ff6f7f"], [0.86, 0.76, 0.12, "#f7f3e6"], [0.14, 0.8, 0.11, "#b6f07a"]].forEach(([x, y, r, q], i) => {
      k.save(), k.translate(x * w, y * h), i % 2 && k.scale(-1, 1); const R = r * h;
      (k.fillStyle = q), k.beginPath(), k.ellipse(0, 0, R, R * 0.62, 0, 0, 7), k.fill(), k.beginPath(), k.moveTo(-R * 0.8, 0), k.quadraticCurveTo(-R * 1.7, -R * 0.8, -R * 1.5, 0), k.quadraticCurveTo(-R * 1.7, R * 0.8, -R * 0.8, 0), k.fill();
      (k.strokeStyle = "rgb(20 40 50 / 0.3)"), (k.lineWidth = R * 0.06); for (let a = 0; a < 3; a++) k.beginPath(), k.arc(-R * (0.1 + a * 0.24), 0, R * 0.34, -1, 1), k.stroke();
      (k.fillStyle = "#ffffff"), k.beginPath(), k.arc(R * 0.55, -R * 0.1, R * 0.16, 0, 7), k.fill(), (k.fillStyle = "#14161f"), k.beginPath(), k.arc(R * 0.6, -R * 0.1, R * 0.08, 0, 7), k.fill();
      (k.fillStyle = "#f3deb0"), k.beginPath(), k.moveTo(R * 0.15, -R * 0.42), k.lineTo(R * 0.58, -R * 1.02), k.lineTo(R * 0.98, -R * 0.34), k.closePath(), k.fill(), (k.strokeStyle = "#b98f4a"), (k.lineWidth = R * 0.035), k.stroke(); k.restore();
    });
  }
  function tranhDieu(k, w, h) {
    nen(k, w, h, "#ffb36b", "#ffe6b0");
    (k.fillStyle = "#fff4d6"), k.beginPath(), k.arc(w * 0.72, h * 0.62, h * 0.2, 0, 7), k.fill(); [["#e0785a", 0.72, 0.05], ["#a8505a", 0.82, 0.04]].forEach(([q, y, a], r) => { (k.fillStyle = q), k.beginPath(), k.moveTo(0, h); for (let i = 0; i <= 30; i++) k.lineTo((i / 30) * w, h * (y + Math.sin(i * 0.5 + r * 2) * a)); k.lineTo(w, h), k.fill(); });
    [[0.2, 0.24, 0.13, "#2f8f8a"], [0.46, 0.34, 0.17, "#d8453f"], [0.87, 0.24, 0.12, "#3a5fb0"]].forEach(([x, y, r, q], i) => {
      const X = x * w, Y = y * h, R = r * h; (k.strokeStyle = "#7a3a3a"), (k.lineWidth = h * 0.006), k.beginPath(), k.moveTo(X, Y + R), k.quadraticCurveTo(X + w * 0.04, h * 0.6, w * (0.3 + i * 0.16), h * 0.8), k.stroke();
      for (const [a, b, c2] of [[[0, -1], [-0.72, 0], 1], [[0, -1], [0.72, 0], 0.86], [[0, 1], [-0.72, 0], 0.92], [[0, 1], [0.72, 0], 0.78]]) (k.fillStyle = q), (k.globalAlpha = c2), k.beginPath(), k.moveTo(X, Y), k.lineTo(X + a[0] * R, Y + a[1] * R), k.lineTo(X + b[0] * R, Y + b[1] * R), k.fill(); k.globalAlpha = 1;
      // đứa nhỏ kéo dây
      const px = w * (0.3 + i * 0.16), py = h * 0.8; (k.strokeStyle = k.fillStyle = "#3f2230"), (k.lineWidth = h * 0.022), (k.lineCap = "round"), k.beginPath(), k.arc(px + h * 0.03, py - h * 0.01, h * 0.032, 0, 7), k.fill(), k.beginPath(), k.moveTo(px + h * 0.03, py + h * 0.03), k.lineTo(px + h * 0.035, py + h * 0.1), k.lineTo(px + h * 0.07, py + h * 0.16), k.moveTo(px + h * 0.035, py + h * 0.1), k.lineTo(px - h * 0.01, py + h * 0.16), k.moveTo(px + h * 0.03, py + h * 0.045), k.lineTo(px, py), k.stroke();
    });
  }
  // Tường dài thì có dây leo phủ từ trên xuống và một câu sơn tay. f: mặt tường ngó về phía nào (1 là đông)
  function tuongXanh(x, z0, z1, high, f, lines, at, fg = "#fff6dc") {
    for (let z = z0 + 0.9, i = 0; z < z1 - 0.5; z += 1.3, i++) {
      const fall = 0.42 + 0.3 * Math.sin(i * 1.9 + x), near = lines && Math.abs(z - at) < 2.5;
      leaves(M.la, x + f * 0.1, high + 0.02, z, 0.16, 0.16, 0.72, 20, 0.28);
      if (near) continue; // chỗ có chữ thì dây đừng rủ xuống che
      leaves(M.la, x + f * 0.13, high - fall * 0.7, z, 0.08, fall * 0.75, 0.4, 22, 0.24), i % 2 && leaves(M.hoaGiay, x + f * 0.17, high - fall * 0.5, z, 0.09, fall * 0.5, 0.4, 12, 0.19);
      i % 3 || leaves(M.la, x + f * 0.16, 0.14, z + 0.5, 0.12, 0.16, 0.5, 16, 0.22);
    }
    if (lines) sign(lines, x + f * 0.135, 0.52 + (high - 0.5) * 0.42, at, 4.4, 1, (f * PI) / 2, { bg: "transparent", fg, lit: false, frame: false });
  }
  // Tranh phun sơn cuối sân ván: chữ BỜ BẮC, con cá trượt ván, sóng
  function phunSon(k, w, h) {
    const blob = (x, y, r, q) => { const g = k.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * h); g.addColorStop(0, q), g.addColorStop(1, q + "00"), (k.fillStyle = g), k.fillRect(0, 0, w, h); };
    k.beginPath(), k.roundRect(w * 0.01, h * 0.03, w * 0.98, h * 0.94, h * 0.06), k.clip(), (k.fillStyle = "#2b2f4a"), k.fillRect(0, 0, w, h);
    [[0.12, 0.3, 0.9, "#ff5a8a"], [0.38, 0.8, 1, "#3fb8c9"], [0.66, 0.2, 1, "#ffb03a"], [0.9, 0.75, 0.9, "#7b5cff"]].forEach((b) => blob(...b));
    for (let i = 0; i < 70; i++) (k.fillStyle = ["#ffffff", "#ffe36a", "#8ff0ff"][i % 3]), k.beginPath(), k.arc(((i * 0.618) % 1) * w, ((i * 0.377) % 1) * h, h * (0.004 + (i % 4) * 0.003), 0, 7), k.fill();
    Print.write(k, "BỜ BẮC", w * 0.34, h * 0.47, w * 0.44, h * 0.62, { color: "#ffe36a", edge: "#14161f" });
    k.save(), k.translate(w * 0.76, h * 0.5), k.rotate(-0.16), (k.fillStyle = "#14161f"), k.beginPath(), k.roundRect(-h * 0.5, h * 0.24, h, h * 0.055, h * 0.03), k.fill(); for (const x of [-0.32, 0.32]) k.beginPath(), k.arc(x * h, h * 0.325, h * 0.045, 0, 7), (k.fillStyle = "#ffffff"), k.fill();
    (k.fillStyle = "#ff7a45"), k.beginPath(), k.ellipse(0, 0, h * 0.4, h * 0.22, 0, 0, 7), k.fill(), k.beginPath(), k.moveTo(-h * 0.34, 0), k.lineTo(-h * 0.62, -h * 0.2), k.lineTo(-h * 0.56, h * 0.18), k.fill(), (k.fillStyle = "#ffd9b8"), k.beginPath(), k.ellipse(h * 0.04, h * 0.1, h * 0.26, h * 0.09, 0, 0, 7), k.fill(), (k.fillStyle = "#ffffff"), k.beginPath(), k.arc(h * 0.24, -h * 0.06, h * 0.065, 0, 7), k.fill(), (k.fillStyle = "#14161f"), k.beginPath(), k.arc(h * 0.26, -h * 0.06, h * 0.032, 0, 7), k.fill(), (k.strokeStyle = "#14161f"), (k.lineWidth = h * 0.016), k.beginPath(), k.arc(h * 0.3, h * 0.02, h * 0.07, 0.4, 2.4), k.stroke(); k.restore();
  }

  // ---------- Ráp lại. Ba cụm riêng, để đứng bên hẻm thì máy khỏi vẽ cả khu ----------

  const lots = {};
  let wharf = null;
  const group = (name, ...parts) => { const from = scene.children.length; parts.forEach((p) => p()), kit.flush(); lots[name] = scene.children.slice(from); };
  const more = buildDoDac({ kit, sign, H, bench, stool, plant, motorbike, thing });
  cau(), boKe(), kit.flush();
  group("giua", gocPho, quangTruong), group("tay", tay, more.tro, () => (wharf = buildBenGhe(scene, { kit, sign, H, shop, row, bench, palm, boat, bobbing, stall, motorbike, lampAt, thing, look, deep, P3 }))), group("dong", dong, more.dong);
  wall(x0 - 0.1, 0, (back + end) / 2, 0.4, 4, back - end), wall(x1 + 0.3, 0, (bank + end) / 2, 0.4, 4, bank - end);
  row(48.6, 84, front, 1);
  kit.flush(false);

  const drop = new THREE.Matrix4();
  let clock = 0;
  // hour: mấy giờ, để tháp đồng hồ chỉ cho đúng
  function update(dt, hour) {
    // Ngước nhìn tháp: kim quay vù mấy vòng rồi chỉ lại đúng giờ
    moving.whirl = Math.max(0, moving.whirl - dt);
    const ahead = (moving.whirl / 2.4) ** 2 * 3;
    for (const [g, k] of moving.hands) g.rotation.z = -((hour * k) % 12 === 0 && k < 1 ? 0 : hour * k) * Math.PI * 2 - ahead * (k < 1 ? 1 : 3) * Math.PI * 2;
    for (const d of moving.drums) d.g.rotation.x += d.s * dt;
    for (const g of moving.wheels) g.rotation.z += dt * 4;
    if (!moving.drops.visible) return;
    // Mỗi vòi 40 giọt nối đuôi nhau, kéo dài theo hướng bay nên nhìn ra tia nước chứ không ra từng hạt
    clock += dt, (moving.gush = Math.max(0, moving.gush - dt));
    const high = 1 + Math.sin(Math.min(1, moving.gush / 1.2) * Math.PI * 0.5) * 1.5; // vừa ném xu: nước phụt cao lên
    for (let i = 0; i < DROPS; i++) {
      const part = i < 400 ? 0 : i < 700 ? 1 : 2, n = [JETS, 20, 10][part], first = [0, 400, 700][part], a = ((i % n) * Math.PI * 2) / n + part * 0.2, k = (clock * [0.75, 1.1, 1.3][part] + Math.floor((i - first) / n) / [40, 15, 20][part] + ((i * 7) % 5) * 0.004) % 1;
      const at = (k) => [[2.45 - k * 0.95, 1.56 + k * 0.42, 0.82 + k * 0.3][part], [0.44 + k * 1.28 + Math.sin(k * Math.PI) * 0.75 * high, 1.74 - k * k * 1.36, 2.5 - k * k * 0.8][part]], [r, y] = at(k), [r2, y2] = at(k + 0.02);
      const tilt = Math.atan2(y2 - y, r2 - r), long = 1 + Math.hypot(r2 - r, y2 - y) * 75, c = Math.cos(a), s = Math.sin(a), e = Math.cos(tilt), f = Math.sin(tilt);
      // Cột 1: dọc theo đường bay, dài ra. Cột 2, 3: bề ngang
      moving.drops.setMatrixAt(i, drop.set(c * e * long, -c * f, -s, c * r, f * long, e, 0, y, s * e * long, -s * f, c, s * r, 0, 0, 0, 1));
    }
    moving.drops.instanceMatrix.needsUpdate = true;
  }
  return { lots, update, moving, homes, wharf, bicycle };
}
