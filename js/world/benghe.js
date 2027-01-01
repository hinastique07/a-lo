// Bến ghe: khúc bờ kè phía tây Bờ Bắc. Cầu ván chìa ra kênh, ghe chở trái cây cập hai bên, xe ba gác đợi trên bờ.
// Việc bưng thùng và mua gạo rau ở đây nằm trong js/game/north.js.

const BEN = { x0: -61.8, x1: -38, pier: [-55.6, -52], tip: -21.4, pile: [-53.8, 0, -22.6], cart: [-44.6, 0.62, -33.1] };

function buildBenGhe(scene, { kit, sign, H, shop, row, bench, palm, boat, bobbing, stall, motorbike, lampAt, thing, look, deep, P3 }) {
  const { M, dye, makeBatch } = Scenery, { box, tube, ball, rod, wall, add, place } = kit, PI = Math.PI, EAST_ = PI / 2, WEST_ = -PI / 2;
  const { bank, front } = BAC, [a, b] = BEN.pier, mid = (a + b) / 2, c = (q) => dye("matte", q), gloss = (q) => dye("gloss", q), cloth = (q) => dye("cloth", q);
  const teal = gloss("#2f8f8a"), wood = M.goSang, plank = c("#c99a5e"), dark = M.goToi;

  const FRUIT = { dua: "#7da653", cam: "#ef8d2f", xoai: "#e9b93c", hau: "#3f7f45" };
  // Trong vựa: sọt trái cây xếp bậc thang, buồng chuối treo, dưa hấu dưới đất
  const stock = (F, w, deep) => {
    ["cam", "xoai", "dua", "cam"].forEach((f, i) => { for (let r = 0; r < 3; r++) {
      const u = ((i + 0.5) / 4 - 0.5) * (w - 0.5), y = 0.1 + r * 0.42, d = -0.62 - r * 0.4;
      F.box(c("#a87c46"), u, r ? y - 0.38 : 0, d, 1.28, r ? 0.38 : 0.1, 0.4), F.box(plank, u, y, d + 0.18, 1.24, 0.2, 0.03), F.box(plank, u, y, d, 1.24, 0.1, 0.36);
      for (let k = 0; k < 21; k++) F.ball(gloss(FRUIT[f]), u + ((k % 7) / 6 - 0.5) * 1.06, y + 0.17 + ((k * 5) % 3) * 0.015, d - 0.1 + Math.floor(k / 7) * 0.11, f === "dua" ? 0.092 : 0.078);
    } });
    for (const u of [-w * 0.34, 0, w * 0.34]) { F.rod(M.sat, [u, 2.5, -0.35], [u, 2.9, -0.35], 0.008, 5); for (let k = 0; k < 18; k++) { const a = k * 1.05; F.ball(gloss("#f0c53a"), u + Math.cos(a) * 0.12, 1.95 + Math.floor(k / 6) * 0.17, -0.35 + Math.sin(a) * 0.12, 0.05, 1.9); } }
  };

  // Dãy nhà sau bến, giữa là vựa trái cây
  row(-62, -50.4, front, 1);
  shop(-50.4, -43.6, front, 1, 2, P3("#dcae62"), { depth: deep, k: 71, ground: "mo", inside: stock, win: "lam", roof: "ton", awn: "ton", ...look("VỰA TRÁI CÂY CHÚ MƯỜI", "Hàng ghe về mỗi sáng", "🍉", "#2f6b3a", "#fff6dc", "#f0b93a") });
  row(-43.6, -38, front, 1);

  // Nền bờ kè, lan can chừa khúc cầu ván, cọc buộc ghe
  box(dye("paving", "#c9b7a4", 0.6), (BEN.x0 + BEN.x1) / 2 - 0.2, -0.2, (bank + front) / 2, BEN.x1 - BEN.x0 + 0.4, 0.2, bank - front), box(M.beTong, (BEN.x0 + BEN.x1) / 2, -0.012, front + 0.5, BEN.x1 - BEN.x0, 0.016, 0.16);
  for (const [p, q] of [[BEN.x0, a], [b, BEN.x1]]) {
    const n = Math.round((q - p) / 2);
    for (let i = 0; i <= n; i++) { const x = p + ((q - p) * i) / n; box(M.trangVoi, x, 0, bank, 0.2, 1.05, 0.2), ball(M.trangVoi, x, 1.12, bank, 0.1); }
    for (const y of [0.3, 0.62, 0.94]) rod(teal, [p, y, bank], [q, y, bank], 0.03);
    wall((p + q) / 2, 0, bank, q - p, 1.2, 0.24);
  }
  wall(BEN.x0 - 0.3, 0, (bank + front) / 2, 0.6, 4, bank - front + 1);

  // Cầu ván: cọc, đà ngang, ván, dây thừng
  const long = bank - BEN.tip;
  for (let z = bank + 0.16, i = 0; z < BEN.tip; z += 0.3, i++) box(i % 3 ? wood : M.go, mid + ((i * 7) % 3 - 1) * 0.015, -0.07, z, b - a, 0.07, 0.275);
  for (const s of [a + 0.14, b - 0.14]) {
    box(dark, s, -0.24, (bank + BEN.tip) / 2, 0.14, 0.17, -long);
    for (const z of [-28.4, -25.9, -23.7, BEN.tip + -0.15]) tube(dark, s, -2.6, z, 0.1, 0.12, 3.5, { sides: 12 }), tube(M.sat, s, 0.72, z, 0.108, 0.108, 0.05, { sides: 12 });
    const P = [bank, -28.4, -25.9, -23.7, BEN.tip - 0.15];
    for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { const at = (t) => [s, 0.8 - Math.sin(t * PI) * 0.16, P[i] + (P[i + 1] - P[i]) * t]; rod(c("#c9a868"), at(k / 5), at((k + 1) / 5), 0.016, 6); }
  }
  rod(c("#c9a868"), [a + 0.14, 0.78, BEN.tip - 0.15], [b - 0.14, 0.78, BEN.tip - 0.15], 0.016, 6);
  wall(a, 0, (bank + BEN.tip) / 2, 0.24, 1.4, -long + 0.2), wall(b, 0, (bank + BEN.tip) / 2, 0.24, 1.4, -long + 0.2), wall(mid, 0, BEN.tip, b - a, 1.4, 0.24);
  for (const s of [-1, 1]) add(M.than, new THREE.TorusGeometry(0.3, 0.1, 9, 24), place(mid + s * ((b - a) / 2 + 0.06), -0.34, -24.8, 0, PI / 2));

  // Hai chiếc ghe cập cầu, chở đầy trái cây
  [[a - 1.05, -24.9, "#2f6ac0", ["hau", "xoai"]], [b + 1.05, -25.3, "#c2353c", ["cam", "dua"]]].forEach(([x, z, color, [f1, f2]], i) => {
    const g = boat(6.4, color, true), m = makeBatch(g);
    for (const [f, z0] of [[f1, 0.5], [f2, 1.75]]) {
      const r = { hau: 0.15, dua: 0.125, cam: 0.085, xoai: 0.085 }[f], n = Math.floor(0.88 / (r * 2)), rows = Math.floor(1.15 / (r * 2.1));
      for (let y = 0; y < 2; y++) for (let i = 0; i < n - y; i++) for (let j = 0; j < rows - y; j++) m.ball(gloss((i + j * 3) % 4 || f !== "hau" ? FRUIT[f] : "#5c9a52"), (i - (n - 1 - y) / 2) * r * 2, 0.58 + r * (0.7 + y * 1.5), z0 + (j - (rows - 1 - y) / 2) * r * 2.1, r, f === "hau" ? 0.88 : 1);
    }
    m.flush(), g.position.set(x, -1.47, z), (g.rotation.y = i ? 0.03 : -0.03), bobbing.push({ g, y: -1.47, by: 0 });
    rod(c("#c9a868"), [i ? b - 0.14 : a + 0.14, 0.74, -23.7], [x, -0.72, z + 2.9], 0.014, 6);
  });

  // Thùng trái cây: năm thùng chờ ở đầu cầu, năm chỗ trống trên xe ba gác. Bưng cái nào thì cái đó đổi chỗ
  function crate(f, x, y, z, ry) {
    const g = new THREE.Group(), m = makeBatch(g);
    m.box(c("#a87c46"), 0, 0, 0, 0.5, 0.03, 0.36);
    for (const s of [-1, 1]) { for (const h of [0.03, 0.13, 0.23]) m.box(plank, 0, h, s * 0.17, 0.52, 0.075, 0.018), m.box(plank, s * 0.25, h, 0, 0.018, 0.075, 0.34); for (const e of [-1, 1]) m.box(c("#8a6336"), s * 0.235, 0.02, e * 0.155, 0.03, 0.29, 0.03); }
    for (let k = 0; k < 15; k++) m.ball(gloss(FRUIT[f]), ((k % 5) / 4 - 0.5) * 0.38, 0.235 + ((k * 7) % 3) * 0.012, (Math.floor(k / 5) / 2 - 0.5) * 0.23, 0.058);
    m.flush(), g.position.set(x, y, z), (g.rotation.y = ry), scene.add(g);
    return g;
  }
  const kinds = ["cam", "xoai", "cam", "xoai", "cam"], [px, , pz] = BEN.pile, [qx, qy, qz] = BEN.cart;
  const pile = [[-0.62, 0], [0, 0], [0.62, 0], [-0.3, 0.32], [0.32, 0.32]].map(([u, y], i) => crate(kinds[i], px + u, y, pz + (i % 2) * 0.03, (i - 2) * 0.04));
  const cart = [[-0.58, 0, -0.24], [0, 0, -0.24], [-0.58, 0, 0.2], [0, 0, 0.2], [-0.29, 0.31, 0]].map(([u, y, d], i) => crate(kinds[i], qx + u, qy + y, qz + d, (i - 2) * 0.03));
  wall(px, 0, pz - 0.05, 1.9, 0.7, 0.5);

  // Xe ba gác: thùng xe, hai bánh sau, đầu là chiếc xe máy
  box(M.sat, qx - 0.28, 0.44, qz, 1.75, 0.07, 1.06), box(wood, qx - 0.28, 0.5, qz, 1.75, 0.1, 1.06);
  for (const s of [-1, 1]) {
    box(gloss("#2f6ac0"), qx - 0.28, 0.6, qz + s * 0.52, 1.75, 0.2, 0.035), box(M.sat, qx - 0.28, 0.82, qz + s * 0.52, 1.75, 0.03, 0.045);
    add(M.than, new THREE.TorusGeometry(0.28, 0.06, 10, 28), place(qx - 0.5, 0.34, qz + s * 0.66)), add(M.inox, new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), place(qx - 0.5, 0.34, qz + s * 0.66, PI / 2)), ball(M.sat, qx - 0.5, 0.34, qz + s * 0.7, 0.045);
  }
  box(gloss("#2f6ac0"), qx - 1.15, 0.6, qz, 0.035, 0.2, 1.06);
  motorbike(qx + 1.5, qz, "#3a7d5a", PI / 2), rod(M.sat, [qx + 0.55, 0.5, qz], [qx + 1, 0.52, qz], 0.03, 8), wall(qx - 0.25, 0, qz, 1.9, 1, 1.25);

  // Cân đồng hồ, chồng sọt tre, đống dừa, bạt che
  { const x = -48.6, z = -34.6; box(M.sat, x, 0, z, 0.62, 0.12, 0.5), tube(M.sat, x, 0.12, z - 0.18, 0.03, 0.03, 0.9), box(gloss("#3f8f5a"), x, 0.95, z - 0.18, 0.34, 0.36, 0.1), add(M.trang, new THREE.CircleGeometry(0.135, 30), place(x, 1.13, z - 0.127)), rod(M.do, [x, 1.13, z - 0.122], [x + 0.06, 1.21, z - 0.122], 0.006, 5), wall(x, 0, z, 0.62, 1.3, 0.5); }
  for (let i = 0; i < 5; i++) tube(c(i % 2 ? "#c99f5c" : "#b98a4a"), -41.1, i * 0.14, -35, 0.3, 0.24, 0.2, { sides: 20 }); wall(-41.1, 0, -35, 0.6, 0.9, 0.6);
  for (let i = 0; i < 15; i++) { const t = i < 9 ? 0 : 1, k = t ? i - 9 : i; ball(gloss(i % 4 ? "#7da653" : "#a8794a"), -60.2 + (k % 3) * 0.3 + t * 0.14, 0.15 + t * 0.24, -34.9 + Math.floor(k / 3) * 0.29 + t * 0.12, 0.16); } wall(-59.9, 0, -34.6, 1.1, 0.6, 1.1);
  for (const x of [-60.8, -49.4, -40]) tube(M.sat, x, 0, bank - 0.6, 0.035, 0.06, 2.9, { sides: 10 }), ball(M.den1, x, 3.02, bank - 0.6, 0.15), wall(x, 0, bank - 0.6, 0.2, 2.8, 0.2), lampAt.push([x, 3.02, bank - 0.6, 1.1, 5.5]);
  for (const [x, h, l] of [[-58.4, 6, 0.12], [-46.6, 5.4, -0.1]]) palm(x, bank - 1.3, h, l), tube(M.beTong, x, 0, bank - 1.3, 0.5, 0.56, 0.16, { sides: 24 }), tube(c("#5f4632"), x, 0.13, bank - 1.3, 0.44, 0.44, 0.04, { sides: 24 }), wall(x, 0, bank - 1.3, 0.5, 3, 0.5);
  bench(-42.4, bank - 1.1);

  // Sạp gạo rau
  stall(-56.9, -34.5, 0, ["GẠO, RAU, TRỨNG", "150K đủ ăn 10 ngày"], "#2f6b3a", ["#48a35b", "#fff6dc"], (F) => {
    for (const [u, q] of [[-0.68, "#f4efe2"], [-0.3, "#e9d9b0"]]) F.tube(cloth("#d9c49a"), u, 0.91, -0.1, 0.17, 0.15, 0.24, { sides: 20 }), F.tube(c(q), u, 1.13, -0.1, 0.155, 0.155, 0.03, { sides: 20 });
    for (let i = 0; i < 9; i++) F.add(c(["#5c9a45", "#7fb356", "#4d8f45"][i % 3]), new THREE.SphereGeometry(0.1, 10, 8).scale(1, 0.7, 0.8), 0.12 + (i % 3) * 0.19, 0.97 + Math.floor(i / 6) * 0.08, -0.24 + (Math.floor(i / 3) % 2) * 0.24);
    F.box(c("#b9a88c"), 0.76, 0.91, 0.02, 0.3, 0.05, 0.42); for (let i = 0; i < 12; i++) F.ball(c("#e8c39a"), 0.66 + (i % 3) * 0.1, 0.985, -0.13 + Math.floor(i / 3) * 0.1, 0.04, 1.2);
  });

  sign([["BẾN GHE BỜ BẮC", 1.3], ["bốc hàng mỗi tuần, trả tiền ngay", 0.66]], -40.03, 2.62, -32.9, 3, 0.66, EAST_, { bg: "#1f5a5a", fg: "#ffe9b8" }), sign([["PHỐ BỜ BẮC", 1.3], ["tiệm xe đạp, ký túc xá, bến xe", 0.66]], -40.37, 2.62, -32.9, 3, 0.66, WEST_, { bg: "#1f5a5a", fg: "#ffe9b8" });
  for (const z of [-34.35, -31.45]) tube(M.sat, -40.2, 0, z, 0.045, 0.055, 2.96, { sides: 12 }), wall(-40.2, 0, z, 0.16, 2.9, 0.16);
  return { pile, cart };
}
