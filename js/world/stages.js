// Cảnh dựng riêng cho các sự kiện lớn (xem js/content/stages.js):
// ma: các bảng mã trong hẻm, ve: máy bán vé Tết, nha: sân nhà ở quê.
// Tới lúc cần mới dựng, xong thì ẩn đi, nên bình thường game không phải vẽ thêm gì.

const QUE = 400; // nhà ở quê nằm tít ngoài xa trên trục z, không ai đi bộ tới được
const O_LUA = QUE + 60; // căn phòng của kẻ lừa, chỉ thấy trong cảnh phim

function buildStages(scene, { kit, sign, qrArt }) {
  const { M, dye, makeBatch } = Scenery;
  const PI = Math.PI;
  const c = (color) => dye("matte", color), g = (color) => dye("gloss", color);

  function set(build, z = 0) {
    const group = new THREE.Group(), m = makeBatch(group), walls = [];
    group.position.z = z;
    scene.add(group);
    const put = (lines, x, y, z2, w, h, facing, more = {}) => sign(lines, x, y, z2, w, h, facing, { frame: false, lit: false, parent: group, ...more });
    const more = build(m, put, group, walls);
    m.flush();
    kit.solids.push(...walls);
    return { group, walls, ...more };
  }

  // ---------- Bảng mã trả tiền đặt dọc hẻm ----------

  // Bảng thật nằm dưới. Tờ giả dán đè lên trên, hơi lệch một chút, ai để ý mới thấy
  const MARK = { "": "#ffc22e", yen: "#f4f1e6", go: "#58d68a" };
  const ma = () => set((m, put, group) => {
    const marks = [], fakes = [];
    CODES.forEach(({ shop, at: [x, z, side], real }, i) => {
      const s = side === "E" ? 1 : -1, facing = (s * PI) / 2;
      m.tube(M.than, x, 0, z, 0.15, 0.19, 0.05, { sides: 22 }), m.tube(M.inox, x, 0.05, z, 0.017, 0.017, 1.1);
      m.box(M.goSang, x, 1.0, z, 0.03, 0.66, 0.5), m.box(M.trangVoi, x + s * 0.017, 1.03, z, 0.006, 0.6, 0.44);
      put([["", 3.1], [shop, 0.72]], x + s * 0.022, 1.33, z, 0.42, 0.58, facing, { bg: "#fdfdf8", fg: "#1f4f45", art: qrArt(0.5, 0.42, 0.6) });
      if (!real) fakes[i] = put([["", 3.1], ["quét ở đây", 0.6]], x + s * 0.03, 1.36, z + 0.006, 0.3, 0.38, facing, { bg: "#fbfbf4", fg: "#5b5f62", tilt: (i % 2 ? 1 : -1) * (0.03 + i * 0.006), art: qrArt(0.5, 0.42, 0.68) });
      const mark = (marks[i] = new THREE.Mesh(new THREE.OctahedronGeometry(0.085), new THREE.MeshBasicMaterial({ color: MARK[""] })));
      mark.position.set(x, 1.92, z), (mark.scale.y = 1.5), group.add(mark);
    });
    return {
      // seen: { số thứ tự: "yen" hoặc "go" }
      show(seen) {
        marks.forEach((mark, i) => (mark.material.color.set(MARK[seen[i] ?? ""]), mark.scale.set(...(seen[i] ? [0.6, 0.8, 0.6] : [1, 1.5, 1]))));
        fakes.forEach((sheet, i) => (sheet.visible = seen[i] !== "go"));
      },
    };
  });

  // ---------- Máy bán vé Tết ở đầu hẻm ----------

  const ve = () => set((m, put, group, walls) => {
    const [x, z] = MAYVE;
    m.box(g("#c2353c"), x, 0.06, z, 0.95, 1.9, 0.6), m.box(M.than, x, 0, z, 0.88, 0.06, 0.52), m.box(g("#eab63a"), x, 1.96, z, 1.02, 0.09, 0.66);
    m.box(M.than, x - 0.13, 0.98, z + 0.302, 0.5, 0.42, 0.02), m.box(M.than, x - 0.13, 0.52, z + 0.302, 0.42, 0.09, 0.03), m.box(M.inox, x + 0.31, 0.92, z + 0.302, 0.18, 0.5, 0.02);
    for (let i = 0; i < 9; i++) m.box(M.trang, x + 0.262 + (i % 3) * 0.048, 1.24 + Math.floor(i / 3) * 0.05, z + 0.316, 0.034, 0.034, 0.012);
    m.box(M.xanhLa, x + 0.31, 1.02, z + 0.316, 0.1, 0.07, 0.016), m.box(M.trang, x - 0.13, 0.545, z + 0.33, 0.24, 0.006, 0.1);
    put([["VÉ TẾT VỀ QUÊ", 1.15], ["bến xe đặt máy, có hóa đơn", 0.62, "#fff3cf"]], x, 1.72, z + 0.306, 0.88, 0.36, 0, { bg: "#a8242c", fg: "#ffe08a" });
    put([["VỀ QUÊ", 1.1], ["250.000đ", 1.35, "#ffd24a"], ["mỗi người một ghế", 0.65], ["Abi đi chung không tính", 0.55]], x - 0.13, 1.19, z + 0.316, 0.46, 0.38, 0, { bg: "#17324a", fg: "#ffffff" });
    put([["Máy không nói nhỏ,", 0.9], ["không hối ai", 0.9]], x, 0.28, z + 0.304, 0.6, 0.24, 0, { bg: "#fff6df", fg: "#8a1f24" });
    for (const s of [-1, 1]) m.ball(dye("lamp", "#ff7a52"), x + s * 0.62, 1.82, z + 0.18, 0.13, 0.85), m.rod(M.vangTuoi, [x + s * 0.62, 1.7, z + 0.18], [x + s * 0.62, 1.52, z + 0.18], 0.02), m.rod(M.than, [x + s * 0.48, 2.02, z + 0.1], [x + s * 0.62, 1.94, z + 0.18], 0.012);
    const wall = new THREE.Box3(new THREE.Vector3(x - 0.5, 0, z - 0.32), new THREE.Vector3(x + 0.5, 2, z + 0.32));
    wall.up = 2;
    walls.push(wall);
  });

  // ---------- Sân nhà ở quê, đêm giao thừa ----------

  const nha = () => set((m, put, group) => {
    const brick = dye("paving", "#c98a63", 0.7), red = g("#b8242c");
    // Đất, sân gạch, bậc thềm
    m.tube(c("#4d7340"), 0, -0.5, -20, 120, 120, 0.4, { sides: 40 }), m.box(brick, 0, -0.12, -0.6, 13, 0.12, 9.4);
    m.box(M.beTong, 0, 0, -4.55, 8.4, 0.16, 1.7), m.box(M.beTong, 0, 0, -3.55, 2.4, 0.08, 0.5);
    // Nhà ba gian: tường vàng, cửa giữa mở, hai cửa sổ lá sách, mái ngói đỏ
    for (const s of [-1, 1]) {
      m.box(M.vang, s * 2.55, 0.16, -5.4, 3.1, 2.85, 0.2), m.box(M.gachOp, s * 2.55, 0.16, -5.29, 3.1, 0.55, 0.03);
      m.box(M.trangVoi, s * 2.55, 1.12, -5.29, 1.36, 1.36, 0.06), m.box(c("#f0bd6a"), s * 2.55, 1.2, -5.26, 1.2, 1.2, 0.02);
      for (const u of [-1, 0, 1]) m.box(M.go, s * 2.55 + u * 0.4, 1.2, -5.24, 0.045, 1.2, 0.03);
      for (const u of [-1, 1]) m.box(M.sach, s * 2.55 + u * 0.98, 1.12, -5.16, 0.6, 1.36, 0.05, { ry: u * -0.35 });
      m.box(M.cua, s * 1.34, 0.16, -5.02, 0.06, 2.3, 0.86, { ry: s * 0.12 });
      m.tube(M.trangVoi, s * 3.7, 0.16, -3.85, 0.12, 0.14, 2.6, { sides: 18 }), m.tube(M.trangVoi, s * 1.3, 0.16, -3.85, 0.12, 0.14, 2.6, { sides: 18 });
      m.box(M.vang, s * 4.1, 0.16, -6.9, 0.2, 2.85, 3);
    }
    m.box(M.vang, 0, 2.46, -5.4, 2.1, 0.55, 0.2), m.box(M.goSang, 0, 0.16, -8, 8, 0.02, 5);
    // Trong nhà: vách, tủ thờ gỗ với bình hoa và mâm trái cây, đèn vàng
    m.box(M.kemTrong, 0, 0.16, -7.4, 8, 2.85, 0.1), m.box(M.goToi, 0, 0.16, -7.05, 1.7, 1.1, 0.5), m.box(M.den1, 0, 2.7, -6.4, 0.9, 0.06, 0.12);
    for (const s of [-1, 1]) m.tube(M.xanhNhua, s * 0.6, 1.26, -7.05, 0.07, 0.05, 0.24), m.leaves(M.la, s * 0.6, 1.62, -7.05, 0.16, 0.14, 0.14, 14, 0.16);
    for (let i = 0; i < 6; i++) m.ball(g(["#eab63a", "#d9622e", "#6fae4c"][i % 3]), -0.18 + (i % 3) * 0.18, 1.33 + Math.floor(i / 3) * 0.12, -7, 0.08);
    m.box(M.trangVoi, 0, 2.76, -3.85, 8.3, 0.2, 0.24);
    for (const [y, z, rx, long] of [[3.36, -4.55, 0.42, 2.5], [4.02, -6.4, 0.5, 2.7]]) {
      m.box(dye("clay", "#b9573a", 1.1), 0, y, z, 9.2, 0.1, long, { rx });
    }
    m.box(M.datNung, 0, 4.66, -7.5, 9.2, 0.16, 0.24);
    // Câu đối, băng chúc Tết, lồng đèn dưới hiên
    put([["CHÚC MỪNG NĂM MỚI", 1.2]], 0, 2.62, -5.28, 1.9, 0.34, 0, { bg: "#b8242c", fg: "#ffe08a" });
    for (const [s, words] of [[-1, ["TẾT", "ĐOÀN", "VIÊN"]], [1, ["XUÂN", "SUM", "VẦY"]]]) put(words.map((w) => [w, 1]), s * 1.3, 1.62, -3.7, 0.3, 1.2, 0, { bg: "#b8242c", fg: "#ffe08a" });
    for (const u of [-2.5, 0, 2.5]) m.rod(M.than, [u, 2.76, -3.8], [u, 2.55, -3.8], 0.008), m.ball(dye("lamp", "#ff5a3c"), u, 2.36, -3.8, 0.21, 0.85), m.tube(M.vangTuoi, u, 2.52, -3.8, 0.08, 0.08, 0.04), m.rod(M.vangTuoi, [u, 2.18, -3.8], [u, 1.94, -3.8], 0.018);
    // Dây đèn căng ngang sân
    for (let k = 0; k < 2; k++) for (let i = 0; i < 17; i++) { const t = i / 16, x = -6 + t * 12, y = 3.1 - Math.sin(t * PI) * 0.6 + k * 0.1; m.ball(dye("lamp", ["#ffd48a", "#ff9a6a", "#fff3cf"][i % 3]), x, y, -2.6 + k * 2.7, 0.035); if (i) m.rod(M.than, [x - 0.75, 3.1 - Math.sin((t - 1 / 16) * PI) * 0.6 + k * 0.1 + 0.04, -2.6 + k * 2.7], [x, y + 0.04, -2.6 + k * 2.7], 0.006, 4); }
    for (const s of [-1, 1]) for (const z of [-2.6, 0.1]) m.tube(M.goToi, s * 6.05, 0, z, 0.04, 0.05, 3.3);
    // Hàng rào dâm bụt, vài cây dừa phía xa
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) m.leaves(M.la, s * 6.7, 0.62, -5 + i * 1.1, 0.4, 0.55, 0.6, 34, 0.34), i % 2 || m.ball(g("#e0342c"), s * 6.32, 0.8 + (i % 3) * 0.16, -5 + i * 1.1, 0.06, 0.8);
    for (const [x, z, h] of [[-8.6, -9.5, 6.4], [7.9, -10.5, 7.2], [10.8, -4, 5.8], [-11, -3, 6.8]]) {
      const top = [x + 0.7, h, z + 0.3];
      m.rod(M.voCay, [x, 0, z], [x + 0.2, h * 0.5, z + 0.1], 0.15), m.rod(M.voCay, [x + 0.2, h * 0.5, z + 0.1], top, 0.11);
      for (let i = 0; i < 13; i++) { const a = i * 2.4; m.blade(dye("blade", i % 2 ? "#4d8a3e" : "#6ea64c"), top, [Math.cos(a), 0.55 - (i % 3) * 0.3, Math.sin(a)], 2.1, 0.34, 0.9); }
      for (let i = 0; i < 4; i++) m.ball(c("#7a9a3f"), top[0] + Math.cos(i * 1.6) * 0.2, h - 0.18, top[2] + Math.sin(i * 1.6) * 0.2, 0.15);
    }
    // Cây mai trước thềm: cành khẳng khiu, bông vàng
    m.tube(red, -3.1, 0, -2.4, 0.42, 0.32, 0.5, { sides: 24 }), m.tube(c("#4b3423"), -3.1, 0.46, -2.4, 0.38, 0.38, 0.05, { sides: 24 });
    m.rod(M.voCay, [-3.1, 0.5, -2.4], [-3.02, 1.15, -2.38], 0.05);
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4, r = 0.35 + (i % 4) * 0.16, from = [-3.05, 1 + (i % 5) * 0.07, -2.39], to = [-3.05 + Math.cos(a) * r, 1.4 + (i % 6) * 0.2, -2.39 + Math.sin(a) * r];
      m.rod(M.voCay, from, to, 0.014, 6);
      for (let k = 0; k < 9; k++) { const t = 0.4 + k * 0.075, b = k * 2.1 + i; m.ball(g(k % 4 ? "#ffd02e" : "#fff0a0"), from[0] + (to[0] - from[0]) * t + Math.cos(b) * 0.05, from[1] + (to[1] - from[1]) * t + 0.02, from[2] + (to[2] - from[2]) * t + Math.sin(b) * 0.05, 0.034, 0.7); }
      i % 3 || m.leaves(M.la, ...to, 0.1, 0.08, 0.1, 5, 0.1);
    }
    // Nồi bánh tét đang sôi trên ba cục gạch
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5; m.box(M.datNung, 3.25 + Math.cos(a) * 0.36, 0, -1.9 + Math.sin(a) * 0.36, 0.24, 0.26, 0.16, { ry: -a }); }
    m.tube(M.than, 3.25, 0.26, -1.9, 0.46, 0.42, 0.62, { sides: 30 }), m.tube(M.inox, 3.25, 0.88, -1.9, 0.44, 0.47, 0.04, { sides: 30 }), m.ball(M.inox, 3.25, 0.95, -1.9, 0.05);
    for (const s of [-1, 1]) m.rod(M.than, [3.25 + s * 0.44, 0.7, -1.9], [3.25 + s * 0.56, 0.7, -1.9], 0.03);
    for (let i = 0; i < 7; i++) { const a = i * 0.9; m.add(dye("lamp", i % 2 ? "#ff8a2e" : "#ffc24a"), new THREE.ConeGeometry(0.075, 0.24, 8), m.place(3.25 + Math.cos(a) * 0.17, 0.13, -1.9 + Math.sin(a) * 0.17)), m.rod(M.goToi, [3.25 + Math.cos(a) * 0.7, 0.04, -1.9 + Math.sin(a) * 0.7], [3.25, 0.07, -1.9], 0.035, 6); }
    // Mâm cơm: bàn thấp, bánh tét, thịt kho hột vịt, dưa món, mứt, chén đũa
    const T = 0.46, tz = -0.15;
    m.box(M.goSang, 0, T - 0.04, tz, 1.55, 0.04, 1.2);
    for (const x of [-0.68, 0.68]) for (const z of [-0.5, 0.5]) m.box(M.goToi, x, 0, tz + z, 0.06, T - 0.04, 0.06);
    const plate = (x, z, r = 0.15) => m.tube(M.trang, x, T, tz + z, r, r * 0.7, 0.026, { sides: 26 });
    plate(-0.34, -0.18, 0.19);
    for (let i = 0; i < 5; i++) m.tube(g("#4f7f3a"), -0.46 + i * 0.06, T + 0.05, tz - 0.18, 0.06, 0.06, 0.032, { rz: PI / 2, sides: 18 }), m.tube(g("#f2ecc8"), -0.459 + i * 0.06, T + 0.053, tz - 0.18, 0.052, 0.052, 0.036, { rz: PI / 2, sides: 18 }), m.tube(g("#d9a53a"), -0.458 + i * 0.06, T + 0.054, tz - 0.18, 0.024, 0.024, 0.04, { rz: PI / 2, sides: 12 });
    m.tube(g("#7a3b22"), 0.05, T, tz + 0.02, 0.17, 0.13, 0.12, { sides: 28 }), m.tube(g("#a85a26"), 0.05, T + 0.105, tz + 0.02, 0.155, 0.155, 0.01, { sides: 28 });
    for (let i = 0; i < 7; i++) m.ball(g(i % 2 ? "#f3ead2" : "#8a4a26"), 0.05 + Math.cos(i * 0.9) * 0.085, T + 0.12, tz + 0.02 + Math.sin(i * 0.9) * 0.085, 0.036, i % 2 ? 0.9 : 0.6);
    plate(0.42, -0.2, 0.15);
    for (let i = 0; i < 12; i++) m.box(g(["#e8742e", "#f3f0e2", "#c9d98a"][i % 3]), 0.36 + (i % 4) * 0.04, T + 0.028 + Math.floor(i / 6) * 0.02, tz - 0.26 + (i % 3) * 0.05, 0.055, 0.016, 0.02, { ry: i });
    m.tube(red, -0.36, T, tz + 0.24, 0.17, 0.17, 0.04, { sides: 8 });
    for (let i = 0; i < 12; i++) m.ball(g(["#ff9fb0", "#fff3cf", "#bfe08a", "#ffc65a"][i % 4]), -0.36 + Math.cos(i * 2.4) * (0.05 + (i % 3) * 0.035), T + 0.055, tz + 0.24 + Math.sin(i * 2.4) * (0.05 + (i % 3) * 0.035), 0.024, 0.6);
    for (const [x, z] of [[-0.62, 0], [0.62, 0], [0, -0.48], [0.06, 0.44]]) m.tube(M.trang, x, T, tz + z, 0.065, 0.038, 0.055, { sides: 20 }), m.rod(M.goToi, [x + 0.09, T + 0.012, tz + z - 0.1], [x + 0.1, T + 0.012, tz + z + 0.1], 0.004, 5), m.tube(M.kinh, x * 0.78 - 0.12, T, tz + z * 0.78 + 0.1, 0.032, 0.026, 0.085, { sides: 14 });
    for (const [x, z, k] of [[-1.15, -0.25, M.do], [1.15, -0.25, M.xanhNhua], [0, -1.2, M.vangTuoi]]) m.tube(k, x, 0, z, 0.15, 0.19, 0.43, { sides: 18 });
    return { boom: () => fireworks(group) };
  }, QUE);

  // ---------- Căn phòng của kẻ lừa (chỉ hiện trong cảnh phim) ----------

  // Bừa bộn và quê quê: năm cái điện thoại xếp hàng, kịch bản dán tường, bộ đồ hóa trang treo sào, mì ly nguội ngắt
  const o = () => set((m, put, group) => {
    const wall = c("#2f3a44"), floor = c("#2a2624"), phones = [], T = 0.72;
    m.box(floor, 0, -0.1, 0.4, 5, 0.1, 4.6), m.box(c("#2d3238"), 0, 2.5, 0.4, 5, 0.1, 4.6);
    m.box(wall, 0, 0, -1.75, 5, 2.5, 0.1), m.box(wall, 0, 0, 2.65, 5, 2.5, 0.1);
    for (const s of [-1, 1]) m.box(wall, s * 2.45, 0, 0.4, 0.1, 2.5, 4.5);
    m.box(c("#2b3037"), 0, 0, -1.68, 4.8, 0.12, 0.03), m.box(c("#2b3037"), 0, 0, 2.58, 4.8, 0.12, 0.03);
    // Bàn gấp, ghế nhựa
    m.box(M.goSang, 0, T - 0.04, -0.55, 1.9, 0.04, 0.72), m.box(M.goToi, 0, T - 0.09, -0.55, 1.8, 0.05, 0.62);
    for (const x of [-0.86, 0.86]) for (const z of [-0.84, -0.26]) m.rod(M.sat, [x, 0, z], [x * 0.96, T - 0.06, z], 0.018);
    m.tube(M.do, 0, 0, 0.3, 0.15, 0.19, 0.43, { sides: 18 });
    // Năm cái điện thoại trên giá, mỗi cái đóng một vai
    [["MẸ", "#8f3350"], ["BẠN THÂN", "#1f5688"], ["CÔ GIÁO", "#276b3e"], ["SẾP", "#8a5212"], ["ĐẠI ÚY", "#7a2620"]].forEach(([role, bg], i) => {
      const x = -0.66 + i * 0.33, z = -0.7 + Math.abs(i - 2) * 0.045, turn = (2 - i) * 0.16;
      m.box(M.than, x, T, z, 0.13, 0.02, 0.1, { ry: turn }), m.box(M.than, x, T + 0.015, z - 0.012, 0.115, 0.215, 0.014, { ry: turn, rx: -0.16 });
      const face = (lines, color) => { const p = put(lines, x + Math.sin(turn) * 0.004, T + 0.123, z + 0.003, 0.102, 0.2, turn, { bg: color, fg: "#ffffff", lit: true, sharp: 900 }); p.rotation.x = -0.16; return p; };
      phones.push([face([["đang đóng vai", 0.5], [role, 1]], bg), face([["✕", 1.6], ["ĐÃ CHẶN", 0.8], ["BẠN", 0.8]], "#14171b"), face([["TING", 1], ["TING", 1], ["+ tiền", 0.8]], "#0d5f33")]);
    });
    // Màn hình máy tính cũ và bàn phím mất phím Enter
    m.box(M.than, 0.62, T, -0.86, 0.2, 0.03, 0.14), m.rod(M.than, [0.62, T, -0.88], [0.62, T + 0.16, -0.88], 0.016);
    // Mì ly, ly cà phê, chồng sim, dây sạc chằng chịt
    m.tube(M.trang, -0.8, T, -0.36, 0.055, 0.042, 0.1, { sides: 20 }), m.tube(M.do, -0.8, T + 0.03, -0.36, 0.0535, 0.048, 0.04, { sides: 20 }), m.rod(M.goSang, [-0.8, T + 0.06, -0.36], [-0.73, T + 0.22, -0.32], 0.004), m.rod(M.goSang, [-0.8, T + 0.06, -0.36], [-0.75, T + 0.22, -0.3], 0.004);
    for (let i = 0; i < 9; i++) m.box(g(["#eab63a", "#f3f0e6", "#5aa0d8"][i % 3]), 0.72 + (i % 3) * 0.035, T + Math.floor(i / 3) * 0.004, -0.34, 0.028, 0.003, 0.018, { ry: i * 0.5 });
    for (let i = 0; i < 5; i++) { const x = -0.66 + i * 0.33; m.rod(M.trang, [x, T + 0.006, -0.76], [x * 0.7 + 0.1, T + 0.006, -0.87], 0.004), m.rod(M.trang, [x * 0.7 + 0.1, T + 0.006, -0.87], [0.4, 0.06, -1.3], 0.004); }
    m.box(M.trang, 0.45, 0, -1.4, 0.42, 0.05, 0.1);
    // Kịch bản dán tường, có chỗ gạch đi viết lại
    put([["KỊCH BẢN HÔM NAY", 1.1, "#a8242c"], ["1. Chào ngọt ngào", 0.8], ["2. Than kẹt tiền", 0.8], ["3. Hối thiệt gấp", 0.8], ["4. Bị hỏi lại thì TẮT MÁY", 0.8, "#a8242c"]], -0.62, 1.62, -1.695, 1.1, 0.86, 0, { bg: "#a8a28f", fg: "#1d2025", tilt: 0.02 });
    put([["ĐỪNG NÓI LỘN VAI", 1], ["(hôm qua mẹ xưng ní)", 0.7]], 0.68, 1.86, -1.695, 0.86, 0.3, 0, { bg: "#b39a45", fg: "#1d2025", tilt: -0.04 });
    [["GẤP LẮM", "#a86a78"], ["KHẨN", "#b39a45"], ["CÒN 5 PHÚT", "#6d94a6"], ["GIỮ BÍ MẬT", "#7f9c6e"]].forEach(([word, bg], i) => put([[word, 1]], 0.36 + (i % 2) * 0.52, 1.5 - Math.floor(i / 2) * 0.27, -1.695, 0.42, 0.2, 0, { bg, fg: "#1d2025", tilt: (i % 3 - 1) * 0.06 }));
    // Sào đồ hóa trang phía sau lưng
    m.rod(M.inox, [-1.7, 1.86, 2.2], [1.7, 1.86, 2.2], 0.016), m.rod(M.inox, [-1.7, 0, 2.2], [-1.7, 1.86, 2.2], 0.02), m.rod(M.inox, [1.7, 0, 2.2], [1.7, 1.86, 2.2], 0.02);
    [["#5a7a4a", "ĐỒ ĐẠI ÚY", "(may ở chợ)"], ["#a8687c", "ĐỒ BÀ NGOẠI", ""], ["#a5a59c", "ĐỒ BÁC SĨ", "(áo mưa)"], ["#3f6fa8", "ĐỒ SHIPPER", ""], ["#2b2f36", "ĐỒ NHÀ GIÀU", "(thuê)"]].forEach(([color, name, note], i) => {
      const x = -1.3 + i * 0.65, cloth = c(color);
      m.rod(M.sat, [x, 1.86, 2.2], [x, 1.76, 2.2], 0.006), m.rod(M.goSang, [x - 0.17, 1.7, 2.2], [x + 0.17, 1.7, 2.2], 0.012);
      m.box(cloth, x, 1.05, 2.2, 0.38, 0.66, 0.12);
      for (const s of [-1, 1]) m.box(cloth, x + s * 0.24, 1.2, 2.2, 0.11, 0.5, 0.1, { rz: s * 0.14 });
      for (let k = 0; k < 4; k++) m.ball(M.vangTuoi, x, 1.16 + k * 0.13, 2.135, 0.012);
      put([[name, 1], ...(note ? [[note, 0.7]] : [])], x, 0.92, 2.13, 0.34, 0.16, PI, { bg: "#a8a28f", fg: "#2b2f36" });
    });
    // Hộp cơm, thùng giấy, dép lê, đồng hồ treo lệch
    for (const [x, z, s] of [[-1.9, -1.2, 0.5], [-1.84, -1.24, 0.36], [1.92, 1.5, 0.52]]) m.box(M.goSang, x, s === 0.36 ? 0.4 : 0, z, s, s * 0.8, s * 0.8, { ry: s });
    for (const s of [-1, 1]) m.box(M.xanhNhua, 0.5 + s * 0.08, 0, 0.62 + s * 0.05, 0.1, 0.025, 0.25, { ry: 0.5 + s * 0.2 });
    m.tube(M.trang, 1.7, 1.9, -1.69, 0.17, 0.17, 0.03, { rx: PI / 2, sides: 30 }), m.rod(M.than, [1.7, 1.915, -1.665], [1.7, 2.03, -1.665], 0.006), m.rod(M.than, [1.7, 1.915, -1.665], [1.62, 1.88, -1.665], 0.008);
    // state: 0 đang đóng vai, 1 bị chặn hết, 2 có tiền vô
    return { show: (state, upto = 5) => phones.forEach((list, i) => list.forEach((p, k) => (p.visible = k === (i < upto ? state : 0)))) };
  }, O_LUA);

  // Pháo bông: mỗi chùm là một nắm chấm sáng bung ra rồi rơi xuống
  function fireworks(group) {
    const bursts = [[-9, 22, -34, "#ffd24a"], [8, 26, -38, "#ff6a5a"], [-1, 23, -36, "#7fd0ff"], [-15, 28, -40, "#ff9ae0"], [13, 22, -34, "#9af0a0"], [2, 28, -34, "#ffd24a"]].map(([x, y, z, color], n) => {
      const dirs = Array.from({ length: 150 }, () => new THREE.Vector3().randomDirection().multiplyScalar(5 + Math.random() * 2.5));
      const points = new THREE.Points(new THREE.BufferGeometry().setFromPoints(dirs), new THREE.PointsMaterial({ color, size: 0.32, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
      points.position.set(x, y, z), (points.frustumCulled = false), (points.visible = false), group.add(points);
      return { points, dirs, at: n * 0.75, bang: false };
    });
    const start = performance.now();
    (function frame() {
      const now = (performance.now() - start) / 1000;
      for (const b of bursts) {
        const t = now - b.at;
        b.points.visible = t > 0 && t < 2.6 && group.visible;
        if (!b.points.visible) continue;
        if (!b.bang) (b.bang = true), Sound.play("thunder");
        const place = b.points.geometry.attributes.position, grow = 1 - Math.exp(-t * 2.2);
        b.dirs.forEach((d, i) => place.setXYZ(i, d.x * grow, d.y * grow - t * t * 0.5, d.z * grow));
        place.needsUpdate = true;
        b.points.material.opacity = Math.max(0, 1 - t / 2.6);
      }
      if (now < 8 && group.visible) return requestAnimationFrame(frame);
      for (const { points } of bursts) group.remove(points), points.geometry.dispose(), points.material.dispose();
    })();
  }

  return { ma, ve, nha, o };
}
const MAYVE = [7.6, 39.9]; // máy bán vé đứng ở đâu, dùng chung cho cảnh và cho chỗ bấm
