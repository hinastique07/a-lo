// Khu gầm cầu: bãi đất sau lưng trường, dựa vô cầu đường tàu. Có kho Giao Lẹ 417, nhà bé Na, vườn rau, chỗ chơi.
// Hai đường vô: cổng nhỏ trên tường trường, và con hẻm giữa dãy tiệm bên kia phố.

const GAM = { x0: 14, x1: 41.5, z0: 58, z1: 80.4, gate: [66.9, 69.5], lane: [35.4, 38.4] }; // gate: cổng trường theo z. lane: hẻm ra phố theo x

function buildGamCau(scene, { kit, sign, H, shadeTree, bench, stool, plant, motorbike, cat, lampAt, thing }) {
  const { M, R, dye } = Scenery;
  const { box, tube, ball, rod, add, place, wall, leaves } = kit;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const { x0, x1, z0, z1, gate, lane } = GAM, mid = (gate[0] + gate[1]) / 2;
  const c = (color) => dye("matte", color), gloss = (color) => dye("gloss", color);
  const brick = dye("floorTile", "#cdbfa8", 0.45), path = dye("cementTile", "#ffffff", 0.6), tin = dye("metal", "#c9573f"), white = M.trangVoi;

  function ground() {
    // Rộng hơn sân một chút để luồn dưới chân nhà, không hở khe
    box(dye("smooth", "#9cc47f", 5), (x0 + x1 + 9) / 2, -0.12, (z0 + z1 + 9) / 2, x1 - x0 + 9, 0.125, z1 - z0 + 9);
    const lay = (m, a, b, d, e, y = 0.012) => box(m, (a + b) / 2, y - 0.1, (d + e) / 2, b - a, 0.1, e - d);
    lay(path, x0, 33.4, gate[0] - 0.1, gate[1] + 0.1), lay(brick, 33.4, x1, z0, 73.6), lay(path, lane[0], lane[1], 51.4, z0 + 0.02), lay(brick, 15.4, 23.4, 75.4, z1 + 0.6), lay(path, 18.2, 20.4, gate[1] + 0.1, 75.4);
    // Cỏ mọc thành bụi, chừa lối đi
    for (let i = 0; i < 190; i++) {
      const x = R(33, 14.6), z = R(80, 58.6);
      if ((z > 66.4 && z < 70) || (x < 23.8 && z > 75) || (x > 17.8 && x < 20.8 && z > 69) || (x > 27.4 && x < 31.4 && z > 72)) continue;
      for (let k = 0; k < 6; k++) kit.blade(dye("blade", k % 2 ? "#5c9a45" : "#86b556"), [x + Math.cos(k * 2.4) * 0.08, 0, z + Math.sin(k * 2.4) * 0.08], [Math.cos(k * 1.7) * 0.5, 1, Math.sin(k * 1.7) * 0.5], 0.13 + (i % 4) * 0.035, 0.018, 0.2);
    }
    // Vô hình: lưng dãy tiệm, chân cầu, mặt nhà phía nam
    wall((x0 + lane[0]) / 2, 0, z0 - 0.3, lane[0] - x0, 3, 0.4), wall((lane[1] + x1) / 2, 0, z0 - 0.3, x1 - lane[1], 3, 0.4), wall(x1 + 0.1, 0, (z0 + z1) / 2, 0.5, 3, z1 - z0 + 1), wall((x0 + x1) / 2, 0, z1 + 0.35, x1 - x0, 3, 0.4);
  }

  // Cổng nhỏ khoét trên tường trường
  function schoolGate() {
    const wide = gate[1] - gate[0];
    for (const z of [gate[0] - 0.2, gate[1] + 0.2]) box(M.vang, x0, 0, z, 0.5, 2.9, 0.44, { solid: true }), box(M.gachDo, x0, 0, z, 0.56, 0.6, 0.5), box(white, x0, 2.9, z, 0.62, 0.1, 0.56), ball(white, x0, 3.1, z, 0.13);
    box(M.vang, x0, 2.3, mid, 0.3, 0.6, wide), box(dye("clay", "#c4694a", 0.9), x0 - 0.22, 2.98, mid, 0.6, 0.06, wide + 0.3, { rz: 0.4 }), box(dye("clay", "#c4694a", 0.9), x0 + 0.22, 2.98, mid, 0.6, 0.06, wide + 0.3, { rz: -0.4 });
    sign([["KHU GẦM CẦU", 1.2], ["Kho hàng, nhà bé Na, vườn rau", 0.7]], x0 - 0.17, 2.6, mid, 2.4, 0.5, WEST_, { bg: "#2f8071", fg: "#ffffff" });
    sign([["LỐI VÔ TRƯỜNG", 1.2], ["Nhớ đem theo cái đầu", 0.7]], x0 + 0.17, 2.6, mid, 2.4, 0.5, EAST_, { bg: "#1f4f96", fg: "#ffffff" });
    // Cánh cổng sắt mở sẵn, ép sát tường
    for (const s of [-1, 1]) {
      const from = s < 0 ? gate[0] : gate[1];
      for (let i = 0; i <= 5; i++) rod(M.lam, [x0 + 0.3, 0.1, from + s * (0.1 + i * 0.22)], [x0 + 0.3, 2, from + s * (0.1 + i * 0.22)], 0.014, 6);
      for (const y of [0.2, 1.05, 1.95]) rod(M.xanhNhua, [x0 + 0.3, y, from + s * 0.1], [x0 + 0.3, y, from + s * 1.2], 0.024, 6);
    }
    plant(x0 - 0.55, gate[0] - 0.75, 1, "hoa"), plant(x0 - 0.55, gate[1] + 0.75, 1, "hoa");
  }

  // Hẻm thông ra phố: hai vách nhà, chậu cây, dây cờ
  function laneOut() {
    const [a, b] = lane;
    for (const x of [a - 0.12, b + 0.12]) box(x < 36 ? M.kem : M.xanh, x, 0, 54.7, 0.24, 3.4, 6.3, { solid: true }), box(M.gachDo, x, 0, 54.7, 0.3, 0.55, 6.32), box(white, x, 3.4, 54.7, 0.34, 0.08, 6.36);
    for (const x of [a, b]) box(M.goToi, x, 0, 51.35, 0.16, 3.6, 0.16);
    box(M.goToi, (a + b) / 2, 3.5, 51.35, b - a + 0.5, 0.14, 0.18);
    sign([["HẺM GẦM CẦU", 1.4], ["Kho Giao Lẹ 417, nhà chị Duyên", 0.75]], (a + b) / 2, 3.12, 51.28, 2.7, 0.62, NORTH, { bg: "#2f8071", fg: "#ffffff" });
    sign([["RA PHỐ", 1.4], ["Nhìn hai bên rồi hãy bước", 0.7]], (a + b) / 2, 3.12, 57.75, 2.7, 0.62, SOUTH, { bg: "#eab63a", fg: "#25272a" });
    for (const x of [a, b]) box(M.goToi, x, 0, 57.68, 0.12, 3.5, 0.12);
    for (let k = 0; k < 3; k++) {
      const z = 52.8 + k * 1.9, at = (t) => [a + t * (b - a), 3.3 - Math.sin(t * PI) * 0.35, z];
      for (let i = 0; i < 8; i++) rod(M.than, at(i / 8), at((i + 1) / 8), 0.006, 4);
      for (let i = 1; i < 8; i++) { const [x, y] = at(i / 8), f = new THREE.ConeGeometry(0.1, 0.24, 3); add(dye("cloth", ["#d8453f", "#ffd45c", "#4f9fd0", "#7cc05a"][(i + k) % 4]), f, place(x, y - 0.13, z, PI).scale(new THREE.Vector3(1, 1, 0.12))); }
    }
    for (const [x, z, kind] of [[a + 0.35, 56.4, "la"], [b - 0.35, 53, "hoa"], [b - 0.35, 55.6, "dai"]]) plant(x, z, 0.95, kind);
    lampAt.push([(a + b) / 2, 3.2, 55, 1, 5]), ball(M.den1, (a + b) / 2, 3.12, 55, 0.1), rod(M.than, [(a + b) / 2, 3.2, 55], [(a + b) / 2, 3.42, 55], 0.008, 4);
  }

  // Kho Giao Lẹ 417, dựa lưng vô chân cầu
  function depot() {
    const z = 65.4, card = c("#c99a63"), tape = c("#e6d3a8"), steel = M.sat;
    box(dye("metal", "#d9a13a"), 38.7, 3.32, z, 6, 0.08, 9.4, { rz: -0.07 });
    for (const q of [-4.4, 0, 4.4]) rod(steel, [35.95, 0, z + q], [35.95, 3.5, z + q], 0.055), wall(35.95, 0, z + q, 0.16, 3, 0.16), rod(steel, [35.95, 3.44, z + q], [41.4, 3.08, z + q], 0.04, 6);
    rod(steel, [35.95, 3.46, z - 4.5], [35.95, 3.46, z + 4.5], 0.045);
    sign([["KHO GIAO LẸ 417", 1.5], ["Lẹ nhưng không ẩu", 0.75]], 35.8, 4.05, z, 5.4, 0.86, WEST_, { bg: "#d8352b", fg: "#ffffff" });
    // Kệ hàng sát tường, thùng đủ cỡ
    for (const q of [-3.4, 0, 3.4]) {
      const wide = q ? 2.4 : 2.8;
      for (const s of [-1, 1]) for (const d of [40.72, 41.24]) box(steel, d, 0, z + q + (s * wide) / 2, 0.05, 2.3, 0.05);
      for (const y of [0.18, 0.95, 1.7]) {
        box(M.goSang, 40.98, y, z + q, 0.6, 0.05, wide);
        if (!q && y > 1.6) continue; // chỗ của Bưu Phẩm
        for (let at = -wide / 2 + 0.2, i = 0; at < wide / 2 - 0.2; i++) {
          const w = 0.26 + ((i * 7 + q * 3 + y * 10) % 4) * 0.08, h = 0.22 + ((i * 5 + 3) % 4) * 0.08;
          box(i % 4 === 2 ? gloss("#4f9fd0") : card, 40.98, y + 0.05, z + q + at + w / 2, 0.42, h, w - 0.03), box(tape, 40.98, y + 0.052 + h, z + q + at + w / 2, 0.43, 0.004, 0.05), box(M.trang, 40.765, y + 0.05 + h * 0.4, z + q + at + w / 2, 0.006, 0.09, 0.12);
          at += w;
        }
      }
      wall(40.98, 0, z + q, 0.7, 2.3, wide);
    }
    cat(40.95, 1.75, z - 0.2, WEST_, "#d9822b", "#8a4a1c", "mèo Bưu Phẩm");
    sign([["BƯU PHẨM", 1.2], ["Quản lý kho", 0.8]], 40.66, 1.62, z + 0.75, 0.62, 0.2, WEST_, { bg: "#fff1c9", fg: "#5a2a14", lit: false });
    // Bàn nhận hàng: cân, sổ, băng keo
    box(M.go, 37.6, 0.78, z, 0.75, 0.06, 2.2), wall(37.6, 0, z, 0.75, 0.9, 2.2);
    for (const s of [-1, 1]) for (const d of [-0.3, 0.3]) box(M.goToi, 37.6 + d, 0, z + s, 0.07, 0.78, 0.07);
    box(gloss("#2f5fa8"), 37.6, 0.84, z - 0.7, 0.36, 0.08, 0.36), box(M.inox, 37.6, 0.92, z - 0.7, 0.4, 0.02, 0.4), box(card, 37.6, 0.94, z - 0.7, 0.28, 0.2, 0.26);
    box(gloss("#c93a40"), 37.55, 0.84, z + 0.1, 0.3, 0.03, 0.22), box(M.trang, 37.55, 0.872, z + 0.1, 0.27, 0.006, 0.19);
    add(tape, new THREE.TorusGeometry(0.06, 0.025, 8, 20), place(37.55, 0.87, z + 0.6, PI / 2));
    // Chồng thùng chờ giao, xe đẩy, hai chiếc xe giao hàng
    for (const [x, q, y, w] of [[36.7, 3.5, 0, 0.6], [37.3, 3.6, 0, 0.55], [36.95, 3.5, 0.5, 0.5], [39.6, -3.9, 0, 0.6]]) box(card, x, y, z + q, w, 0.46, w), box(tape, x, y + 0.462, z + q, w + 0.004, 0.004, 0.07), y || wall(x, 0, z + q, w, 0.9, w);
    motorbike(34.6, 62.4, "#d8352b", EAST_), motorbike(34.6, 63.7, "#d8352b", EAST_);
    for (const q of [62.4, 63.7]) box(gloss("#d8352b"), 33.95, 0.86, q, 0.5, 0.5, 0.52), box(M.trang, 33.95, 1.05, q, 0.51, 0.12, 0.53);
    sign([["HÔM NAY", 1.2], ["Gói đã giao: nhiều", 0.9], ["Gói bị mèo nằm: 1", 0.9]], 36.02, 1.7, z + 4.4, 0.95, 0.7, WEST_, { bg: "#1f4a2a", fg: "#ffffff", lit: false });
    for (const q of [-2.4, 2.4]) box(H.LIGHT, 38.4, 3.02, z + q, 1.2, 0.05, 0.12), lampAt.push([38.4, 2.95, z + q, 1, 6]);
  }

  // Nhà chị Duyên và bé Na: hiên mái tôn, bàn học, tranh khủng long
  function house() {
    const F = H.frame(19.3, z1 - 0.2, NORTH), skin = dye("plaster", "#f0c4a0", 3);
    F.box(skin, 0, 0, -0.1, 7.4, 3.3, 0.3), F.box(M.gachDo, 0, 0, 0.07, 7.42, 0.6, 0.06), F.box(white, 0, 3.3, 0, 7.6, 0.12, 0.5);
    F.box(M.cua, -1.9, 0, 0.08, 1.15, 2.25, 0.07), F.box(white, -1.9, 2.25, 0.1, 1.4, 0.1, 0.14), F.ball(M.dong, -1.5, 1.05, 0.14, 0.035);
    for (const u of [0.7, 2.7]) F.box(white, u, 0.95, 0.07, 1.5, 1.35, 0.06), F.box(H.pane(u > 1 ? 1 : 4), u, 1.02, 0.11, 1.32, 1.2, 0.03), F.box(M.sach, u, 1.02, 0.13, 0.05, 1.2, 0.05), F.box(white, u, 0.86, 0.14, 1.66, 0.08, 0.24);
    F.box(tin, 0, 2.86, 1.45, 7.7, 0.06, 2.9, { rx: 0.1 });
    for (const u of [-3.6, -1, 3.6]) F.rod(M.goToi, [u, 0, 2.7], [u, 2.76, 2.7], 0.05), F.wall(u, 0, 2.7, 0.14, 2.7, 0.14);
    F.sign([["NHÀ BÉ NA", 1.3], ["Có dạy kèm, có cây ổi", 0.75]], 0, 3.02, 2.86, 2.9, 0.5, { bg: "#ffd45c", fg: "#5a2a14" });
    // Bàn học: tập, hộp bút, bánh, con khủng long nhựa
    F.box(M.goSang, 0.4, 0.56, 1.5, 1.5, 0.05, 0.8), F.wall(0.4, 0, 1.5, 1.4, 0.62, 0.7);
    for (const s of [-1, 1]) for (const d of [-0.32, 0.32]) F.box(M.goToi, 0.4 + s * 0.66, 0, 1.5 + d, 0.06, 0.56, 0.06);
    F.box(M.trang, 0.35, 0.612, 1.5, 0.42, 0.012, 0.3), F.box(gloss("#4f9fd0"), -0.12, 0.612, 1.62, 0.26, 0.05, 0.19), F.tube(gloss("#e2607f"), 0.95, 0.612, 1.35, 0.04, 0.04, 0.1);
    for (let i = 0; i < 5; i++) F.rod(gloss(["#d8453f", "#ffd45c", "#48a35b", "#2f78c4", "#8d5bb0"][i]), [0.95, 0.66, 1.35], [0.95 + Math.cos(i * 1.3) * 0.045, 0.8, 1.35 + Math.sin(i * 1.3) * 0.045], 0.007, 5);
    const dino = gloss("#5fae52");
    F.ball(dino, 0.92, 0.69, 1.7, 0.055, 0.9), F.rod(dino, [0.88, 0.7, 1.7], [0.8, 0.8, 1.7], 0.02, 8), F.ball(dino, 0.785, 0.815, 1.7, 0.03), F.rod(dino, [0.96, 0.69, 1.7], [1.08, 0.64, 1.7], 0.018, 8);
    for (const u of [0.89, 0.95]) for (const d of [1.67, 1.73]) F.rod(dino, [u, 0.67, d], [u, 0.615, d], 0.012, 6);
    const [sx, , sz] = F.P(0.4, 0, 0.72), [tx, , tz] = F.P(0.4, 0, 2.3);
    stool(sx, sz, gloss("#e2607f")), stool(tx, tz, M.xanhNhua);
    // Tranh khủng long dán trên tường, vẽ bằng nét của trẻ con
    for (const [u, tilt, color] of [[-0.55, 0.05, "#5fae52"], [1.7, -0.06, "#d9713a"]]) F.sign([], u, 1.75, 0.12, 0.5, 0.4, { bg: "#fffdf3", lit: false, tilt, art(g, w, h) { g.strokeStyle = color, g.lineWidth = h * 0.05, g.lineCap = "round", g.beginPath(), g.moveTo(w * 0.12, h * 0.62), g.quadraticCurveTo(w * 0.4, h * 0.2, w * 0.64, h * 0.5), g.lineTo(w * 0.72, h * 0.24), g.lineTo(w * 0.86, h * 0.28), g.stroke(), g.beginPath(); for (const x of [0.36, 0.56]) g.moveTo(w * x, h * 0.5), g.lineTo(w * x, h * 0.82); g.stroke(); } });
    F.box(H.LIGHT, 0.4, 2.62, 1.6, 0.9, 0.05, 0.1), lampAt.push([...F.P(0.4, 2.55, 1.6), 1, 5]);
    F.plant(-3.1, 0.6, 1, "hoa"), F.plant(3.2, 0.6, 1, "dai"), F.plant(-3.1, 2.2, 0.8, "la");
    // Dây phơi bên hông nhà
    for (const x of [24.4, 28]) rod(M.sat, [x, 0, 79], [x, 2.1, 79], 0.03), wall(x, 0, 79, 0.12, 2, 0.12);
    rod(M.than, [24.4, 2, 79], [28, 2, 79], 0.006, 4);
    [["#e2607f", 0.5], ["#4f9fd0", 0.6], ["#ffd45c", 0.45], ["#f1efe8", 0.7], ["#7cc05a", 0.5]].forEach(([color, w], i) => box(dye("cloth", color), 24.9 + i * 0.64, 2 - w * 1.1, 79, w, w * 1.1, 0.02));
  }

  // Vườn rau, cây lớn, ô lò cò, ghế ngồi coi tàu
  function yard() {
    for (let i = 0; i < 3; i++) {
      const z = 72 + i * 1.15;
      box(c("#6f4a30"), 15.6, 0, z, 2.2, 0.16, 0.7), wall(15.6, 0, z, 2.2, 0.4, 0.7);
      for (const s of [-1, 1]) box(M.goToi, 15.6, 0, z + s * 0.37, 2.3, 0.2, 0.05);
      for (let k = 0; k < 6; k++) { const x = 14.75 + k * 0.34; leaves(i === 1 ? dye("leaf", "#c7d88a") : M.la, x, 0.27, z, 0.15, 0.1, 0.2, 12, 0.22), i === 2 && k % 2 && ball(gloss("#d8453f"), x, 0.36, z + 0.1, 0.045); }
    }
    sign([["VƯỜN RAU", 1.2], ["Ai cần cứ hái, chừa gốc", 0.75]], 16.95, 0.72, 73.1, 0.95, 0.36, EAST_, { bg: "#f4efdf", fg: "#2f5a2a", lit: false }), rod(M.goToi, [16.9, 0, 73.1], [16.9, 0.9, 73.1], 0.025);
    thing("Tưới vườn rau", [15.6, 0.1, 73.1], [2.4, 0.7, 3], "vuonrau");
    shadeTree(25.4, 72.6, 4.1, 2.2), shadeTree(22, 62.2, 3.7, 1.8, true), shadeTree(32, 77.4, 3.4, 1.5, true);
    bench(25.4, 70.9), bench(23.4, 72.8, 1), bench(22, 60.6);
    // Chỗ bắn bi: vòng phấn, mấy viên bi, một viên lăn ra ngoài
    box(brick, 29.4, -0.09, 75.3, 3.4, 0.1, 4.4);
    for (const r of [0.75, 0.32]) add(c("#ffffff"), new THREE.TorusGeometry(r, 0.014, 5, 48), place(29.4, 0.012, 75.2, PI / 2).scale(new THREE.Vector3(1, 1, 0.3)));
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.1 + i * 0.09 : 0; ball(gloss(["#2f78c4", "#d8453f", "#48a35b", "#ffd45c", "#8d5bb0"][i % 5]), 29.4 + Math.cos(a) * r, 0.036, 75.2 + Math.sin(a) * r, 0.028); }
    thing("Bắn bi", [29.4, 0, 75.2], [1.7, 0.25, 1.7], "banbi");
    sign([["TÀU QUA GẦM TRỜI", 1.1], ["Rung nhà một phút, khỏi mua ghế mát xa", 0.7]], 33.6, 1.5, 72.6, 1.7, 0.56, WEST_, { bg: "#eab63a", fg: "#25272a", lit: false });
    for (const q of [-0.7, 0.7]) rod(M.sat, [33.64, 0, 72.6 + q], [33.64, 1.8, 72.6 + q], 0.03);
    wall(33.64, 0, 72.6, 0.14, 1.8, 1.6);
    // Bảng việc làm ngay ngã ba, ai vô cũng thấy
    box(dye("cloth", "#2f6b52"), 31.2, 0.85, 66.2, 1.9, 1.2, 0.07);
    for (const s of [-1, 1]) box(M.goToi, 31.2 + s * 0.97, 0, 66.2, 0.07, 2.2, 0.1);
    for (const y of [0.8, 2.05]) box(M.goToi, 31.2, y, 66.2, 2, 0.07, 0.1);
    box(M.tonDo, 31.2, 2.24, 66.3, 2.1, 0.03, 0.6, { rx: -0.2 }), wall(31.2, 0, 66.2, 2, 2.2, 0.2);
    sign([["VIỆC LÀM THÊM", 1.3], ["Lương cuối tháng, không cọc", 0.8]], 31.2, 1.83, 66.245, 1.7, 0.36, SOUTH, { bg: "#fff1c9", fg: "#8a1f22", lit: false });
    [["CÀ PHÊ", "#ffd98a"], ["GIAO HÀNG", "#f6b7a8"], ["TIỆM 11/7", "#bfe0c8"], ["DẠY KÈM", "#cfdcf4"]].forEach(([t, bg], i) => sign([[t, 1], ["Cần 1 bạn", 0.7]], 30.52 + i * 0.45, 1.25 + (i % 2) * 0.06, 66.245, 0.4, 0.5, SOUTH, { bg, fg: "#25272a", lit: false, tilt: (i % 3 - 1) * 0.05 }));
    thing("Xem bảng việc làm", [31.2, 0.4, 66.3], [2, 1.9, 0.5], "", "jobBoard");
    // Đống gạch, ống cống: chỗ Khang hay làm rớt đồ
    // Ống nào cũng có vỏ ngoài, lòng trong, hai mặt vành. Một đầu loe ra để nối ống
    for (let i = 0; i < 3; i++) {
      const z = 78.4 + (i < 2 ? i * 0.98 : 0.49), y = i < 2 ? 0.48 : 1.3, lie = (x) => place(x, y, z, 0, 0, PI / 2), skin = (r, long, x) => add(M.beTong, new THREE.CylinderGeometry(r, r, long, 40, 1, true), lie(x));
      skin(0.42, 1.75, 36.4), skin(0.48, 0.3, 37.42);
      add(dye("concrete", "#7d7a74"), new THREE.CylinderGeometry(0.33, 0.33, 2.05, 40, 1, true).scale(-1, 1, 1), lie(36.545));
      for (const [x, r, way] of [[35.525, 0.42, WEST_], [37.57, 0.48, EAST_], [37.27, 0.48, WEST_]]) add(M.beTong, new THREE.RingGeometry(0.33, r, 40), place(x, y, z, 0, way));
    }
    wall(36.5, 0, 78.89, 2.1, 1.75, 2.1);
    for (let i = 0; i < 14; i++) box(M.gachDo, 40.8 - (i % 3) * 0.24, Math.floor(i / 6) * 0.09, 77.2 + Math.floor((i % 6) / 3) * 0.14, 0.22, 0.08, 0.11);
    for (const [x, z] of [[21.3, 70.2], [32.4, 70.2], [32.6, 59.4], [22.8, 77.6]]) tube(M.beTong, x, 0, z, 0.1, 0.14, 0.4), tube(M.sat, x, 0, z, 0.035, 0.05, 3, { sides: 10 }), ball(M.den1, x, 3.12, z, 0.16), tube(M.sat, x, 3.24, z, 0.05, 0.19, 0.08, { sides: 16 }), wall(x, 0, z, 0.22, 3, 0.22), lampAt.push([x, 3.12, z, 1, 5]);
  }

  // Hai góc phía nam: bịt khe giữa mấy căn nhà, không thì nhìn lọt ra bãi đất trống sau lưng
  function corners() {
    // Cạnh chân cầu: nhà kho nhỏ, cửa sắt, đồng hồ điện, ống nước
    const at = z1 + 0.35;
    box(M.kem, 41.1, 0, at, 2.6, 7.2, 0.3), box(M.gachDo, 41.1, 0, at - 0.02, 2.62, 0.55, 0.34), box(white, 41.1, 7.2, at, 2.8, 0.14, 0.5), rod(M.sat, [40.05, 0, at - 0.2], [40.05, 7.1, at - 0.2], 0.05);
    box(M.sat, 40.95, 0.02, at - 0.17, 1.02, 2.12, 0.05), box(M.xanhNhua, 40.95, 0.05, at - 0.2, 0.9, 2.02, 0.05), ball(M.inox, 40.6, 1.05, at - 0.25, 0.035);
    box(H.pane(3), 40.95, 3.6, at - 0.16, 1, 1.1, 0.04), box(white, 40.95, 3.5, at - 0.2, 1.2, 0.08, 0.2);
    sign([["KHO ĐỒ CỦA CẦU", 1.1], ["Có gì đâu mà ngó", 0.8]], 40.95, 2.38, at - 0.2, 1.1, 0.3, NORTH, { bg: "#eab63a", fg: "#25272a", lit: false });
    // Cạnh tường trường: hàng rào gỗ, giàn lá
    const fx = (x0 + 15.62) / 2;
    for (let i = 0; i < 8; i++) box(i % 3 ? M.go : M.goSang, x0 + 0.22 + i * 0.2, 0, at - 0.1, 0.205, 2.25 + (i % 2) * 0.08, 0.05);
    for (const y of [0.5, 1.8]) box(M.goToi, fx, y, at - 0.05, 1.7, 0.09, 0.06);
    for (let i = 0; i < 5; i++) leaves(M.la, x0 + 0.2 + i * 0.34, 2.45 + (i % 2) * 0.2, at + 0.15, 0.32, 0.28, 0.3, 26, 0.24);
  }

  ground(), schoolGate(), laneOut(), depot(), house(), yard(), corners();
}
