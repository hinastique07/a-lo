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
    box(dye("smooth", "#86b069", 5), (x0 + x1 + 9) / 2, -0.12, (z0 + z1 + 9) / 2, x1 - x0 + 9, 0.125, z1 - z0 + 9);
    const lay = (m, a, b, d, e, y = 0.012) => box(m, (a + b) / 2, y - 0.1, (d + e) / 2, b - a, 0.1, e - d);
    lay(path, x0, 33.4, gate[0] - 0.1, gate[1] + 0.1), lay(brick, 33.4, x1, z0, 73.6), lay(brick, x0, lane[0], 57.5, 58.1, 0.014), lay(brick, 15.4, 23.4, 75.4, z1 + 0.6), lay(path, 18.2, 20.4, gate[1] + 0.1, 75.4);
    // Cỏ mọc thành bụi, chừa lối đi
    for (let i = 0; i < 430; i++) {
      const x = R(33, 14.6), z = R(80, 58.6);
      if ((z > 66.4 && z < 70) || (Math.abs(x - 24.3) < 1.1 && Math.abs(z - 76.5) < 0.9) || (x < 23.8 && z > 75) || (x > 17.8 && x < 20.8 && z > 69) || (x > 27.4 && x < 31.4 && z > 72) || Math.hypot((x - 17.5) / 2.8, (z - 62.3) / 2.1) < 1 || Math.hypot((x - 26.7) / 3.3, (z - 61.5) / 1.8) < 1) continue;
      for (let k = 0; k < 6; k++) kit.blade(dye("blade", k % 2 ? "#5c9a45" : "#86b556"), [x + Math.cos(k * 2.4) * 0.08, 0, z + Math.sin(k * 2.4) * 0.08], [Math.cos(k * 1.7) * 0.5, 1, Math.sin(k * 1.7) * 0.5], 0.13 + (i % 4) * 0.035, 0.018, 0.2);
      if (i % 4 === 0) for (let k = 0; k < 4; k++) { const a = k * 2.1 + i, fx = x + Math.cos(a) * 0.2, fz = z + Math.sin(a) * 0.2; rod(dye("matte", "#5c8a3f"), [fx, 0, fz], [fx, 0.13, fz], 0.005, 4), ball(c(["#fffdf4", "#f5c542", "#f2a7bd"][(i / 4) % 3]), fx, 0.14, fz, 0.026, 0.6); } // bông dại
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
    box(path, (a + b) / 2, -0.088, (51.4 + z0) / 2, b - a, 0.1, z0 - 51.38);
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
    const z = 65.4, card = c("#c99a63"), steel = M.sat;
    box(dye("metal", "#d9a13a"), 38.7, 3.32, z, 6, 0.08, 9.4, { rz: -0.07 });
    for (const q of [-4.4, 0, 4.4]) rod(steel, [35.95, 0, z + q], [35.95, 3.5, z + q], 0.055), wall(35.95, 0, z + q, 0.16, 3, 0.16), rod(steel, [35.95, 3.44, z + q], [41.4, 3.08, z + q], 0.04, 6);
    rod(steel, [35.95, 3.46, z - 4.5], [35.95, 3.46, z + 4.5], 0.045);
    sign([["KHO GIAO LẸ 417", 1.5], ["Lẹ nhưng không ẩu", 0.75]], 35.8, 4.05, z, 5.4, 0.86, WEST_, { bg: "#d8352b", fg: "#ffffff" });
    const F = H.frame(41.34, z, WEST_), blue = gloss("#2f5fa8"), org = gloss("#e07b2c"), red = gloss("#d8352b");
    // Vách tôn sau kệ, che cửa vòm cầu
    F.box(dye("metal", "#9fb0bb"), 0, 0, 0.02, 9.3, 3.02, 0.04);
    for (let u = -4.5; u <= 4.5; u += 0.3) F.box(dye("metal", "#8799a5"), u, 0, 0.05, 0.05, 3.02, 0.03);
    // Ba kệ sắt năm tầng, mỗi kệ một tuyến giao
    let k = 0;
    [["TUYẾN BỜ BẮC", "#2f8071"], ["TUYẾN HẺM 417", "#d8352b"], ["TUYẾN CHỢ, TRƯỜNG", "#2f5fa8"]].forEach(([name, color], i) => {
      const cu = (i - 1) * 2.98, wide = 2.8, from = cu - wide / 2 + 0.06, to = cu + wide / 2 - 0.06;
      for (const s of [-1, 1]) {
        const u = cu + (s * wide) / 2;
        for (const d of [0.12, 0.72]) F.box(blue, u, 0, d, 0.055, 2.72, 0.055), F.box(M.than, u, 0, d, 0.11, 0.015, 0.11);
        for (let j = 0; j < 5; j++) F.rod(blue, [u, 0.2 + j * 0.5, j % 2 ? 0.12 : 0.72], [u, 0.7 + j * 0.5, j % 2 ? 0.72 : 0.12], 0.011, 5);
      }
      for (let r = 0; r < 5; r++) {
        const y = 0.16 + r * 0.53;
        for (const d of [0.12, 0.72]) F.box(org, cu, y - 0.075, d, wide - 0.05, 0.06, 0.035);
        F.box(M.goSang, cu, y - 0.018, 0.42, wide - 0.06, 0.018, 0.6);
        for (let j = 0; j < 5; j++) F.box(M.trang, from + 0.25 + j * 0.54, y - 0.066, 0.74, 0.12, 0.042, 0.004);
        if (i === 1 && r === 3) Goods.parcels(F, from, cu - 0.72, y, 0.42, 0.42, 9), Goods.parcels(F, cu + 0.36, to, y, 0.42, 0.42, 4); // giữa kệ là chỗ nằm của Bưu Phẩm
        else k = Goods.parcels(F, from, to, y, 0.42, 0.42, k);
      }
      F.sign([[name, 1]], cu, 2.84, 0.74, 2.5, 0.24, { bg: color, fg: "#ffffff", lit: false, frame: false });
      F.wall(cu, 0, 0.42, wide, 2.7, 0.66);
    });
    cat(40.95, 1.75, z - 0.2, WEST_, "#d9822b", "#8a4a1c", "mèo Bưu Phẩm");
    F.sign([["BƯU PHẨM, QUẢN LÝ KHO", 1]], -0.18, 1.675, 0.765, 0.84, 0.1, { bg: "#fff1c9", fg: "#5a2a14", lit: false, frame: false });

    // Quầy gửi nhận: cân điện tử, máy tính, máy in nhãn, súng quét mã
    const at = 3.64, top = 1;
    F.box(M.than, 0, 0, at, 3.5, 0.09, 0.56), F.box(red, 0, 0.09, at, 3.6, 0.86, 0.62), F.box(M.trang, 0, 0.3, at, 3.61, 0.1, 0.632), F.box(M.goSang, 0, 0.95, at, 3.76, 0.05, 0.76), F.wall(0, 0, at, 3.7, 1, 0.74);
    F.sign([["GIAO LẸ 417", 1]], 0, 0.66, at + 0.325, 1.7, 0.28, { bg: "#d8352b", fg: "#ffffff", lit: false, frame: false });
    for (const [u, name] of [[-1, "GỬI HÀNG"], [1, "NHẬN HÀNG"]]) { F.sign([[name, 1]], u, 2.62, at + 0.1, 1.3, 0.3, { bg: "#ffd45c", fg: "#5a2a14", lit: false }), sign([[name, 1]], 41.34 - at + 0.04, 2.62, z + u, 1.3, 0.3, EAST_, { bg: "#ffd45c", fg: "#5a2a14", lit: false }); for (const s of [-0.5, 0.5]) F.rod(M.than, [u + s, 2.76, at + 0.08], [u + s, 3.4, at + 0.08], 0.008, 5); }
    F.box(blue, -1.25, top, at, 0.46, 0.06, 0.44), F.box(M.inox, -1.25, top + 0.06, at, 0.48, 0.02, 0.46), F.rod(M.than, [-1.56, top, at], [-1.56, top + 0.42, at], 0.014), F.box(M.than, -1.56, top + 0.4, at, 0.2, 0.13, 0.05), F.sign([["2,4 kg", 1]], -1.56, top + 0.465, at + 0.028, 0.17, 0.09, { bg: "#0d2b1c", fg: "#8ff0a8", lit: true, frame: false });
    Goods.put(F, Goods.carton(0.36, 0.25, 0.3, 3), -1.25, top + 0.08, at, 0.1);
    Goods.desk(F, 0.95, top, at - 0.08, { screen: "kien", way: -1, pad: "#d8352b" });
    F.box(M.than, 0.38, top, at - 0.1, 0.2, 0.16, 0.22), F.box(M.xam, 0.38, top + 0.16, at - 0.1, 0.16, 0.02, 0.18), F.add(Goods.PAPER, Goods.plane(Goods.ART.nhan, 0.13, 0.086), 0.38, top + 0.06, at + 0.05, -0.7), F.add(Goods.PAPER, Goods.plane(Goods.ART.nhan, 0.13, 0.086), 0.36, top + 0.004, at + 0.14, -PI / 2, 0, 0.2); // máy in nhãn
    F.box(M.than, -0.72, top, at - 0.05, 0.1, 0.03, 0.1), F.rod(M.than, [-0.72, top + 0.03, at - 0.05], [-0.72, top + 0.2, at - 0.02], 0.018, 8), F.box(gloss("#eab63a"), -0.72, top + 0.17, at + 0.01, 0.07, 0.06, 0.15, { rx: 0.25 }); // súng quét mã
    F.add(card, new THREE.TorusGeometry(0.055, 0.022, 8, 20), -0.42, top + 0.078, at, 0, PI / 2), F.box(red, -0.42, top, at, 0.06, 0.05, 0.2); // băng keo trên đế cắt
    Goods.put(F, Goods.pad(), -0.12, top, at + 0.06, 0.1), Goods.put(F, Goods.pens("#2f5fa8"), 0.1, top, at - 0.08);
    Goods.put(F, Goods.parcel(1).parts, 1.58, top, at + 0.08, 0.1);

    // Băng lăn dốc nhẹ từ quầy lên kệ: đẩy kiện lên, buông tay thì nó tuột về
    const roll = -2.72, high = (d) => 0.86 - d * 0.07;
    for (const s of [-0.29, 0.29]) F.rod(blue, [roll + s, high(1), 1], [roll + s, high(3.6), 3.6], 0.032, 8);
    for (let d = 1.06; d < 3.58; d += 0.115) F.add(M.inox, new THREE.CylinderGeometry(0.024, 0.024, 0.54, 10), roll, high(d) + 0.014, d, 0, 0, PI / 2);
    for (const d of [1.15, 2.3, 3.45]) { for (const s of [-0.29, 0.29]) F.rod(blue, [roll + s, 0, d], [roll + s, high(d), d], 0.024, 8); F.rod(blue, [roll - 0.29, 0.25, d], [roll + 0.29, 0.25, d], 0.016, 6); }
    F.box(org, roll, high(3.6) - 0.02, 3.62, 0.6, 0.12, 0.03), F.wall(roll, 0, 2.3, 0.64, 1, 2.7);
    for (const [d, n] of [[1.3, 4], [1.82, 3], [3.3, 2]]) Goods.put(F, Goods.carton(0.4, 0.26, 0.36, n), roll, high(d) + 0.055, d, PI);
    thing("Đẩy kiện hàng lên băng lăn", [41.34 - 3.3, high(3.3) + 0.045, z + roll], [0.44, 0.3, 0.46], "banglan");

    // Hai lồng xe chở hàng ở đầu bắc
    for (const [d, n] of [[4.86, 5], [3.98, 21]]) {
      const u = -4.05, w = 0.4, t = 0.34;
      F.box(blue, u, 0.14, d, 0.84, 0.05, 0.72);
      for (const a of [-1, 1]) for (const b of [-1, 1]) F.rod(M.inox, [u + a * w, 0.19, d + b * t], [u + a * w, 1.6, d + b * t], 0.016, 8), F.ball(M.than, u + a * 0.34, 0.07, d + b * 0.28, 0.065);
      for (const y of [0.55, 0.95, 1.35, 1.6]) for (const b of [-1, 1]) F.rod(M.inox, [u - w, y, d + b * t], [u + w, y, d + b * t], 0.009, 6), b < 0 || F.rod(M.inox, [u - w, y, d - t], [u - w, y, d + t], 0.009, 6);
      for (let i = 1; i < 7; i++) for (const b of [-1, 1]) F.rod(M.inox, [u - w + i * 0.114, 0.19, d + b * t], [u - w + i * 0.114, 1.6, d + b * t], 0.005, 5);
      for (let r = 0; r < 4; r++) for (const s of [-0.19, 0.19]) Goods.put(F, Goods.carton(0.35 - ((r + n) % 2) * 0.03, 0.3, 0.5, n + r * 2 + (s > 0)), u + s, 0.19 + r * 0.303, d, ((r + n) % 3 - 1) * 0.03);
      F.wall(u, 0, d, 0.86, 1.6, 0.74);
    }
    // Hai pallet hàng chờ giao, xe đẩy tay
    for (const [d, n, tall] of [[4.35, 2, 3], [2.95, 11, 2]]) {
      const u = 3.72;
      for (const s of [-0.45, 0, 0.45]) F.box(M.goSang, u + s, 0, d, 0.1, 0.1, 1.04); for (let i = 0; i < 6; i++) F.box(M.goSang, u, 0.1, d - 0.45 + i * 0.18, 1.08, 0.025, 0.13);
      for (let r = 0; r < tall; r++) for (const a of [-1, 1]) for (const b of [-1, 1]) Goods.put(F, Goods.carton(0.5, 0.36, 0.48, n + r + (a > 0) + (b > 0) * 2), u + a * 0.255, 0.125 + r * 0.364, d + b * 0.245, ((r + a + b + 9) % 3 - 1) * 0.02);
      tall < 3 && Goods.put(F, Goods.parcel(1).parts, u - 0.2, 0.853, d, 0.3);
      F.wall(u, 0, d, 1.1, 0.13 + tall * 0.364, 1.06);
      for (const [a, w, t] of [[0.62, 1.34, 0.05], [-0.62, 1.34, 0.05]]) F.box(c("#eab63a"), u, 0.012, d + a, w, 0.006, t); for (const a of [-0.65, 0.65]) F.box(c("#eab63a"), u + a, 0.012, d, 0.05, 0.006, 1.2);
    }
    const hx = 3.2, hd = 5.5;
    for (const s of [-0.19, 0.19]) F.rod(red, [hx + s, 0.1, hd], [hx + s, 1.25, hd - 0.28], 0.018, 8), F.add(M.than, new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), hx + s * 1.25, 0.11, hd - 0.1, 0, 0, PI / 2);
    for (const y of [0.35, 0.75, 1.25]) { const d = hd - ((y - 0.1) / 1.15) * 0.28; F.rod(red, [hx - 0.19, y, d], [hx + 0.19, y, d], 0.014, 8); }
    F.box(M.sat, hx, 0.03, hd + 0.16, 0.44, 0.015, 0.34), Goods.put(F, Goods.carton(0.42, 0.34, 0.32, 1), hx, 0.046, hd + 0.17), Goods.put(F, Goods.carton(0.38, 0.28, 0.3, 6), hx, 0.39, hd + 0.16, 0.05), F.wall(hx, 0, hd + 0.05, 0.5, 1.2, 0.5);
    motorbike(34.6, 62.4, "#d8352b", EAST_), motorbike(34.6, 63.7, "#d8352b", EAST_);
    for (const q of [62.4, 63.7]) box(gloss("#d8352b"), 33.95, 0.86, q, 0.5, 0.5, 0.52), box(M.trang, 33.95, 1.05, q, 0.51, 0.12, 0.53), sign([["GIAO LẸ 417", 1]], 33.69, 1.11, q, 0.44, 0.1, WEST_, { bg: "#f6f4ec", fg: "#c2242c", lit: false, frame: false });
    sign([["HÔM NAY", 1.2], ["Gói đã giao: nhiều", 0.9], ["Gói bị mèo nằm: 1", 0.9]], 35.78, 1.7, z + 4.4, 0.95, 0.7, WEST_, { bg: "#1f4a2a", fg: "#ffffff", lit: false });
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
    thing("Bắn bi", [29.4, 0, 75.2], [1.7, 0.25, 1.7], "banbi");
    sign([["TÀU QUA GẦM TRỜI", 1.1], ["Rung nhà một phút, khỏi mua ghế mát xa", 0.7]], 33.6, 1.5, 72.6, 1.7, 0.56, WEST_, { bg: "#eab63a", fg: "#25272a", lit: false });
    for (const q of [-0.7, 0.7]) rod(M.sat, [33.64, 0, 72.6 + q], [33.64, 1.8, 72.6 + q], 0.03);
    sign([["NHÌN LÊN", 1.2], ["tàu tới là biết liền", 0.7]], 33.69, 1.5, 72.6, 1.7, 0.56, EAST_, { bg: "#2f6b52", fg: "#ffffff", lit: false }), wall(33.64, 0, 72.6, 0.14, 1.8, 1.6);
    // Bảng việc làm ngay ngã ba, ai vô cũng thấy
    box(dye("cloth", "#2f6b52"), 31.2, 0.85, 66.2, 1.9, 1.2, 0.07);
    for (const s of [-1, 1]) box(M.goToi, 31.2 + s * 0.97, 0, 66.2, 0.07, 2.2, 0.1);
    for (const y of [0.8, 2.05]) box(M.goToi, 31.2, y, 66.2, 2, 0.07, 0.1);
    box(M.tonDo, 31.2, 2.24, 66.3, 2.1, 0.03, 0.6, { rx: -0.2 }), wall(31.2, 0, 66.2, 2, 2.2, 0.2);
    sign([["VIỆC LÀM THÊM", 1.3], ["Lương cuối tháng, không cọc", 0.8]], 31.2, 1.83, 66.245, 1.7, 0.36, SOUTH, { bg: "#fff1c9", fg: "#8a1f22", lit: false });
    [["CÀ PHÊ", "#ffd98a"], ["GIAO HÀNG", "#f6b7a8"], ["TIỆM 11/7", "#bfe0c8"], ["DẠY KÈM", "#cfdcf4"]].forEach(([t, bg], i) => sign([[t, 1], ["Cần 1 bạn", 0.7]], 30.52 + i * 0.45, 1.25 + (i % 2) * 0.06, 66.245, 0.4, 0.5, SOUTH, { bg, fg: "#25272a", lit: false, tilt: (i % 3 - 1) * 0.05 }));
    H.boardBack(H.frame(31.2, 66.165, NORTH), 1.84, 0.88, 1.14, [["HẾT CHỖ DÁN", 1.3], ["việc làm ở mặt kia", 0.8]]);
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
    // Bức nối nhà kho với tường vàng: đứng góc nào cũng không nhìn lọt ra sau
    box(M.kem, 39.3, 0, at + 0.06, 1.7, 7.2, 0.22), box(M.gachDo, 39.3, 0, at + 0.04, 1.7, 0.55, 0.26), box(white, 39.3, 7.2, at + 0.04, 1.7, 0.14, 0.42);
    box(M.kem, 14.3, 0, 57.85, 0.3, 2.5, 0.6); // kẽ giữa hông nhà 417/2 với tường vàng
    // Cạnh tường trường: hàng rào gỗ, giàn lá
    const fx = (x0 + 15.62) / 2;
    for (let i = 0; i < 8; i++) box(i % 3 ? M.go : M.goSang, x0 + 0.22 + i * 0.2, 0, at - 0.1, 0.205, 2.25 + (i % 2) * 0.08, 0.05);
    for (const y of [0.5, 1.8]) box(M.goToi, fx, y, at - 0.05, 1.7, 0.09, 0.06);
    for (let i = 0; i < 5; i++) leaves(M.la, x0 + 0.2 + i * 0.34, 2.45 + (i % 2) * 0.2, at + 0.15, 0.32, 0.28, 0.3, 26, 0.24);
  }

  // ---------- Sân chơi: voi tuột, xích đu, tường vẽ phấn ----------

  const swings = [], ears = Object.assign([], { wild: 0 });
  function playground() {
    const sand = c("#e6d2a4"), edge = dye("clay", "#c4694a", 0.9), grey = dye("smooth", "#a9cfe4"), dark = dye("smooth", "#93bdd6"), cream = c("#f4ead2");
    const pit = (x, z, a, b) => { // hố cát tròn, viền gạch
      add(sand, new THREE.CircleGeometry(1, 48).scale(a, b, 1), place(x, 0.016, z, -PI / 2));
      for (let i = 0, n = Math.round((a + b) * 11); i < n; i++) { const q = (i / n) * PI * 2; box(i % 2 ? edge : cream, x + Math.cos(q) * a, 0, z + Math.sin(q) * b, 0.2, 0.09, 0.12, { ry: -Math.atan2(Math.cos(q) * b, -Math.sin(q) * a) }); }
    };
    pit(17.5, 62.3, 2.5, 1.75), pit(26.7, 61.5, 3, 1.5);

    // Voi tuột: leo thang sau lưng, tuột xuống theo cái vòi
    const ex = 27.2, ez = 61.5, orb = (m, x, y, z, a, b, d, rz = 0, ry = 0) => add(m, new THREE.SphereGeometry(1, 34, 24).scale(a, b, d), place(ex + x, y, ez + z, 0, ry, rz));
    orb(grey, 0.1, 1.12, 0, 0.98, 0.56, 0.62), orb(grey, -0.92, 1.3, 0, 0.5, 0.52, 0.5);
    for (const x of [-0.5, 0.7]) for (const s of [-1, 1]) { tube(grey, ex + x, 0, ez + s * 0.36, 0.19, 0.22, 1, { sides: 22 }); for (let i = -1; i < 2; i++) orb(cream, x - 0.19, 0.07, s * 0.36 + i * 0.1, 0.035, 0.05, 0.045); }
    for (const s of [-1, 1]) {
      { // tai gắn bản lề ở mép trước, có người tuột là vẫy
        const g = new THREE.Group(), m = Scenery.makeBatch(g), ear = (mat, x, y, z, a, b, d) => m.add(mat, new THREE.SphereGeometry(1, 34, 24).scale(a, b, d), place(x, y, z, 0, s * 0.45, 0));
        g.position.set(ex - 1, 1.36, ez + s * 0.43), ear(dark, 0.28, 0, s * 0.13, 0.34, 0.42, 0.07), ear(c("#eab8b0"), 0.26, -0.01, s * 0.17, 0.23, 0.3, 0.055), m.flush(), scene.add(g), ears.push({ g, s });
      }
      orb(M.trang, -1.3, 1.46, s * 0.27, 0.07, 0.1, 0.07), orb(M.than, -1.355, 1.45, s * 0.285, 0.032, 0.05, 0.035), orb(M.trang, -1.38, 1.475, s * 0.28, 0.012, 0.014, 0.012);
      orb(c("#e58f8a"), -1.27, 1.24, s * 0.36, 0.05, 0.05, 0.05);
    }
    add(dark, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1.02, 1.2, 0], [1.16, 1.02, 0.02], [1.14, 0.8, 0.06]].map(([x, y, z]) => new THREE.Vector3(ex + x, y, ez + z))), 12, 0.022, 8), new THREE.Matrix4()), ball(M.than, ex + 1.14, 0.78, ez + 0.06, 0.045);
    // Máng tuột: lòng bóng, hai gờ hai bên
    const path3 = new THREE.CatmullRomCurve3([[0.35, 1.72], [-0.5, 1.7], [-1.15, 1.42], [-1.85, 0.78], [-2.4, 0.36], [-2.95, 0.22]].map(([x, y]) => new THREE.Vector3(ex + x, y, ez)));
    const slab = (m, half, y0, y1, off) => { const s = new THREE.Shape([[-half, y0], [half, y0], [half, y1], [-half, y1]].map(([a, b]) => new THREE.Vector2(a + off, b))); add(m, new THREE.ExtrudeGeometry(s, { steps: 40, bevelEnabled: false, extrudePath: path3 }), new THREE.Matrix4()); };
    slab(gloss("#eab63a"), 0.27, -0.05, 0.02, 0), slab(grey, 0.05, -0.1, 0.17, 0.31), slab(grey, 0.05, -0.1, 0.17, -0.31);
    for (const [x, h] of [[-2, 0.55], [-2.75, 0.16]]) box(grey, ex + x, 0, ez, 0.16, h, 0.5);
    // Yên đỏ viền vàng trên lưng, bậc thang và tay vịn phía sau
    add(c("#c2353c"), new THREE.SphereGeometry(1, 30, 10, 0, PI * 2, 0, PI / 2.6).scale(1.005, 0.58, 0.645), place(ex + 0.1, 1.12, ez)), box(c("#c2353c"), ex + 0.5, 1.58, ez, 0.56, 0.1, 0.62);
    for (let i = 0; i < 6; i++) box(i % 2 ? M.beTong : cream, ex + 1.98 - i * 0.22, 0, ez, 0.23, 0.26 + i * 0.26, 0.62);
    for (const s of [-1, 1]) { rod(gloss("#d8453f"), [ex + 1.98, 0.9, ez + s * 0.34], [ex + 0.6, 2.24, ez + s * 0.34], 0.022, 10); for (const k of [0, 0.5, 1]) rod(gloss("#d8453f"), [ex + 1.98 - k * 1.38, 0.2 + k * 1.3, ez + s * 0.34], [ex + 1.98 - k * 1.38, 0.9 + k * 1.34, ez + s * 0.34], 0.02, 8); ball(gloss("#d8453f"), ex + 0.6, 2.24, ez + s * 0.34, 0.03), ball(gloss("#d8453f"), ex + 1.98, 0.9, ez + s * 0.34, 0.03); }
    wall(ex - 0.35, 0, ez, 5.2, 1.6, 0.8);
    thing("Tuột vòi con voi", [ex - 0.5, 0.2, ez], [4.6, 1.7, 1], "voituot");

    // Xích đu: khung sắt hai màu, một ghế gỗ, một vỏ xe
    const sx = 17.5, sz = 62.3, bar = 2.35, red = gloss("#d8453f"), blue = gloss("#2f78c4");
    rod(blue, [sx - 1.85, bar, sz], [sx + 1.85, bar, sz], 0.045, 14);
    for (const s of [-1, 1]) {
      for (const q of [-1, 1]) rod(red, [sx + s * 1.95, 0, sz + q * 0.85], [sx + s * 1.8, bar + 0.02, sz], 0.042, 12), tube(M.beTong, sx + s * 1.95, 0, sz + q * 0.85, 0.11, 0.13, 0.06), wall(sx + s * 1.95, 0, sz + q * 0.85, 0.14, 2, 0.14);
      rod(red, [sx + s * 1.89, 0.9, sz - 0.53], [sx + s * 1.89, 0.9, sz + 0.53], 0.026, 10), ball(red, sx + s * 1.85, bar, sz, 0.065);
    }
    const hang = (x, build) => { const g = new THREE.Group(), m = Scenery.makeBatch(g); g.position.set(x, bar, sz), build(m), m.flush(), scene.add(g), swings.push({ g, push: 0.05, at: x }); };
    hang(sx - 0.85, (m) => { for (const s of [-1, 1]) m.rod(M.inox, [s * 0.24, 0, 0], [s * 0.24, -1.85, 0], 0.011, 6), m.add(M.inox, new THREE.TorusGeometry(0.05, 0.012, 6, 16), place(s * 0.24, 0, 0, 0, PI / 2)); m.box(M.goSang, 0, -1.9, 0, 0.62, 0.05, 0.24); for (const s of [-1, 1]) m.box(M.goToi, s * 0.24, -1.915, 0, 0.05, 0.015, 0.2); });
    hang(sx + 0.85, (m) => { for (const s of [-1, 1]) m.rod(M.inox, [0, 0, 0], [s * 0.3, -1.3, 0], 0.011, 6); m.add(M.than, new THREE.TorusGeometry(0.34, 0.1, 14, 36), place(0, -1.5, 0)); for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; m.box(M.than, Math.cos(a) * 0.44, -1.5 + Math.sin(a) * 0.44 - 0.01, 0, 0.03, 0.02, 0.16, { rz: a }); } m.add(gloss("#ffd45c"), new THREE.TorusGeometry(0.34, 0.012, 6, 36), place(0, -1.5, 0.1)); });
    thing("Đu xích đu", [sx, 0.3, sz], [2.8, 1.7, 0.7], "xichdu");
    sign([["SÂN CHƠI GẦM CẦU", 1.15], ["Trên 12 tuổi nhớ xin lượt", 0.75]], 24.2, 1.35, 65.9, 1.7, 0.5, SOUTH, { bg: "#ffd45c", fg: "#5a2a14", lit: false });
    for (const s of [-1, 1]) rod(M.goToi, [24.2 + s * 0.7, 0, 65.86], [24.2 + s * 0.7, 1.64, 65.86], 0.035, 8);
    sign([["CHƠI XONG RỬA TAY", 1.15], ["vòi nước ngay cổng trường", 0.75]], 24.2, 1.35, 65.81, 1.7, 0.5, NORTH, { bg: "#2f78c4", fg: "#ffffff", lit: false }), wall(24.2, 0, 65.86, 1.6, 1.6, 0.14);
    // Vỏ xe cũ sơn màu làm bồn hoa
    [[20.2, 59.1, "#d8453f"], [30.6, 59.2, "#4f9fd0"], [31.5, 59, "#ffd45c"], [14.9, 65.6, "#48a35b"], [33.9, 74.6, "#d8453f"], [34.3, 75.7, "#4f9fd0"]].forEach(([x, z, color], i) => {
      add(gloss(color), new THREE.TorusGeometry(0.34, 0.13, 14, 34), place(x, 0.13, z, PI / 2)), i % 2 && add(gloss(color), new THREE.TorusGeometry(0.34, 0.13, 14, 34), place(x + 0.03, 0.37, z, PI / 2));
      const top = i % 2 ? 0.44 : 0.2;
      add(c("#6f4a30"), new THREE.CircleGeometry(0.33, 24), place(x, top - 0.05, z, -PI / 2)), leaves(M.la, x, top + 0.12, z, 0.26, 0.14, 0.26, 34, 0.2);
      for (let k = 0; k < 9; k++) { const a = k * 2.4, r = 0.05 + (k % 4) * 0.06; ball(c(["#f6f2e6", "#e8566f", "#f5c542"][(k + i) % 3]), x + Math.cos(a) * r, top + 0.24 + (k % 3) * 0.04, z + Math.sin(a) * r, 0.045, 0.7); }
      wall(x, 0, z, 0.85, 0.5, 0.85);
    });
  }

  // Lưng dãy nhà phố: chân tường ốp gạch, cửa sau, mái che cửa sổ, hộp điện, tường cho con nít vẽ phấn
  function backWalls() {
    const F = H.frame(24.5, 57.6, SOUTH), u = (x) => x - 24.5, doors = [[17.4, "#2f6b52"], [23.3, "#8a4a2c"], [28.5, "#2f5fa8"], [33.3, "#a8343a"]], windows = [18.95, 21.9, 24.7, 27.3, 29.8, 32];
    const cuts = [14.3, ...doors.flatMap(([x]) => [x - 0.56, x + 0.56]), 35.2];
    for (let i = 0; i < cuts.length; i += 2) { const a = cuts[i], b = cuts[i + 1]; F.box([M.gachDo, M.gachOp, M.beTong][(i / 2) % 3], u((a + b) / 2), 0, 0.05, b - a, 0.56, 0.1), F.box(white, u((a + b) / 2), 0.56, 0.06, b - a, 0.05, 0.14); }
    doors.forEach(([x, color], i) => {
      const at = u(x), paintOn = gloss(color);
      F.box(white, at, 0, 0.05, 1.08, 2.16, 0.12), F.box(M.than, at, 0.03, 0.1, 0.9, 2.04, 0.04), F.box(paintOn, at, 0.04, 0.125, 0.86, 2, 0.04);
      for (const [y, h] of [[0.16, 0.72], [1.02, 0.86]]) for (const s of [-1, 1]) F.box(paintOn, at + s * 0.2, y, 0.15, 0.3, h, 0.02), F.box(M.than, at + s * 0.2, y - 0.008, 0.143, 0.316, h + 0.016, 0.01);
      F.ball(M.dong, at + 0.35, 0.98, 0.18, 0.032), F.box(M.beTong, at, 0, 0.34, 1.3, 0.1, 0.5), F.box(dye("cloth", ["#7a5a3c", "#4a6a5a"][i % 2]), at, 0.1, 0.36, 0.66, 0.015, 0.36);
      if (i) F.box([tin, M.tonXanh][i % 2], at, 2.3, 0.42, 1.1, 0.03, 0.84, { rx: 0.2 }), [-1, 1].forEach((s) => F.rod(M.sat, [at + s * 0.46, 2.08, 0.06], [at + s * 0.46, 2.24, 0.72], 0.014, 6)); // cửa đầu có cục nóng che rồi
      F.sign([[["417/2 CỬA SAU", "GIAO HÀNG GÕ NHẸ", "ĐANG NGỦ TRƯA", "COI CHỪNG MÈO"][i], 1]], at, 1.74, 0.175, 0.5, 0.17, { bg: "#fff6dc", fg: "#25272a", lit: false, frame: false });
      for (const s of [-1, 1]) F.box(c(["#d8453f", "#4f9fd0", "#eab63a", "#48a35b"][i]), at + 0.42 + s * 0.065, 0.1, 0.44, 0.09, 0.03, 0.22, { ry: s * 0.08 });
    });
    windows.forEach((x, i) => {
      const at = u(x), stripe = ["#c2353c", "#2f8071", "#eab63a"][i % 3];
      if (i % 2) for (let k = 0; k < 7; k++) F.box(dye("cloth", k % 2 ? "#f6f1e2" : stripe), at - 0.54 + k * 0.18, 2.38, 0.3, 0.18, 0.02, 0.58, { rx: 0.5 }), F.box(dye("cloth", k % 2 ? "#f6f1e2" : stripe), at - 0.54 + k * 0.18, 2.14, 0.555, 0.18, 0.13, 0.012);
      else { F.box(M.goToi, at, 1.1, 0.2, 1.1, 0.16, 0.22); leaves(M.la, ...F.P(at, 1.33, 0.2), 0.52, 0.1, 0.1, 60, 0.16); for (let k = 0; k < 13; k++) F.ball(c(["#e8566f", "#f5c542", "#ffffff"][(k + i) % 3]), at - 0.48 + k * 0.08, 1.34 + (k % 3) * 0.045, 0.24 + (k % 2) * 0.05, 0.036); }
    });
    // Hộp điện và ống đi dây, ăng ten chảo
    for (const x of [15.4, 31.1]) { F.box(M.trang, u(x), 1.3, 0.09, 0.42, 0.56, 0.16), F.box(M.kinh, u(x), 1.56, 0.175, 0.26, 0.2, 0.01), F.disc(M.than, u(x), 1.44, 0.175, 0.05, 0.01), F.rod(M.beTong, [u(x), 1.86, 0.06], [u(x), 3.1, 0.06], 0.02, 8), F.rod(M.beTong, [u(x) + 0.1, 0.6, 0.06], [u(x) + 0.1, 1.3, 0.06], 0.02, 8); }
    for (const x of [20.5, 26]) { const dish = new THREE.SphereGeometry(0.34, 26, 12, 0, PI * 2, 0, PI / 3); F.add(M.trang, dish, u(x), 2.74, 0.3, PI / 2 - 0.5), F.add(M.trang, dish.clone().scale(-1, 1, 1), u(x), 2.738, 0.302, PI / 2 - 0.5), F.rod(M.sat, [u(x), 2.84, 0], [u(x), 2.84, 0.34], 0.02, 8), F.rod(M.sat, [u(x), 2.78, 0.5], [u(x), 3.1, 0.72], 0.01, 6), F.ball(M.than, u(x), 3.1, 0.72, 0.035); }
    // Mảng tường sơn đen cho con nít vẽ
    F.sign([], u(25.92), 0.6, 0.15, 3.7, 1.02, { bg: "#2b4a40", lit: false, art: (k, w, h) => {
      k.lineCap = k.lineJoin = "round", k.lineWidth = h * 0.022;
      const line = (color, ...pts) => { k.strokeStyle = color, k.beginPath(), pts.forEach(([x, y], i) => (i ? k.lineTo(x * w, y * h) : k.moveTo(x * w, y * h))), k.stroke(); };
      const ringAt = (color, x, y, r, a = 0, b = 7) => { k.strokeStyle = color, k.beginPath(), k.arc(x * w, y * h, r * h, a, b), k.stroke(); };
      ringAt("#ffe08a", 0.07, 0.24, 0.1); for (let i = 0; i < 9; i++) { const a = i * 0.7; line("#ffe08a", [0.07 + Math.cos(a) * 0.036, 0.24 + Math.sin(a) * 0.14], [0.07 + Math.cos(a) * 0.05, 0.24 + Math.sin(a) * 0.19]); }
      line("#f3f1ea", [0.14, 0.86], [0.14, 0.5], [0.19, 0.28], [0.24, 0.5], [0.24, 0.86], [0.14, 0.86]), line("#f3f1ea", [0.14, 0.5], [0.24, 0.5]), line("#ff9a8a", [0.175, 0.86], [0.175, 0.66], [0.205, 0.66], [0.205, 0.86]);
      for (const [x, color, s] of [[0.3, "#9fd0f5", 1], [0.345, "#ffb3c6", 0.85], [0.385, "#b9e6a8", 0.6]]) ringAt(color, x, 0.82 - s * 0.42, s * 0.085), line(color, [x, 0.82 - s * 0.33], [x, 0.82 - s * 0.12]), line(color, [x - 0.018, 0.86], [x, 0.82 - s * 0.12], [x + 0.018, 0.86]), line(color, [x - 0.02, 0.82 - s * 0.2], [x + 0.02, 0.82 - s * 0.26]);
      for (let i = 0; i < 4; i++) ringAt(["#ff9a8a", "#ffe08a", "#b9e6a8", "#9fd0f5"][i], 0.53, 0.84, 0.56 - i * 0.07, Math.PI, 0);
      ringAt("#f3f1ea", 0.74, 0.52, 0.17, 0.35, 5.95), line("#f3f1ea", [0.785, 0.46], [0.83, 0.38], [0.83, 0.66], [0.785, 0.58]), ringAt("#f3f1ea", 0.715, 0.47, 0.02);
      for (let i = 0; i < 3; i++) ringAt("#9fd0f5", 0.67 - i * 0.008, 0.36 - i * 0.1, 0.02 + i * 0.008);
      Print.write(k, "Na + Abi", w * 0.91, h * 0.3, w * 0.15, h * 0.2, { color: "#ffb3c6" }), Print.write(k, "cấm xóa", w * 0.91, h * 0.58, w * 0.13, h * 0.14, { color: "#f3f1ea" }), line("#ffb3c6", [0.87, 0.76], [0.95, 0.74]);
    } });
    F.box(M.goSang, u(25.92), 0.04, 0.19, 3.7, 0.03, 0.14);
    for (let i = 0; i < 7; i++) F.rod(c(["#ffffff", "#ffb3c6", "#9fd0f5", "#ffe08a"][i % 4]), [u(24.5) + i * 0.4, 0.082, 0.2], [u(24.57) + i * 0.4, 0.082, 0.21], 0.011, 8);
    thing("Vẽ phấn lên tường", [25.92, 0.1, 57.75], [3.7, 1.1, 0.3], "vephan");
    for (const [x, s, kind] of [[16.2, 1, "dai"], [18.5, 0.85, "hoa"], [19.3, 0.8, "la"], [22.2, 0.95, "hoa"], [29.6, 0.9, "la"], [30.1, 0.75, "hoa"], [34.6, 1, "dai"]]) plant(x, 58.05, s, kind);
  }

  schoolGate(), laneOut(), kit.flush(false); // hai cái cổng thấy được từ phố và từ trường, để riêng
  const from = scene.children.length;
  ground(), depot(), house(), yard(), corners(), playground(), backWalls();
  const more = buildDoDac({ kit, sign, H, bench, stool, plant, motorbike, thing });
  more.kho(), more.gam(), kit.flush(false);
  return {
    yard: scene.children.slice(from),
    swings, ears,
    update(dt, t) {
      for (const s of swings) if (!s.held) (s.push = Math.max(0.05, s.push * (1 - dt * 0.28))), (s.g.rotation.x = Math.sin(t * 2.1 + s.at) * s.push);
      ears.wild = Math.max(0, ears.wild - dt);
      for (const { g, s } of ears) g.rotation.y = -s * (Math.max(0, Math.sin(t * 0.9)) * 0.08 + Math.min(1, ears.wild) * (0.3 + Math.sin(t * 15) * 0.3));
    },
  };
}
